import { ACCS, ACHS, CARRY, CHALLENGES, CHARS, C_BROOM, C_CAPE, C_COFFEE, C_PROD, DOOR, EMOTES, FURN, LEVELS, MISSIONS, P, PERSON_MOD, Placed, SAY, Stat, UPGRADES, furnIndex, teamLevel, upgCost } from './data';
import { Grid, moveBody } from './grid';
import { BRUSH, CUTS, Head, applyStroke, packHead, scoreHead, startHead, targetFor } from './hair';
import { ClientLook, lookOf } from './clients';
import { clamp, pick } from './rng';
import { Save, canPlace, styleOf, tilesOf } from './save';

export type Phase = 'lobby' | 'play' | 'result';
export type Mode = 'carreira' | 'expediente' | 'livre' | 'desafio';
export const enum CS { enter, wait, follow, toWash, wash, washed, toChair, chair, toPay, pay, happy, angry }

export interface Player {
  id: string; name: string; char: number; acc: number; x: number; z: number; ang: number; conn: boolean; gone: number; ack: number;
  dx: number; dz: number; run: boolean; hold: boolean; carry: number; follow: number; cut: number; ab: number; cd: number;
  budget: number; anim: number; pk: number; pid: number; parg: number; cuts: number; helps: number; tasks: number; emoteT: number;
}
export interface Client {
  id: number; seed: number; sp: boolean; look: ClientLook; cut: number; x: number; z: number; ang: number; st: CS; pat: number; max: number;
  path: [number, number][]; spot: number; seat: boolean; head: Head; start: number[]; target: number[]; needWash: boolean; wash: number;
  prod: boolean; hasProd: boolean; owner: string; pay: number; tip: number; t: number; hands: Set<string>; aula: boolean; q: number; say: number; coffee: boolean; ver: number;
}
interface Station { client: number; tools: number; cape: boolean; dirty: number }
interface Round { mode: Mode; arg: number; left: number; total: number; over: number; money: number; tips: number; cuts: number; perfect: number; q: number; lost: number; combo: number; best: number; spawn: number; n: number; guide: boolean }

const FADES = ['low', 'mid', 'high', 'taper', 'risco', 'topete'];
export const MAXP = 5;

/**
 * SIMULAÇÃO AUTORITATIVA
 * Só esta classe muda o estado do jogo. Os aparelhos mandam intenções
 * ("andar", "agir", "passar a máquina aqui") e recebem o resultado.
 */
export class Game {
  phase: Phase = 'lobby'; paused = false; tickN = 0;
  players: Player[] = []; clients: Client[] = []; stations = new Map<number, Station>(); floor: { id: number; k: number; x: number; z: number }[] = [];
  grid: Grid; round: Round; result: any = null; host = ''; dup = false; dirtySave = false;
  events: { t: number; e: any[] }[] = []; private seq = 1; private cid = 1; private fid = 1; time = 0; layoutVer = 1; metaVer = 1;
  onSave: (s: Save) => void = () => {};

  constructor(public save: Save, private rand: () => number = Math.random) {
    this.grid = new Grid(save.shop, save.layout);
    this.round = this.newRound('carreira', 0);
  }
  private newRound(mode: Mode, arg: number): Round {
    const ch = CHALLENGES[arg];
    const total = mode === 'livre' ? 0 : mode === 'desafio' ? ch.time : mode === 'expediente' ? 300 : Math.min(330, 200 + this.save.day * 8);
    return { mode, arg, left: total, total, over: 0, money: 0, tips: 0, cuts: 0, perfect: 0, q: 0, lost: 0, combo: 0, best: 0, spawn: 1.5, n: 0, guide: !(mode === 'desafio' && ch.noGuide) };
  }
  ev(...e: any[]) { this.events.push({ t: this.time, e: [this.seq++, ...e] }); if (this.events.length > 24) this.events.shift(); }
  up(id: string) { return this.save.up[id] || 0; }
  get team() { return teamLevel(this.save.xp); }

  // ---------- jogadores ----------
  join(id: string, name: string): Player | null {
    const old = this.players.find(p => p.id === id);
    if (old) { old.conn = true; old.gone = 0; old.ack = 0; if (name) old.name = cleanName(name); this.metaVer++; return old; }
    if (this.players.length >= MAXP) return null;
    const used = new Set(this.players.map(p => p.char));
    const p: Player = { id, name: cleanName(name), char: CHARS.findIndex((_, i) => !used.has(i)), acc: 0, x: 3 + this.players.length * .8, z: 3.5, ang: 0, conn: true, gone: 0, ack: 0, dx: 0, dz: 0, run: false, hold: false, carry: 0, follow: 0, cut: -1, ab: 0, cd: 0, budget: 10, anim: 0, pk: 0, pid: 0, parg: 0, cuts: 0, helps: 0, tasks: 0, emoteT: 0 };
    this.players.push(p); if (!this.host) this.host = id;
    this.metaVer++; this.ev('join', p.name);
    return p;
  }
  drop(id: string) { const p = this.players.find(p => p.id === id); if (p) { p.conn = false; p.dx = p.dz = 0; p.hold = false; p.cut = -1; this.metaVer++; } }
  leave(id: string) {
    const p = this.players.find(p => p.id === id); if (!p) return;
    this.release(p); this.players = this.players.filter(q => q !== p); this.ev('left', p.name);
    if (this.host === id) this.host = (this.players.find(q => q.conn) || this.players[0])?.id || '';
    this.metaVer++;
  }
  private release(p: Player) {
    const c = this.clients.find(c => c.id === p.follow); if (c && c.st === CS.follow) this.toWait(c); p.follow = 0; p.cut = -1;
    if (p.carry) { this.floor.push({ id: this.fid++, k: p.carry, x: p.x, z: p.z }); p.carry = 0; }
  }

