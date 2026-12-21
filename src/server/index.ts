import { createServer } from 'node:http';
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocket, WebSocketServer } from 'ws';
import { Game } from '../shared/game';
import { cleanSave } from '../shared/save';
import { SNAP, TICK, cleanCode, makeCode } from '../shared/protocol';
import { openStorage } from './storage';

const PUBLIC = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const MIME: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const db = await openStorage();
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const rnd = () => randomInt(0, 2 ** 32) / 2 ** 32;

// ---------- salas ----------
interface Conn { ws: WebSocket; acc: string; pid: string; room: Room | null; seen: Map<string, number>; tokens: number; ip: string; alive: boolean }
class Room {
  game: Game; conns = new Map<string, Conn>(); empty = 0; writing = false; saveT = 0; banned = new Set<string>();
  constructor(public code: string, public owner: string, save: any) { this.game = new Game(cleanSave(save), rnd); this.game.onSave = () => this.persist(); }
  add(c: Conn, name: string): string | null {
    if (this.banned.has(c.pid)) return 'Você foi removido desta sala.';
    const p = this.game.join(c.pid, name); if (!p) return 'A sala está cheia (máximo de 5).';
    const old = this.conns.get(c.pid); if (old && old !== c) { old.room = null; send(old, { t: 'bye', m: 'O jogo foi aberto em outra janela.' }); old.ws.close(); }
    this.conns.set(c.pid, c); c.room = this; c.seen.clear(); this.empty = 0; return null;
  }
  remove(c: Conn, forGood: boolean) { if (this.conns.get(c.pid) !== c) return; this.conns.delete(c.pid); c.room = null; if (forGood) this.game.leave(c.pid); else this.game.drop(c.pid); }
  async persist() { if (this.writing) { this.game.dirtySave = true; return; } this.writing = true; this.game.dirtySave = false; this.game.save.at = Date.now(); try { await db.save(this.owner, JSON.stringify(this.game.save)); } catch (e) { console.error('Falha ao salvar', e); this.game.dirtySave = true; } this.writing = false; }
  snap() {
    const g = this.game, d = JSON.stringify(g.dyn()), secs = g.sections();
    for (const c of this.conns.values()) {
      if (c.ws.bufferedAmount > 1 << 17) continue; // conexão lenta: pula este quadro
      const x = secs.filter(([k, v]) => c.seen.get(k) !== v).map(([k, v, f]) => { c.seen.set(k, v); return [k, v, f()]; });
      c.ws.send(`{"t":"s","d":${d},"x":${JSON.stringify(x)}}`);
    }
    for (const id of g.kicked.splice(0)) { this.banned.add(id); const c = this.conns.get(id); if (c) { this.conns.delete(id); c.room = null; send(c, { t: 'bye', m: 'O anfitrião removeu você da sala.' }); } }
  }
}
const rooms = new Map<string, Room>();
const send = (c: Conn, m: any) => { if (c.ws.readyState === WebSocket.OPEN) c.ws.send(JSON.stringify(m)); };

let last = performance.now(), snapT = 0;
setInterval(() => {
  const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; snapT += dt;
  const s = snapT >= 1 / SNAP - .005; if (s) snapT = 0;
  for (const r of rooms.values()) {
    try { r.game.tick(dt); if (s) r.snap(); } catch (e) { console.error('Erro na sala ' + r.code, e); }
    r.saveT += dt; if (r.game.dirtySave && r.saveT > 3) { r.saveT = 0; r.persist(); }
    if (!r.conns.size) { r.empty += dt; if (r.empty > 120 && !r.writing) { if (r.game.dirtySave) r.persist(); else rooms.delete(r.code); } }
  }
}, 1000 / TICK);

// ---------- http ----------
const http = createServer(async (q, a) => {
  const path = decodeURI((q.url || '/').split('?')[0]).replace(/\0/g, '');
  if (path === '/health') { a.writeHead(200, { 'content-type': 'application/json' }); a.end(JSON.stringify({ ok: true, game: 'nbraz', rooms: rooms.size })); return; }
  const file = normalize(join(PUBLIC, path === '/' ? 'index.html' : path));
  if (!file.startsWith(PUBLIC)) { a.writeHead(403); a.end(); return; }
  try { const b = await readFile(file); a.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }); a.end(b); }
  catch { a.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); a.end('Não encontrado'); }
});
http.on('clientError', (_e, s) => s.destroy());

