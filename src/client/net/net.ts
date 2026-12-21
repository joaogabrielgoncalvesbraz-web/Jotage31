/**
 * REDE
 * Três jeitos de jogar, todos com a mesma simulação e o mesmo formato de mensagens:
 *  - solo: a simulação roda no próprio aparelho;
 *  - servidor: sala no servidor Node por WebSocket (projeto instalado);
 *  - canal: sala entre aparelhos pelo canal em tempo real da página publicada no Claude,
 *    em que o aparelho do anfitrião roda a simulação autoritativa.
 */
import { Game } from '../../shared/game';
import { Dyn, Section, SNAP, TICK, cleanCode, makeCode } from '../../shared/protocol';
import { Save, cleanSave, newSave } from '../../shared/save';
import { P2PRoom } from './p2p';

export class Store {
  dyn: Dyn | null = null; prev: Dyn | null = null; at = 0; ver = new Map<string, number>(); val = new Map<string, any>();
  onSection: (k: string, v: any) => void = () => {}; onDyn: (d: Dyn) => void = () => {};
  dynIn(d: Dyn) { if (this.dyn && d.t < this.dyn.t && this.dyn.t - d.t < 100) return; this.prev = this.dyn; this.dyn = d; this.at = performance.now(); this.onDyn(d); }
  sec(k: string, v: number, val: any) { if (this.ver.get(k) === v) return; this.ver.set(k, v); this.val.set(k, val); this.onSection(k, val); }
  get(k: string) { return this.val.get(k); }
}
export type Kind = 'solo' | 'servidor' | 'canal';
export interface Session { kind: Kind; code: string; pid: string; store: Store; game: Game | null; cmd(m: any[]): void; input(m: any[]): void; leave(): void; status(): { ok: boolean; ms: number }; onEnd: (msg: string) => void }