  // ---------- comandos (tudo validado aqui) ----------
  cmd(id: string, m: any[]) {
    const p = this.players.find(p => p.id === id);
    if (!p || !Array.isArray(m)) return;
    const boss = id === this.host, S = this.save, n = (v: any, a: number, b: number) => (Number.isFinite(v) ? clamp(v, a, b) : a);
    const lobby = this.phase === 'lobby';
    switch (m[0]) {
      case 'i': { let x = n(m[1], -1, 1), z = n(m[2], -1, 1); if (!Number.isFinite(m[1])) x = 0; if (!Number.isFinite(m[2])) z = 0; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } p.dx = x; p.dz = z; p.run = !!m[3]; p.hold = !!m[4]; return; }
      case 'a': if (this.live) this.action(p); return;
      case 'q': if (this.live) this.ability(p); return;
      case 'x': p.cut = -1; return;
      case 'k': if (this.live) this.stroke(p, m); return;
      case 'f': if (this.live) this.finish(p); return;
      case 'char': { const c = Math.floor(n(m[1], 0, CHARS.length - 1)); if (this.phase !== 'play' && (this.dup || !this.players.some(q => q !== p && q.char === c))) { p.char = c; this.metaVer++; } return; }
      case 'name': p.name = cleanName(m[1]); this.metaVer++; return;
      case 'acc': { const a = Math.floor(n(m[1], 0, ACCS.length - 1)); if (S.accs.includes(ACCS[a].id)) { p.acc = a; this.metaVer++; } return; }
      case 'emote': if (p.emoteT <= 0) { p.emoteT = 1.2; this.ev('emote', this.players.indexOf(p), Math.floor(n(m[1], 0, EMOTES.length - 1))); } return;
      case 'pause': if (this.phase === 'play') { this.paused = !!m[1]; this.metaVer++; this.ev(this.paused ? 'pause' : 'resume', p.name); } return;
      case 'pcut': if (this.live && this.round.mode === 'livre') { const c = this.clients.find(c => c.spot === p.cut); if (c) { this.resetPractice(c, Math.floor(n(m[1], 0, CUTS.length - 1))); } } return;
      case 'aulaP': if (this.live && this.round.mode === 'livre') { const c = this.clients.find(c => c.spot === p.cut); if (c) c.aula = !!m[1]; } return;
    }
    if (!boss) return;
    switch (m[0]) {
      case 'start': if (lobby && ['carreira', 'expediente', 'livre', 'desafio'].includes(m[1])) this.start(m[1], Math.floor(n(m[2], 0, CHALLENGES.length - 1))); return;
      case 'end': if (this.phase === 'play') { this.paused = false; this.end(); } return;
      case 'lobby': if (this.phase === 'result') { this.phase = 'lobby'; this.result = null; this.metaVer++; } return;
      case 'dup': if (lobby) { this.dup = !!m[1]; if (!this.dup) { const u = new Set<number>(); for (const q of this.players) { if (u.has(q.char)) q.char = CHARS.findIndex((_, i) => !u.has(i) && !this.players.some(o => o.char === i)); u.add(q.char); } } this.metaVer++; } return;
      case 'kick': if (m[1] !== id && this.players.some(q => q.id === m[1])) { this.leave(m[1]); this.kicked.push(m[1]); } return;
      case 'buyU': { const u = UPGRADES.find(u => u.id === m[1]); if (!lobby || !u) return; const l = this.up(u.id), c = upgCost(u, l); if (l < u.max && this.spend(c)) { S.up[u.id] = l + 1; this.saved(); } return; }
      case 'buyA': { const a = ACCS.find(a => a.id === m[1]); if (lobby && a && !S.accs.includes(a.id) && this.team >= a.team && this.spend(a.price)) { S.accs.push(a.id); this.saved(); } return; }
      case 'buyF': {
        const f = FURN.find(f => f.id === m[1]); if (!lobby || !f || f.lvl > S.shop) return;
        const have = S.layout.filter(p => p[0] === f.id).length + (S.inv[f.id] || 0);
        const max = f.id === 'chair' ? LEVELS[S.shop - 1].chairs : f.max ?? 12;
        if (have < max && this.spend(f.price)) { S.inv[f.id] = (S.inv[f.id] || 0) + 1; this.saved(); } return;
      }
      case 'expand': {
        const L = LEVELS[S.shop]; if (!lobby || !L || this.team < L.team || !this.spend(L.cost)) return;
        S.shop++;
        for (const a of L.adds) if (canPlace(S.layout, a, S.shop)) S.layout.push([...a] as Placed); else S.inv[a[0]] = (S.inv[a[0]] || 0) + 1;
        this.relayout(); this.ev('expand', S.shop); this.checkAch(); this.saved(); return;
      }
      case 'put': { // colocar do estoque
        const q: Placed = [String(m[1]), Math.floor(n(m[2], 0, 99)), Math.floor(n(m[3], 0, 99)), Math.floor(n(m[4], 0, 3))];
        if (lobby && (S.inv[q[0]] || 0) > 0 && this.okLayout([...S.layout, q], S.layout, q)) { S.inv[q[0]]--; if (!S.inv[q[0]]) delete S.inv[q[0]]; S.layout.push(q); this.relayout(); this.checkAch(); this.saved(); } else this.ev('no', 'Não cabe aqui ou bloqueia a passagem.');
        return;
      }
      case 'move': {
        const i = Math.floor(n(m[1], 0, 999)), old = S.layout[i]; if (!lobby || !old) return;
        const q: Placed = [old[0], Math.floor(n(m[2], 0, 99)), Math.floor(n(m[3], 0, 99)), Math.floor(n(m[4], 0, 3))], rest = S.layout.filter((_, k) => k !== i);
        if (this.okLayout([...rest, q], rest, q)) { S.layout[i] = q; this.relayout(); this.saved(); } else this.ev('no', 'Não cabe aqui ou bloqueia a passagem.');
        return;
      }
      case 'store': { const i = Math.floor(n(m[1], 0, 999)), o = S.layout[i]; if (lobby && o) { S.layout.splice(i, 1); S.inv[o[0]] = (S.inv[o[0]] || 0) + 1; this.relayout(); this.saved(); } return; }
    }
  }
  kicked: string[] = [];
  private spend(c: number) { if (this.save.money < c) { this.ev('no', 'Dinheiro insuficiente.'); return false; } this.save.money -= c; this.ev('buy'); return true; }
  private saved() { this.metaVer++; this.dirtySave = true; }
  private relayout() { this.grid = new Grid(this.save.shop, this.save.layout); this.layoutVer++; }
  /** Além de caber, todo móvel de uso precisa continuar alcançável a partir da porta. */
  private okLayout(all: Placed[], rest: Placed[], q: Placed) {
    if (!canPlace(rest, q, this.save.shop)) return false;
    const g = new Grid(this.save.shop, all), d = g.flood(DOOR.x, DOOR.z);
    return all.every(p => FURN[furnIndex(p[0])].kind === 'decor' || tilesOf(p).some(([x, z]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = x + a, Z = z + b; return X >= 0 && Z >= 0 && X < g.w && Z < g.h && d[Z * g.w + X] >= 0; })));
  }
  get live() { return this.phase === 'play' && !this.paused; }

  // ---------- partida ----------
  private idx(id: string) { return this.save.layout.map((p, i) => [p, i] as const).filter(([p]) => p[0] === id).map(([, i]) => i); }
  private start(mode: Mode, arg: number) {
    const chairs = this.idx('chair');
    if (!chairs.length) { this.ev('no', 'Coloque pelo menos uma cadeira de barbeiro.'); return; }
    if (!this.idx('rack').length || !this.idx('stock').length) { this.ev('no', 'Faltam o painel de ferramentas e o estoque de capas.'); return; }
    this.phase = 'play'; this.paused = false; this.result = null; this.clients = []; this.floor = []; this.round = this.newRound(mode, arg); this.events = [];
    const kit = [0b00101, 0b00111, 0b01111, 0b11111][mode === 'livre' ? 3 : this.up('kit')];
    this.stations.clear(); for (const i of chairs) this.stations.set(i, { client: 0, tools: kit, cape: false, dirty: 0 });
    const free = this.freeTiles(3, 3);
    this.players.forEach((p, i) => { const [x, z] = free[i * 2] || [2, 3]; Object.assign(p, { x: x + .5, z: z + .5, ang: 0, dx: 0, dz: 0, carry: 0, follow: 0, cut: -1, ab: 0, cd: 0, cuts: 0, helps: 0, tasks: 0, anim: 0 }); });
    if (mode === 'livre') chairs.slice(0, Math.max(1, this.players.length)).forEach((ci, k) => { const c = this.spawn(true); this.sit(c, ci); this.stations.get(ci)!.cape = true; const p = this.players[k]; if (p) { const q = this.beside(ci); p.x = q[0] + .5; p.z = q[1] + .5; p.cut = ci; } });
    this.metaVer++; this.ev('start', mode);
  }
  private beside(i: number): [number, number] {
    const f = this.save.layout[i], d = this.grid.flood(DOOR.x, DOOR.z);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = f[1] + a, Z = f[2] + b; if (X >= 0 && Z >= 0 && X < this.grid.w && Z < this.grid.h && d[Z * this.grid.w + X] >= 0) return [X, Z]; }
    return [2, 2];
  }
  private freeTiles(x0: number, z0: number) {
    const g = this.grid, d = g.flood(DOOR.x, DOOR.z), out: [number, number][] = [];
    for (let z = 1; z < g.h; z++) for (let x = 0; x < g.w; x++) if (d[z * g.w + x] >= 0 && !(x === 1 && z < 3)) out.push([x, z]);
    return out.sort((a, b) => Math.hypot(a[0] - x0, a[1] - z0) - Math.hypot(b[0] - x0, b[1] - z0));
  }

  spawn(practice = false): Client {
    const R = this.round, ch = R.mode === 'desafio' ? CHALLENGES[R.arg] : null, team = this.team, seed = Math.floor(this.rand() * 2 ** 31);
    const sp = !practice && (ch?.special || (R.mode !== 'livre' && team >= 2 && this.rand() < .07 + Math.min(.13, team * .01)));
    const look = lookOf(seed, !!sp);
    let pool = CUTS.map((_, i) => i).filter(i => (ch?.cuts ? ch.cuts.includes(CUTS[i].id) : CUTS[i].lvl <= Math.max(team, sp ? 3 : 1)));
    if (sp && !ch?.cuts) { const h = pool.filter(i => CUTS[i].hard >= 3); if (h.length) pool = h; }
    // o primeiro cliente de todos é sempre fácil
    const cut = practice || (this.save.st.cuts === 0 && R.n === 0) ? 0 : pick(this.rand, pool);
    const target = targetFor(cut, seed), head = startHead(cut, seed), mod = PERSON_MOD[look.person];
    const hard = R.mode === 'expediente' ? 1 - Math.min(.35, R.n * .02) : 1 - Math.min(.25, this.save.day * .008);
    const max = 95 * mod[0] * (1 + this.up('comfort') * .12) * hard * (ch?.patience ?? 1) * (this.players.length === 1 ? 1.25 : 1);
    const c: Client = {
      id: this.cid++, seed, sp: !!sp, look, cut, x: DOOR.x + .5, z: -1.5, ang: 0, st: CS.enter, pat: max, max, path: [], spot: -1, seat: false,
      head, start: [...head.len], target, needWash: !practice && look.wantsWash && this.idx('wash').length > 0, wash: 0, prod: !practice && look.wantsProd && this.idx('products').length > 0, hasProd: false,
      owner: '', pay: 0, tip: 0, t: 0, hands: new Set(), aula: false, q: 0, say: 3 + this.rand() * 8, coffee: false, ver: 1,
    };
    R.n++; this.clients.push(c);
    return c;
  }
  private resetPractice(c: Client, cut: number) {
    c.cut = cut; c.seed = Math.floor(this.rand() * 2 ** 31); c.look = lookOf(c.seed, false); c.target = targetFor(cut, c.seed); c.head = startHead(cut, c.seed); c.start = [...c.head.len]; c.hasProd = false; c.prod = false; c.ver++;
  }
  private toWait(c: Client) {
    c.st = CS.enter; c.owner = ''; c.seat = false; c.spot = -1;
    const taken = new Set(this.clients.filter(o => o !== c && o.spot >= 0 && (o.st <= CS.wait)).map(o => o.spot)), W = this.grid.w;
    for (const i of this.idx('sofa')) for (const [x, z] of tilesOf(this.save.layout[i])) if (!taken.has(z * W + x)) { const p = this.grid.path(Math.floor(c.x), Math.floor(c.z), x, z); if (p.length) { c.path = p; c.spot = z * W + x; c.seat = true; return; } }
    for (const [x, z] of this.freeTiles(2, 4)) if (!taken.has(z * W + x)) { const p = this.grid.path(Math.floor(c.x), Math.floor(c.z), x, z); if (p.length) { c.path = p; c.spot = z * W + x; return; } }
  }
  private sit(c: Client, i: number) {
    const f = this.save.layout[i]; c.st = CS.chair; c.x = f[1] + .5; c.z = f[2] + .5; c.ang = f[3] * Math.PI / 2; c.spot = i; c.path = []; c.t = 0;
    this.stations.get(i)!.client = c.id;
  }
  private go(c: Client, i: number, st: CS) { const f = this.save.layout[i]; c.st = st; c.spot = i; c.owner = ''; c.path = this.grid.path(Math.floor(c.x), Math.floor(c.z), f[1], f[2]); if (!c.path.length) c.path = [[f[1], f[2]]]; }
  private bye(c: Client, happy: boolean) { c.st = happy ? CS.happy : CS.angry; c.spot = -1; c.seat = false; c.path = this.grid.path(Math.floor(c.x), Math.floor(c.z), DOOR.x, -2); if (!c.path.length) c.path = [[DOOR.x, -2]]; }

  // ---------- interação ----------
  /** Descobre o que o botão de ação faria agora para este jogador. */
  private look(p: Player): [P, number, number] {
    const fx = Math.sin(p.ang), fz = Math.cos(p.ang), L = this.save.layout; let best = 9, out: [P, number, number] = [P.none, 0, 0];
    const see = (x: number, z: number, k: P, id: number, arg = 0, extra = 0, range = 1.4) => {
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > range) return;
      const s = d - .45 * (dx * fx + dz * fz) / (d || 1) + extra; if (s < best) { best = s; out = [k, id, arg]; }
    };
    const fol = this.clients.find(c => c.id === p.follow);
    for (const c of this.clients) {
      if (c.st === CS.wait) { if (p.carry === C_COFFEE && !c.coffee) see(c.x, c.z, P.coffee, c.id); else if (!fol) see(c.x, c.z, P.call, c.id, 0, p.carry ? .3 : 0, 1.6); }
    }
    if (!p.carry) for (const f of this.floor) see(f.x, f.z, P.floor, f.id, f.k, -.1, 1);
    const isTool = p.carry >= 1 && p.carry <= 5;
    for (let i = 0; i < L.length; i++) {
      const f = L[i], t = f[0]; let k: P = P.none, id = i, arg = 0, ex = 0;
      if (t === 'chair') {
        const s = this.stations.get(i); if (!s) continue; const c = this.clients.find(c => c.id === s.client);
        const lacks = isTool && !(s.tools & (1 << (p.carry - 1)));
        if (c && c.st === CS.chair) {
          if (p.carry === C_CAPE && !s.cape) k = P.cape; else if (lacks) { k = P.tool; arg = p.carry; } else if (p.carry === C_PROD && !c.hasProd) k = P.prod;
          else if (p.carry) { k = P.busy; ex = .7; } else if (!s.cape) { k = P.needCape; ex = .5; } else k = this.players.some(q => q !== p && q.cut === i) ? P.help : P.cut;
        } else if (!c) {
          if (s.dirty > 0) { if (p.carry === C_BROOM) { k = P.sweep; ex = -.5; } else { k = P.needBroom; ex = .5; } } else if (fol) { k = P.seat; ex = -.4; } else if (lacks) { k = P.tool; arg = p.carry; }
        }
      } else if (t === 'wash') {
        const c = this.clients.find(c => c.spot === i && c.st >= CS.toWash && c.st <= CS.washed);
        if (c) { if (c.st === CS.wash) { k = P.washing; ex = -.3; } else if (c.st === CS.washed && !fol) k = P.fetch; } else if (fol?.needWash) { k = P.wash; ex = -.5; }
      } else if (t === 'reception') { if (this.clients.some(c => c.st === CS.pay && c.spot === i)) { k = P.pay; ex = -.3; } }
      else if (t === 'rack') { if (!p.carry) { k = P.take; arg = this.wantTool(); } else if (isTool) { if (p.carry < 5) { k = P.swap; arg = p.carry + 1; } else { k = P.back; arg = p.carry; } } }
      else { const it = t === 'stock' ? C_CAPE : t === 'broom' ? C_BROOM : t === 'products' ? C_PROD : t === 'coffee' ? C_COFFEE : 0; if (it) { if (!p.carry) { k = P.take; arg = it; } else if (p.carry === it) { k = P.back; arg = it; } } }
      if (k) { let bx = 0, bz = 0, bd = 9; for (const [x, z] of tilesOf(f)) { const d = Math.hypot(x + .5 - p.x, z + .5 - p.z); if (d < bd) { bd = d; bx = x + .5; bz = z + .5; } } see(bx, bz, k, id, arg, ex); }
    }
    if (out[0] === P.none && p.carry) return [P.drop, 0, p.carry];
    return out;
  }
  private wantTool() {
    const order = [0, 2, 1, 3, 4], st = [...this.stations.values()].sort((a, b) => (b.client ? 1 : 0) - (a.client ? 1 : 0));
    for (const s of st) for (const t of order) if (!(s.tools & (1 << t)) && !this.players.some(p => p.carry === t + 1)) return t + 1;
    return 1;
  }
  private action(p: Player) {
    if (p.cut >= 0) return;
    const [k, id, arg] = this.look(p), c = this.clients.find(c => c.id === id), s = this.stations.get(id);
    const fol = this.clients.find(c => c.id === p.follow);
    switch (k) {
      case P.call: if (c) { c.st = CS.follow; c.owner = p.id; c.seat = false; c.spot = -1; c.path = []; c.t = 0; p.follow = c.id; this.sfx('ui', p); } break;
      case P.fetch: { const w = this.clients.find(c => c.spot === id && c.st === CS.washed); if (w) { w.st = CS.follow; w.owner = p.id; w.spot = -1; w.path = []; p.follow = w.id; this.sfx('ui', p); } break; }
      case P.seat: if (fol && s && !s.client) { s.client = fol.id; p.follow = 0; this.go(fol, id, CS.toChair); this.sfx('ui', p); } break;
      case P.wash: if (fol) { p.follow = 0; this.go(fol, id, CS.toWash); this.sfx('ui', p); } break;
      case P.take: case P.swap: p.carry = arg; this.sfx('pick', p); break;
      case P.back: p.carry = 0; this.sfx('put', p); break;
      case P.cape: if (s) { s.cape = true; p.carry = 0; p.tasks++; this.sfx('put', p); } break;
      case P.tool: if (s) { s.tools |= 1 << (arg - 1); p.carry = 0; p.tasks++; this.sfx('put', p); } break;
      case P.prod: { const w = this.clients.find(c => c.id === s?.client); if (w) { w.hasProd = true; p.carry = 0; p.tasks++; this.sfx('put', p); } break; }
      case P.cut: case P.help: p.cut = id; p.hold = false; this.sfx('ui', p); break;
      case P.pay: { const w = this.clients.find(c => c.st === CS.pay && c.spot === id); if (w) { p.tasks++; this.charge(w, true); } break; }
      case P.coffee: if (c) { c.coffee = true; c.pat = Math.min(c.max, c.pat + c.max * .5); p.carry = 0; p.tasks++; this.bump('coffees'); this.say(c, 'coffee'); this.sfx('put', p); } break;
      case P.floor: { const i = this.floor.findIndex(f => f.id === id); if (i >= 0) { p.carry = this.floor[i].k; this.floor.splice(i, 1); this.sfx('pick', p); } break; }
      case P.drop: this.floor.push({ id: this.fid++, k: p.carry, x: p.x, z: p.z }); if (this.floor.length > 12) this.floor.shift(); p.carry = 0; this.sfx('put', p); break;
      case P.needCape: this.ev('tip', this.players.indexOf(p), 'Pegue uma capa no estoque'); break;
      case P.needBroom: this.ev('tip', this.players.indexOf(p), 'Pegue uma vassoura'); break;
      case P.busy: this.ev('tip', this.players.indexOf(p), 'Solte o que está na mão primeiro'); break;
    }
  }
  private ability(p: Player) {
    if (p.cd > 0) return; const C = CHARS[p.char];
    if (C.id === 'gabriel') {
      const i = p.cut >= 0 ? p.cut : [...this.stations].filter(([, s]) => s.client).map(([i]) => i).sort((a, b) => this.fd(p, a) - this.fd(p, b))[0];
      const c = this.clients.find(c => c.st === CS.chair && c.spot === i); if (!c) { this.ev('tip', this.players.indexOf(p), 'Nenhum cliente na cadeira'); return; }
      c.head.fin = 0xffff; c.hands.add(p.id); c.ver++;
    } else if (C.id === 'renata') { for (const c of this.clients) if (c.st < CS.happy) c.pat = Math.min(c.max, c.pat + c.max * .45); }
    else if (C.id === 'henrique') { let n = 0; for (const s of this.stations.values()) if (s.dirty > 0) { s.dirty = 0; n++; this.bump('sweeps'); p.tasks++; } if (!n) { this.ev('tip', this.players.indexOf(p), 'Nenhuma cadeira suja'); return; } }
    p.cd = C.cd; p.ab = C.dur; this.ev('ability', this.players.indexOf(p), p.char);
  }
  private fd(p: Player, i: number) { const f = this.save.layout[i]; return Math.hypot(f[1] + .5 - p.x, f[2] + .5 - p.z); }

  /** ['k', ferramenta, altura, [ângulo, latitude, ângulo, latitude...]] */
  private stroke(p: Player, m: any[]) {
    const s = this.stations.get(p.cut), c = s && this.clients.find(c => c.id === s.client && c.st === CS.chair), tool = m[1] | 0, a = m[3];
    if (!s || !c || !s.cape || tool < 0 || tool > 4 || !(s.tools & (1 << tool)) || !Array.isArray(a)) return;
    const guard = clamp(m[2] | 0, 0, tool === 3 ? 1 : 8); let n = 0;
    const [r, pw] = this.brush(p, tool), prot = c.aula || (p.ab > 0 && CHARS[p.char].id === 'nathanael') ? c.target : undefined;
    for (let i = 0; i + 1 < a.length && i < 40; i += 2) {
      if (p.budget < 1 || !Number.isFinite(a[i]) || !Number.isFinite(a[i + 1])) break;
      p.budget--; n += applyStroke(c.head, tool, guard, a[i], clamp(a[i + 1], -90, 90), r, pw, prot);
    }
    if (n) { c.ver++; if (!c.hands.has(p.id)) { c.hands.add(p.id); if (c.hands.size === 2) this.bump('coop'); } }
    p.anim = .35;
  }
  brush(p: { char: number }, tool: number): [number, number] {
    const pre = CHARS[p.char].pre - 3, r = BRUSH[tool];
    if (tool === 0) return [r * (1 + this.up('clip') * .12), 1];
    if (tool === 1) return [r * (1 + this.up('sciss') * .1), 1 + Math.floor(this.up('sciss') / 3)];
    if (tool === 3) return [r * (1 + this.up('razor') * .15), 1];
    return [r, 1 + pre * .12];
  }
  private finish(p: Player) {
    const s = this.stations.get(p.cut), c = s && this.clients.find(c => c.id === s.client && c.st === CS.chair); if (!s || !c || c.q) return;
    const R = this.round, sc = scoreHead(c.head, c.target, c.start, c.prod, c.hasProd), mod = PERSON_MOD[c.look.person], cut = CUTS[c.cut];
    const hands = this.players.filter(q => c.hands.has(q.id)), pre = hands.length ? hands.reduce((a, q) => a + CHARS[q.char].pre, 0) / hands.length : 3;
    let q = clamp(sc.total + (pre - 3) * .012 + this.up('razor') * .015 * (sc.prec > .4 ? 1 : 0), 0, 1); if (c.needWash) q = Math.max(0, q - .08);
    const feel = clamp(q - mod[1] - (c.sp ? .05 : 0), 0, 1), good = feel >= .55;
    c.q = Math.max(.01, q);
    const near = this.save.layout.some(f => f[0] === 'bench' && Math.hypot(f[1] - this.save.layout[p.cut][1], f[2] - this.save.layout[p.cut][2]) <= 1.5);
    const charm = Math.max(3, ...hands.map(q => CHARS[q.char].charm));
    c.pay = feel < .25 ? 0 : Math.round(cut.price * (c.sp ? 2 : 1) * (.25 + feel * .95));
    c.tip = feel < .7 ? 0 : Math.round(cut.price * (feel - .55) * mod[2] * (c.sp ? 1.6 : 1) * (.5 + c.pat / c.max) * (near ? 1.1 : 1) * (1 + this.up('fame') * .1) * (1 + (charm - 3) * .12) * (1 + Math.min(.4, styleOf(this.save.layout) * .01)) * (1 + Math.min(.5, R.combo * .1)));
    if (R.mode === 'livre') { this.ev('eval', c.id, pc(sc.prec), pc(sc.sym), pc(sc.len), pc(sc.fin), pc(q), 0, 0, this.players.indexOf(p)); this.resetPractice(c, c.cut); c.q = 0; return; }
    this.ev('eval', c.id, pc(sc.prec), pc(sc.sym), pc(sc.len), pc(sc.fin), pc(q), c.pay, c.tip, this.players.indexOf(p));
    R.cuts++; R.q += q; p.cuts++; for (const h of hands) if (h !== p) h.helps++;
    R.combo = good ? R.combo + 1 : 0; R.best = Math.max(R.best, R.combo);
    this.bump('cuts'); if (q >= .9) { R.perfect++; this.bump('perfect'); } if (FADES.includes(cut.id) && feel >= .5) this.bump('fades'); if (c.sp && good) this.bump('special');
    if (R.combo > this.save.st.bestCombo) this.bump('bestCombo', R.combo - this.save.st.bestCombo);
    this.save.xp += Math.round((6 + cut.hard * 4) * (.3 + q) * (R.mode === 'carreira' ? 1 : .7)); this.saved();
    this.say(c, feel >= .8 ? 'great' : feel >= .45 ? 'ok' : 'bad');
    for (const q of this.players) if (q.cut === p.cut && q !== p) q.cut = -1; p.cut = -1;
    s.client = 0; s.cape = false; s.dirty = 100; c.pat = c.max;
    const desk = this.idx('reception').sort((a, b) => this.clients.filter(o => o.spot === a && o.st >= CS.toPay && o.st <= CS.pay).length - this.clients.filter(o => o.spot === b && o.st >= CS.toPay && o.st <= CS.pay).length)[0];
    if (!c.pay || desk === undefined) { if (c.pay) this.charge(c, false); else this.bye(c, false); return; }
    c.st = CS.toPay; c.spot = desk; c.t = 0; const n = this.clients.filter(o => o !== c && o.spot === desk && (o.st === CS.toPay || o.st === CS.pay)).length;
    const f = this.save.layout[desk], fr = this.freeTiles(f[1] + .5, f[2] - 1), [x, z] = fr[Math.min(n, fr.length - 1)]; c.path = this.grid.path(Math.floor(c.x), Math.floor(c.z), x, z);
  }
  /** O estado muda para "saindo" antes de creditar, então ninguém recebe duas vezes. */
  private charge(c: Client, served: boolean) {
    if (c.st >= CS.happy) return;
    const tip = served ? c.tip : 0, k = this.round.mode === 'carreira' ? 1 : .5, R = this.round;
    this.bye(c, true); R.money += c.pay + tip; R.tips += tip;
    this.save.money += Math.round((c.pay + tip) * k); this.bump('earned', c.pay + tip); if (tip) this.bump('tips', tip); this.saved();
    this.ev('pay', c.pay, tip, Math.round(c.x * 10), Math.round(c.z * 10));
  }
  private sfx(n: string, p: { x: number; z: number }) { this.ev('sfx', n, Math.round(p.x * 10), Math.round(p.z * 10)); }
  private say(c: Client, k: keyof typeof SAY) { this.ev('say', c.id, k, Math.floor(this.rand() * SAY[k].length)); }

  // ---------- progresso ----------
  private bump(s: Stat, n = 1) {
    const S = this.save; S.st[s] += n;
    S.mis.forEach((m, i) => { const M = MISSIONS[m[0]]; if (M.stat !== s) return; m[1] += n; if (m[1] >= M.goal) { S.money += M.prize; this.ev('mission', m[0]); let nx = S.misNext % MISSIONS.length; while (S.mis.some(o => o[0] === nx)) nx = (nx + 1) % MISSIONS.length; S.mis[i] = [nx, 0]; S.misNext = nx + 1; } });
    this.checkAch(); this.saved();
  }
  private checkAch() {
    const S = this.save;
    for (let i = 0; i < ACHS.length; i++) { const a = ACHS[i]; if (S.ach.includes(a.id)) continue; const v = a.stat === 'shop' ? S.shop : a.stat === 'team' ? this.team : a.stat === 'style' ? styleOf(S.layout) : S.st[a.stat]; if (v >= a.goal) { S.ach.push(a.id); S.money += a.prize; this.ev('ach', i); } }
  }
  private end() {
    const R = this.round, S = this.save; if (this.phase !== 'play') return;
    for (const p of this.players) { p.cut = -1; p.follow = 0; p.dx = p.dz = 0; p.carry = 0; }
    for (const c of [...this.clients]) if (c.st === CS.toPay || c.st === CS.pay) this.charge(c, false);
    const avg = R.cuts ? R.q / R.cuts : 0, ch = CHALLENGES[R.arg]; let stars = 0, win = false, prize = 0, rec = false;
    if (R.mode === 'livre') { this.phase = 'lobby'; this.clients = []; this.metaVer++; return; }
    if (R.mode === 'desafio') { const v = ch.what === 'money' ? R.money : ch.what === 'cuts' ? R.cuts : R.perfect; win = v >= ch.goal && avg >= .4; if (win) { prize = S.best[ch.id] ? Math.round(ch.prize / 4) : ch.prize; S.best[ch.id] = Math.max(S.best[ch.id] || 0, R.money); } stars = win ? (avg > .8 ? 3 : avg > .6 ? 2 : 1) : 0; }
    else {
      const goal = (90 + 35 * this.players.length) * (1 + this.idx('chair').length * .2); stars = R.money >= goal * 2 ? 3 : R.money >= goal * 1.2 ? 2 : R.money >= goal * .5 ? 1 : 0; if (avg < .5) stars = Math.min(stars, 1); prize = stars * 30;
      if (R.mode === 'expediente') { rec = R.money > (S.best.exp || 0); if (rec) S.best.exp = R.money; } else if (R.cuts) { S.day++; this.bump('days'); }
    }
    S.money += prize; S.xp += stars * 15;
    this.result = { mode: R.mode, arg: R.arg, money: R.money, tips: R.tips, cuts: R.cuts, perfect: R.perfect, lost: R.lost, best: R.best, avg: pc(avg), stars, win, prize, rec, per: this.players.map(p => [p.name, p.char, p.cuts, p.helps, p.tasks]) };
    this.phase = 'result'; this.clients = []; this.saved(); this.ev('end', stars); this.onSave(S); this.dirtySave = false;
  }

  // ---------- relógio ----------
  tick(dt: number) {
    this.time += dt; this.tickN++;
    while (this.events.length && this.time - this.events[0].t > 1.6) this.events.shift();
    for (const p of [...this.players]) if (!p.conn) { p.gone += dt; if (p.gone > 90) this.leave(p.id); }
    const h = this.players.find(p => p.id === this.host); if (h && !h.conn && h.gone > 15) { const n = this.players.find(p => p.conn); if (n) { this.host = n.id; this.metaVer++; this.ev('host', n.name); } }
    if (!this.live) return;
    for (const p of this.players) this.stepPlayer(p, dt);
    for (const c of [...this.clients]) this.stepClient(c, dt);
    this.stepRound(dt);
  }
  static speed(p: { char: number; run: boolean; ab: number }, shoes: number) { const C = CHARS[p.char]; return (2.7 + C.spd * .2) * (1 + shoes * .07) * (p.run ? 1.45 : 1) * (p.ab > 0 && C.id === 'joao' ? 1.7 : 1); }
  private stepPlayer(p: Player, dt: number) {
    p.budget = Math.min(24, p.budget + dt * 24); p.cd = Math.max(0, p.cd - dt); p.ab = Math.max(0, p.ab - dt); p.anim = Math.max(0, p.anim - dt); p.emoteT -= dt;
    if (p.cut >= 0) { const s = this.stations.get(p.cut); if (!s?.client) p.cut = -1; else { const f = this.save.layout[p.cut]; p.ang = Math.atan2(f[1] + .5 - p.x, f[2] + .5 - p.z); p.pk = 0; return; } }
    const v = Game.speed(p, this.up('shoes')), m = Math.hypot(p.dx, p.dz);
    if (m > .05) { p.ang = Math.atan2(p.dx, p.dz); moveBody(this.grid, p, p.dx * v * dt, p.dz * v * dt, this.players.filter(q => q !== p)); }
    [p.pk, p.pid, p.parg] = this.look(p);
    if (p.hold && m < .3) {
      const k = (1 + this.up('clean') * .25) * (.7 + CHARS[p.char].wash * .15);
      if (p.pk === P.washing) { const c = this.clients.find(c => c.spot === p.pid && c.st === CS.wash); if (c) { p.anim = .3; c.wash += dt * 26 * k; if (c.wash >= 100) { c.wash = 100; c.st = CS.washed; c.needWash = false; c.head.wet = 100; c.ver++; p.tasks++; this.bump('washes'); this.sfx('done', p); } } }
      else if (p.pk === P.sweep) { const s = this.stations.get(p.pid); if (s) { p.anim = .3; s.dirty -= dt * 38 * k; if (s.dirty <= 0) { s.dirty = 0; p.tasks++; this.bump('sweeps'); this.sfx('done', p); } } }
    }
  }
  private stepClient(c: Client, dt: number) {
    const sp = c.st === CS.angry ? 3.4 : c.st === CS.follow ? 3.3 : 2.5; c.t += dt;
    if (c.st === CS.enter && c.spot < 0 && !c.path.length) this.toWait(c);
    if (c.st === CS.follow) {
      const p = this.players.find(p => p.id === c.owner);
      if (!p || !p.conn || p.follow !== c.id) { if (p) p.follow = 0; this.toWait(c); }
      else if (Math.hypot(p.x - c.x, p.z - c.z) > 1.15) { if (c.t > .25 || !c.path.length) { c.t = 0; c.path = this.grid.path(Math.floor(c.x), Math.floor(c.z), Math.floor(p.x), Math.floor(p.z)); } } else { c.path = []; c.ang = Math.atan2(p.x - c.x, p.z - c.z); }
    }
    if (c.path.length) {
      const [tx, tz] = c.path[0], dx = tx + .5 - c.x, dz = tz + .5 - c.z, d = Math.hypot(dx, dz), s = sp * dt; if (d > .02) c.ang = Math.atan2(dx, dz);
      if (d <= s) { c.x = tx + .5; c.z = tz + .5; c.path.shift(); if (!c.path.length) this.arrive(c); } else { c.x += dx / d * s; c.z += dz / d * s; }
    } else if (c.st === CS.toPay) this.arrive(c);
    const free = this.round.mode === 'livre';
    if (free || c.st >= CS.happy) return;
    const cutting = c.st === CS.chair && this.players.some(p => p.cut === c.spot);
    const drain = c.st === CS.wait ? (c.seat ? .6 : 1) : c.st === CS.follow ? .4 : c.st === CS.washed ? .7 : c.st === CS.chair ? (cutting ? .12 : .4) : c.st === CS.pay ? .5 : c.st === CS.wash ? .2 : 0;
    const tv = this.idx('tv').length || this.idx('arcade').length ? .88 : 1;
    c.pat -= dt * drain * tv;
    if (c.st === CS.pay && c.t > 28) { this.charge(c, false); return; }
    if ((c.say -= dt) < 0) { c.say = 7 + this.rand() * 9; if (c.st === CS.wait || c.st === CS.washed) this.say(c, c.pat < c.max * .3 ? 'mad' : 'wait'); else if (cutting) this.say(c, 'cut'); }
    if (c.pat <= 0) {
      this.say(c, 'leave'); this.round.lost++; this.round.combo = 0; this.bump('lost');
      const s = this.stations.get(c.spot); if (s && s.client === c.id) { s.client = 0; s.cape = false; if (c.hands.size) s.dirty = 100; }
      for (const p of this.players) { if (p.follow === c.id) p.follow = 0; if (c.st === CS.chair && p.cut === c.spot) p.cut = -1; }
      this.bye(c, false); this.sfx('bad', c);
    }
  }
  private arrive(c: Client) {
    const L = this.save.layout, face = (i: number) => { c.ang = L[i][3] * Math.PI / 2; };
    switch (c.st) {
      case CS.enter: c.st = CS.wait; if (c.seat) { const i = this.idx('sofa').find(i => tilesOf(L[i]).some(([x, z]) => z * this.grid.w + x === c.spot)); if (i !== undefined) face(i); } else c.ang = 0; break;
      case CS.toChair: { const s = this.stations.get(c.spot); if (s) s.client = c.id; c.st = CS.chair; face(c.spot); break; }
      case CS.toWash: c.st = CS.wash; face(c.spot); break;
      case CS.toPay: c.st = CS.pay; c.t = 0; { const f = L[c.spot]; c.ang = Math.atan2(f[1] + .5 - c.x, f[2] + .5 - c.z); } break;
      case CS.happy: case CS.angry: this.clients = this.clients.filter(o => o !== c); break;
    }
  }
  private stepRound(dt: number) {
    const R = this.round; if (R.mode === 'livre') return;
    const ch = R.mode === 'desafio' ? CHALLENGES[R.arg] : null, waiting = this.clients.filter(c => c.st <= CS.washed).length;
    if (R.left > 0) {
      R.left -= dt; R.spawn -= dt;
      const chairs = this.stations.size, cap = Math.min(12 - (this.clients.length - waiting), 2 + chairs);
      if (R.spawn <= 0 && waiting < cap && this.clients.length < 13) {
        const c = this.spawn(); this.sfx('door', c); this.say(c, 'enter');
        const base = 34 / (1 + (this.players.length - 1) * .45) / (1 + this.up('fame') * .08) / (ch?.rush ?? 1) * (R.mode === 'expediente' ? .9 : 1) * (1 - Math.min(.3, this.save.day * .01));
        R.spawn = Math.max(6, base * (.75 + this.rand() * .5));
      }
      if (R.left <= 0) { R.left = 0; this.ev('closing'); for (const c of this.clients) if (c.st <= CS.wait) this.bye(c, true); }
    } else {
      R.over += dt; const busy = this.clients.some(c => c.st >= CS.follow && c.st <= CS.pay);
      if (!busy || R.over > 60) this.end();
    }
  }

  // ---------- fotografia para a rede ----------
  dyn() {
    const R = this.round, i = Math.round;
    return {
      t: this.tickN, ph: this.phase[0], pz: this.paused ? 1 : 0,
      r: [i(R.left), R.money, R.combo, R.cuts, R.lost, R.mode[0], R.arg, R.guide ? 1 : 0, i(R.total)],
      p: this.players.map(p => [p.char, i(p.x * 100), i(p.z * 100), i(p.ang * 50), p.carry, Math.hypot(p.dx, p.dz) > .05 && p.cut < 0 ? (p.run ? 2 : 1) : p.anim > 0 ? 3 : 0, p.cut, i(p.cd), i(p.ab * 10), p.conn ? 1 : 0, p.ack, p.pk, p.pid, p.parg, p.acc, p.follow, p.id.slice(0, 8)]),
      c: this.clients.map(c => [c.id, c.seed, c.sp ? 1 : 0, c.cut, i(c.x * 100), i(c.z * 100), i(c.ang * 50), c.st, i(c.pat / c.max * 100), (c.needWash ? 1 : 0) | (c.prod ? 2 : 0) | (c.hasProd ? 4 : 0) | (c.seat ? 8 : 0) | (c.path.length ? 16 : 0), i(c.wash), c.spot]),
      s: [...this.stations].map(([k, s]) => [k, s.client, s.tools, s.cape ? 1 : 0, i(s.dirty)]),
      f: this.floor.map(f => [f.id, f.k, i(f.x * 100), i(f.z * 100)]),
      e: this.events.map(e => e.e),
    };
  }
  /** Partes que mudam pouco: vão separadas, só quando mudam (ou em rodízio, em canais que perdem mensagens). */
  sections(): [string, number, () => any][] {
    const S = this.save, out: [string, number, () => any][] = [
      ['meta', this.metaVer, () => ({ m: S.money, x: S.xp, l: S.shop, d: S.day, u: UPGRADES.map(u => S.up[u.id] || 0), a: S.accs, ac: S.ach.map(a => ACHS.findIndex(x => x.id === a)), ms: S.mis, b: S.best, h: this.host, dp: this.dup ? 1 : 0, n: this.players.map(p => [p.id, p.name]) })],
      ['stats', this.metaVer, () => S.st],
      ['lay', this.layoutVer, () => S.layout.map(p => [furnIndex(p[0]), p[1], p[2], p[3]])],
      ['inv', this.metaVer, () => S.inv],
    ];
    if (this.result) out.push(['res', this.metaVer, () => this.result]);
    for (const c of this.clients) if (c.ver > 1 || c.st >= CS.toPay) out.push(['h' + c.id, c.ver, () => packHead(c.head)]);
    return out;
  }
}
const pc = (v: number) => Math.round(v * 100);
export const cleanName = (s: any) => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g, '').trim().slice(0, 14) || 'Barbeiro';
export { CARRY };