// ---------- websocket ----------
const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 8192, perMessageDeflate: { threshold: 512 } });
const tries = new Map<string, number>(); setInterval(() => tries.clear(), 60_000);
const limited = (ip: string, max: number) => { const n = (tries.get(ip) || 0) + 1; tries.set(ip, n); return n > max; };

wss.on('connection', (ws, req) => {
  const ip = process.env.TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x' : req.socket.remoteAddress || 'x';
  const c: Conn = { ws, acc: '', pid: '', room: null, seen: new Map(), tokens: 120, ip, alive: true };
  const fill = setInterval(() => { c.tokens = Math.min(120, c.tokens + 60); }, 1000);
  ws.on('pong', () => { c.alive = true; });
  ws.on('error', () => {});
  ws.on('close', () => { clearInterval(fill); c.room?.remove(c, false); });
  ws.on('message', async raw => {
    if (--c.tokens < 0) return;
    let m: any; try { m = JSON.parse(String(raw)); } catch { return; }
    if (!m || typeof m !== 'object') return;
    try {
      if (m.t === 'c') { if (Array.isArray(m.q)) for (const k of m.q.slice(0, 20)) c.room?.game.cmd(c.pid, k); return; }
      if (m.t === 'ping') { send(c, { t: 'pong', n: m.n }); return; }
      if (m.t === 'hello') {
        // conta anônima: o aparelho guarda uma chave secreta; o banco guarda só o hash
        const [id, key] = typeof m.key === 'string' ? m.key.split('.') : []; let row = id && key ? await db.get(id) : null;
        if (row && !timingSafeEqual(Buffer.from(sha(key)), Buffer.from(row.key_hash))) row = null;
        let full = m.key;
        if (!row) { if (limited('n' + ip, 20)) return send(c, { t: 'err', m: 'Muitas tentativas. Espere um minuto.' }); const nid = randomBytes(9).toString('base64url').replace(/\./g, '_'), k = randomBytes(24).toString('base64url'); await db.create(nid, sha(k)); full = nid + '.' + k; c.acc = nid; } else c.acc = row.id;
        c.pid = sha(c.acc + String(m.sid).slice(0, 40)).slice(0, 10);
        return send(c, { t: 'acc', key: full, save: row?.save ? cleanSave(JSON.parse(row.save)) : null });
      }
      if (!c.acc) return;
      if (m.t === 'create') {
        if (limited('c' + ip, 15)) return send(c, { t: 'err', m: 'Muitas salas criadas. Espere um minuto.' });
        c.room?.remove(c, true);
        // uma barbearia só pode estar aberta em uma sala por vez (evita salvamentos conflitantes)
        let r = [...rooms.values()].find(r => r.owner === c.acc);
        if (r && !r.conns.size) { if (r.game.dirtySave || r.writing) await r.persist(); rooms.delete(r.code); r = undefined; }
        if (!r) { const row = await db.get(c.acc); let code; do code = makeCode(rnd); while (rooms.has(code)); r = new Room(code, c.acc, row?.save ? JSON.parse(row.save) : null); rooms.set(code, r); }
        const e = r.add(c, m.name); return send(c, e ? { t: 'err', m: e } : { t: 'room', code: r.code, pid: c.pid });
      }
      if (m.t === 'join') {
        if (limited('j' + ip, 40)) return send(c, { t: 'err', m: 'Muitas tentativas. Espere um minuto.' });
        const r = rooms.get(cleanCode(m.code)); if (!r) return send(c, { t: 'err', m: 'Sala não encontrada. Confira o código.', gone: 1 });
        if (c.room !== r) c.room?.remove(c, true);
        const e = r.add(c, m.name); return send(c, e ? { t: 'err', m: e, gone: 1 } : { t: 'room', code: r.code, pid: c.pid });
      }
      if (m.t === 'leave') { c.room?.remove(c, true); return; }
    } catch (e) { console.error(e); send(c, { t: 'err', m: 'Erro no servidor. Tente de novo.' }); }
  });
  (ws as any).conn = c;
});
setInterval(() => { for (const ws of wss.clients) { const c = (ws as any).conn as Conn; if (!c) continue; if (!c.alive) { ws.terminate(); continue; } c.alive = false; ws.ping(); } }, 10_000);

const port = Number(process.env.PORT) || 3000;
http.listen(port, () => console.log(`NATHANAEL BRAZ: THE GAME em http://localhost:${port}`));
const stop = async () => { for (const r of rooms.values()) await r.persist(); await db.close(); process.exit(0); };
process.on('SIGTERM', stop); process.on('SIGINT', stop);