export const ls = {
  get(k: string) { try { return localStorage.getItem('nbraz.' + k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem('nbraz.' + k, v); } catch { /* sem armazenamento */ } },
};
const ss = { get(k: string) { try { return sessionStorage.getItem('nbraz.' + k); } catch { return null; } }, set(k: string, v: string) { try { sessionStorage.setItem('nbraz.' + k, v); } catch { /* */ } } };
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
export const sid = ss.get('sid') || rid(); ss.set('sid', sid);
export const lastRoom = { get: () => ss.get('room') || '', set: (c: string) => ss.set('room', c) };

/** Relógio que continua rodando com a aba em segundo plano (quando o navegador deixa). */
function ticker(fn: () => void, ms: number) {
  try {
    const w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`], { type: 'text/javascript' }))); let ok = false, alt = 0;
    w.onmessage = () => { ok = true; if (alt) { clearInterval(alt); alt = 0; } fn(); };
    setTimeout(() => { if (!ok) alt = window.setInterval(fn, ms); }, 800);
    return () => { w.terminate(); clearInterval(alt); };
  } catch { const i = setInterval(fn, ms); return () => clearInterval(i); }
}

/** Salvamento da versão sem servidor: no aparelho e, quando existe, no banco da página. */
export class Saves {
  cur: Save; private doc: any = null; private busy = false; private again = false; cloud = false; ready: Promise<void>;
  constructor() {
    let s: any = null; try { s = JSON.parse(ls.get('save') || 'null'); } catch { /* */ }
    this.cur = cleanSave(s); this.ready = this.link();
  }
  private async link() {
    const cl = (window as any).claude; if (!cl?.use) return;
    try {
      const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]); if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const doc = db.doc(`data/users/${id}/barbearia`), snap = await doc.get();
      if (snap.metadata?.fromCache) return;
      if (snap.exists) { const s = cleanSave(JSON.parse(snap.data().json)); if (s.at > this.cur.at) this.cur = s; }
      this.doc = doc; this.cloud = true;
    } catch { /* continua só com o aparelho */ }
  }
  async put(s: Save) {
    s.at = Date.now(); this.cur = s; const j = JSON.stringify(s); ls.set('save', j);
    if (!this.doc) return; if (this.busy) { this.again = true; return; }
    this.busy = true; try { await this.doc.set({ json: j, at: s.at }); } catch { /* tenta de novo no próximo */ } this.busy = false;
    if (this.again) { this.again = false; this.put(this.cur); }
  }
}

abstract class Hosted implements Session {
  abstract kind: Kind; code = ''; pid = sid; store = new Store(); game: Game; onEnd = (_: string) => {}; private stop: () => void; private last = performance.now(); private snapT = 0; private saveT = 0;
  constructor(protected saves: Saves, name: string) {
    this.game = new Game(cleanSave(JSON.parse(JSON.stringify(saves.cur)))); this.game.onSave = s => saves.put(s); this.game.join(sid, name);
    this.stop = ticker(() => this.loop(), 1000 / TICK); this.flush();
  }
  private loop() {
    const now = performance.now(); let dt = Math.min(.5, (now - this.last) / 1000); this.last = now;
    this.snapT += dt; this.saveT += dt; while (dt > 0) { this.game.tick(Math.min(.05, dt)); dt -= .05; }
    if (this.snapT >= 1 / 30 - .004) { this.snapT = 0; this.flush(); }
    if (this.game.dirtySave && this.saveT > 3) { this.saveT = 0; this.game.dirtySave = false; this.saves.put(this.game.save); }
  }
  protected flush() { this.store.dynIn(structuredClone(this.game.dyn())); for (const [k, v, f] of this.game.sections()) if (this.store.ver.get(k) !== v) this.store.sec(k, v, structuredClone(f())); }
  cmd(m: any[]) { this.game.cmd(sid, m); }
  input(m: any[]) { this.game.cmd(sid, m); }
  leave() { this.stop(); this.saves.put(this.game.save); }
  status() { return { ok: true, ms: 0 }; }
}
export class Solo extends Hosted { kind = 'solo' as const; }

// ---------- canal da página publicada ----------
const enc = new TextEncoder(), LIMIT = 3700;
export class ChannelHost extends Hosted {
  kind = 'canal' as const; private t: () => void; private cursor = 0; private sentVer = new Map<string, number>(); private peers = new Map<string, string>(); private acks = new Map<string, number>(); private no = new Set<string>(); private off: (() => void)[] = []; private up = true;
  constructor(saves: Saves, name: string, private room: any, code: string) {
    super(saves, name); this.code = code;
    this.off.push(room.onPeers((c: any) => this.onPeers(c), () => this.onEnd('O canal da sala foi encerrado.')), room.onConnection((ok: boolean) => { this.up = ok; }));
    this.t = ticker(() => this.cast(), 80);
  }
  private onPeers(c: any) {
    for (const p of [...c.joined, ...c.updated]) {
      if (p.sameTab) continue; const q = p.presence, id = typeof q.sid === 'string' ? q.sid.slice(0, 40) : ''; if (!id || id === sid || q.s) continue;
      if (q.bye) { if (this.peers.get(p.peer) === id) { this.peers.delete(p.peer); this.game.leave(id); } continue; }
      if (this.no.has(id)) continue;
      if (this.peers.get(p.peer) !== id) {
        if ([...this.peers.values()].includes(id)) for (const [k, v] of this.peers) if (v === id) this.peers.delete(k);
        if (!this.game.join(id, q.name)) { this.no.add(id); setTimeout(() => this.no.delete(id), 4000); continue; }
        this.peers.set(p.peer, id); this.acks.set(id, 0);
      }
      const pl = this.game.players.find(x => x.id === id); if (!pl) continue;
      if (Array.isArray(q.i)) this.game.cmd(id, ['i', ...q.i]);
      if (Array.isArray(q.q)) for (const e of q.q.slice(0, 60)) { if (!Array.isArray(e) || !(e[0] > pl.ack)) continue; pl.ack = e[0]; this.game.cmd(id, e[1]); }
    }
    for (const p of c.left) { const id = this.peers.get(p.peer); if (id) { this.peers.delete(p.peer); if (p.presence?.bye) this.game.leave(id); else this.game.drop(id); } }
  }
  /** Cada mensagem cabe em 4 KB: o estado vivo vai inteiro e o resto em pedaços, em rodízio. */
  private cast() {
    for (const id of this.game.kicked.splice(0)) this.no.add(id);
    const d: any = this.game.dyn(); if (JSON.stringify(d.e).length > 900) d.e = d.e.slice(-10);
    const frames: [string, number, number, number, string][] = [];
    for (const [k, v, f] of this.game.sections()) { const j = JSON.stringify(f()), n = Math.ceil(j.length / 600); for (let i = 0; i < n; i++) frames.push([k, v, i, n, j.slice(i * 600, i * 600 + 600)]); }
    const fresh = frames.filter(f => { const k = f[0] + f[1] + '.' + f[2], n = this.sentVer.get(k) || 0; return n < 4; }), rest = frames.filter(f => !fresh.includes(f));
    if (this.sentVer.size > 900) this.sentVer.clear();
    const x: any[] = []; let size = enc.encode(JSON.stringify(d)).length + 120;
    const order = [...fresh, ...rest.map((_, i) => rest[(i + this.cursor) % rest.length])]; let used = 0;
    for (const f of order) { const n = enc.encode(JSON.stringify(f)).length + 1; if (size + n > LIMIT) { if (fresh.includes(f)) continue; break; } size += n; x.push(f); if (fresh.includes(f)) { const k = f[0] + f[1] + '.' + f[2]; this.sentVer.set(k, (this.sentVer.get(k) || 0) + 1); } else used++; }
    this.cursor += used;
    this.room.presence({ s: { d, x, no: [...this.no].slice(0, 8) } }).catch(() => {});
  }
  leave() { super.leave(); this.t(); this.off.forEach(f => f()); this.room.presence({ s: null, end: 1 }).catch(() => {}); setTimeout(() => this.room.leave().catch(() => {}), 400); }
  status() { return { ok: this.up, ms: 0 }; }
}
export class ChannelGuest implements Session {
  kind = 'canal' as const; pid = sid; store = new Store(); game = null; onEnd = (_: string) => {}; private q: [number, any[]][] = []; private seq = 1; private i: any[] = [0, 0, 0, 0]; private dirty = true; private t: () => void; private off: (() => void)[] = []; private host = ''; private seen = 0; private parts = new Map<string, string[]>(); private born = performance.now(); private sent = 0; private ms = 0; private done = false;
  constructor(private room: any, public code: string, private name: string, private ready: (err?: string) => void) {
    this.off.push(room.onPeers((c: any) => this.onPeers(c), () => this.end('A conexão com a sala caiu.')));
    room.presence({ sid, name, i: this.i, q: [], bye: null, s: null, end: null }).catch(() => {});
    this.t = ticker(() => this.beat(), 50);
  }
  private onPeers(c: any) {
    for (const p of [...c.joined, ...c.updated]) {
      const s = p.presence.s; if (p.sameTab) continue;
      if (p.peer === this.host && p.presence.end) { this.end('O anfitrião fechou a sala.'); return; }
      if (!s?.d || (this.host && p.peer !== this.host)) continue;
      if (Array.isArray(s.no) && s.no.includes(sid)) { const m = this.done ? 'O anfitrião removeu você da sala.' : 'A sala está cheia ou você foi removido.'; this.ready(m); this.end(m); return; }
      const me = s.d.p.find((q: any) => q[16] === sid.slice(0, 8)), first = !this.host; this.host = p.peer; this.seen = performance.now();
      try {
        for (const f of s.x) { const [k, v, n, of, str] = f; if (this.store.ver.get(k) === v) continue; const key = k + '@' + v, a = this.parts.get(key) || Array(of).fill(null); a[n] = str; this.parts.set(key, a); if (a.every((x: any) => x !== null)) { this.parts.delete(key); this.store.sec(k, v, JSON.parse(a.join(''))); } }
        if (this.parts.size > 60) this.parts.clear();
        if (me) { const n = this.q.length; this.q = this.q.filter(e => e[0] > me[10]); if (n !== this.q.length) { this.dirty = true; if (this.sent) { this.ms = this.ms * .7 + (performance.now() - this.sent) * .3; this.sent = 0; } } }
        this.store.dynIn(s.d);
      } catch { /* mensagem estragada: espera a próxima */ }
      if (first || !this.done) if (this.index() >= 0) { if (!this.done) { this.done = true; this.ready(); } }
    }
    if (this.host && c.left.some((p: any) => p.peer === this.host)) { const h = this.host; setTimeout(() => { if (this.host === h && performance.now() - this.seen > 7000) this.end('O anfitrião saiu da sala.'); }, 8000); }
  }
  private index() { return (this.store.get('meta')?.n || []).findIndex((n: any) => n[0] === sid); }
  private beat() {
    if (!this.done && performance.now() - this.born > 12000) { this.ready('Sala não encontrada. Confira o código e se o anfitrião está com o jogo aberto.'); this.end(''); return; }
    if (this.done && performance.now() - this.seen > 45000) { this.end('O anfitrião ficou sem conexão.'); return; }
    if (!this.dirty) return; this.dirty = false;
    const out: any[] = []; let n = 0; for (const e of this.q) { n += JSON.stringify(e).length; if (n > 2800) { this.dirty = true; break; } out.push(e); }
    this.room.presence({ i: this.i, q: out, name: this.name }).catch(() => {});
  }
  cmd(m: any[]) { this.q.push([this.seq++, m]); if (!this.sent) this.sent = performance.now(); if (this.q.length > 80) this.q.shift(); this.dirty = true; }
  input(m: any[]) { this.i = m.slice(1).map(v => Math.round(v * 100) / 100); this.dirty = true; }
  private closed = false;
  private end(m: string) { if (this.closed) return; this.closed = true; this.leave(); if (m) this.onEnd(m); }
  leave() { this.closed = true; this.t(); this.off.forEach(f => f()); this.room.presence({ bye: 1 }).catch(() => {}); setTimeout(() => this.room.leave().catch(() => {}), 300); }
  status() { return { ok: performance.now() - this.seen < 2500, ms: Math.round(this.ms) }; }
}

// ---------- servidor Node ----------
export class Server implements Session {
  kind = 'servidor' as const; code = ''; pid = ''; store = new Store(); game = null; onEnd = (_: string) => {}; private ws: WebSocket | null = null; private ms = 0; private last = 0; private quit = false; private retry = 0; private hb = 0; private ibuf: any[] | null = null; private want: any; private ready: (e?: string) => void = () => {};
  static save: Save | null = null;
  static async probe() { try { const r = await fetch('/health', { cache: 'no-store' }); return (await r.json()).game === 'nbraz'; } catch { return false; } }
  open(want: { t: 'create' | 'join'; name: string; code?: string }) { this.want = want; return new Promise<string | undefined>(res => { this.ready = e => { this.ready = () => {}; res(e); }; this.connect(); this.hb = window.setInterval(() => this.beat(), 66); }); }
  private connect() {
    const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); this.ws = ws; let n = 0; const dead = setTimeout(() => ws.close(), 9000);
    ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', key: ls.get('key'), sid }));
    ws.onmessage = e => {
      const m = JSON.parse(e.data); this.last = performance.now();
      if (m.t === 'acc') { ls.set('key', m.key); if (m.save) Server.save = m.save; ws.send(JSON.stringify(this.code ? { t: 'join', code: this.code, name: this.want.name } : this.want)); }
      else if (m.t === 'room') { clearTimeout(dead); this.code = m.code; this.pid = m.pid; this.retry = 0; this.store.dyn = null; this.store.ver.clear(); this.ready(); }
      else if (m.t === 's') { for (const [k, v, x] of m.x as Section[]) this.store.sec(k, v, x); this.store.dynIn(m.d); }
      else if (m.t === 'pong') this.ms = Math.round(performance.now() - m.n);
      else if (m.t === 'err') { if (this.code && !m.gone) return; this.quit = true; ws.close(); if (this.code) this.onEnd(m.m); this.ready(m.m); }
      else if (m.t === 'bye') { this.quit = true; ws.close(); this.onEnd(m.m); }
    };
    ws.onclose = () => { clearTimeout(dead); if (this.quit) return; if (!this.code && this.retry > 1) { this.quit = true; this.ready('Não consegui falar com o servidor.'); return; } if (this.retry++ > 20) { this.quit = true; this.onEnd('Não foi possível reconectar.'); return; } setTimeout(() => { if (!this.quit) this.connect(); }, Math.min(4000, 400 * this.retry)); };
    void n;
  }
  private beat() {
    if (this.ws?.readyState !== 1) return; if (this.ibuf) { this.ws.send(JSON.stringify({ t: 'c', q: [this.ibuf] })); this.ibuf = null; }
    if (Math.random() < .03) this.ws.send(JSON.stringify({ t: 'ping', n: performance.now() }));
  }
  cmd(m: any[]) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ t: 'c', q: this.ibuf ? [this.ibuf, m] : [m] })); this.ibuf = null; }
  input(m: any[]) { this.ibuf = m; }
  leave() { this.quit = true; clearInterval(this.hb); if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ t: 'leave' })); this.ws?.close(); }
  status() { return { ok: this.ws?.readyState === 1 && performance.now() - this.last < 2500, ms: this.ms }; }
}

// ---------- porta de entrada ----------
export class Lobby {
  saves = new Saves(); server = false; p2p = false; channel: any = null; ready: Promise<void>;
  constructor() { this.ready = this.detect(); }
  private async detect() {
    const cl = (window as any).claude;
    if (cl?.use) { this.channel = await Promise.race([cl.use('room').catch(() => null), new Promise(r => setTimeout(() => r(null), 15000))]); await Promise.race([this.saves.ready, new Promise(r => setTimeout(r, 8000))]); }
    else { this.server = await Server.probe(); this.p2p = !this.server && typeof RTCPeerConnection !== 'undefined'; }
  }
  get online() { return this.server || this.p2p || !!this.channel; }
  solo(name: string): Session { return new Solo(this.saves, name); }
  async create(name: string): Promise<Session | string> {
    await this.ready;
    if (this.server) { const s = new Server(), e = await s.open({ t: 'create', name }); if (e) return e; lastRoom.set(s.code); return s; }
    const code = makeCode(() => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32);
    if (this.p2p) { try { return new ChannelHost(this.saves, name, await P2PRoom.open(code, true), code); } catch { return 'Não consegui abrir a sala. Confira a internet e tente de novo.'; } }
    if (!this.channel) return 'O multiplayer não está disponível aqui.';
    try { return new ChannelHost(this.saves, name, await this.channel.join('nb-' + code.toLowerCase()), code); } catch { return 'Não consegui abrir a sala. Confira a internet e tente de novo.'; }
  }
  async join(raw: string, name: string): Promise<Session | string> {
    const code = cleanCode(raw); if (code.length !== 5) return 'O código tem 5 letras ou números.'; await this.ready;
    if (this.server) { const s = new Server(), e = await s.open({ t: 'join', name, code }); if (e) return e; lastRoom.set(code); return s; }
    if (!this.channel && !this.p2p) return 'O multiplayer não está disponível aqui.';
    let r: any; try { r = this.p2p ? await P2PRoom.open(code, false) : null; } catch (e: any) { return e?.type === 'peer-unavailable' ? 'Sala não encontrada. Confira o código e se o anfitrião está com o jogo aberto.' : 'Não consegui ligar os aparelhos. Tente os dois no mesmo Wi-Fi.'; }
    try { r ||= await this.channel.join('nb-' + code.toLowerCase()); return await new Promise(res => { const g: ChannelGuest = new ChannelGuest(r, code, name, e => { if (!e) lastRoom.set(code); res(e || g); }); }); } catch { return 'Não consegui entrar na sala. Confira a internet e tente de novo.'; }
  }
}
export { newSave };
