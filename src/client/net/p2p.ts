/**
 * MULTIPLAYER SEM SERVIDOR PRÓPRIO (GitHub Pages e outros sites estáticos)
 * Os aparelhos se ligam direto por WebRTC. O serviço público do PeerJS só apresenta um ao outro.
 * O aparelho do anfitrião roda a simulação e valida tudo; os convidados só falam com ele.
 * Esta classe imita o canal usado em net.ts: estado próprio (presence) + lista de quem está.
 */
import Peer, { DataConnection } from 'peerjs';

const PRE = 'nbraz-jogo-v1-', opts = () => ({ debug: 0, ...((window as any).__peerOpts || {}) });
type Info = { peer: string; sameTab: boolean; presence: any };
type Change = { peers: Info[]; joined: Info[]; updated: Info[]; left: Info[] };

export class P2PRoom {
  private mine: any = {}; private subs: ((c: Change) => void)[] = []; private net: ((ok: boolean) => void)[] = []; private conns = new Map<string, { c: DataConnection; last: number; pr: any }>(); private timer = 0; private closed = false; private host: DataConnection | null = null; private trying = false; private last = 0; private hp: any = null;
  private constructor(private peer: Peer, private isHost: boolean, private code: string) {
    this.timer = window.setInterval(() => this.beat(), 1500);
    peer.on('disconnected', () => { if (!this.closed && !peer.destroyed) setTimeout(() => { if (!this.closed && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500); });
    peer.on('error', () => {});
    if (isHost) peer.on('connection', c => {
      c.on('open', () => { if (this.conns.size > 12) { c.close(); return; } this.conns.set(c.peer, { c, last: performance.now(), pr: null }); c.send(this.mine); });
      c.on('data', d => { const e = this.conns.get(c.peer); if (!e) return; e.last = performance.now(); if (!d || typeof d !== 'object' || (d as any).hb) return; const first = !e.pr; e.pr = d; const i = [{ peer: c.peer, sameTab: false, presence: d }]; this.fire(first ? { joined: i } : { updated: i }); });
      c.on('close', () => this.lost(c.peer));
    });
  }
  static open(code: string, isHost: boolean): Promise<P2PRoom> {
    return new Promise((ok, no) => {
      const p = isHost ? new Peer(PRE + code.toLowerCase(), opts()) : new Peer(opts()); let r: P2PRoom | null = null; const t = setTimeout(() => { p.destroy(); no(Error('tempo')); }, 14000);
      const fail = (e: any) => { if (r && !isHost && r.host?.open) return; clearTimeout(t); if (r) { r.closed = true; clearInterval(r.timer); } p.destroy(); no(e); };
      p.once('open', () => { r = new P2PRoom(p, isHost, code); if (isHost) { clearTimeout(t); ok(r); } else r.dial(() => { clearTimeout(t); ok(r!); }); }); p.on('error', e => { const k = (e as any).type; if (!r || (!isHost && !r.host?.open && !r.was)) fail(e); else void k; });
    });
  }
  private was = false;
  private dial(done?: () => void) {
    if (this.trying || this.closed || this.peer.destroyed) return; this.trying = true; const c = this.peer.connect(PRE + this.code.toLowerCase(), { reliable: true, serialization: 'json' }); const give = setTimeout(() => { this.trying = false; if (!c?.open) c?.close(); }, 9000); if (!c) { return; }
    c.on('open', () => { clearTimeout(give); this.trying = false; this.was = true; this.host = c; this.last = performance.now(); c.send(this.mine); this.net.forEach(f => f(true)); done?.(); });
    c.on('data', d => { if (this.host !== c) return; this.last = performance.now(); if (!d || typeof d !== 'object' || (d as any).hb) return; const first = !this.hp; this.hp = d; const i = [{ peer: 'host', sameTab: false, presence: d }]; this.fire(first ? { joined: i } : { updated: i }); });
    c.on('close', () => { if (this.host === c) { this.host = null; this.net.forEach(f => f(false)); } });
  }
  private lost(id: string) { const e = this.conns.get(id); if (!e) return; this.conns.delete(id); try { e.c.close(); } catch { /* */ } if (e.pr) this.fire({ left: [{ peer: id, sameTab: false, presence: e.pr }] }); }
  private beat() {
    const now = performance.now();
    if (this.isHost) { for (const [id, e] of [...this.conns]) { if (now - e.last > 9000) this.lost(id); else if (e.c.open) e.c.send({ hb: 1 }); } return; }
    if (this.host?.open && now - this.last < 9000) this.host.send({ hb: 1 }); else { if (this.host) { const h = this.host; this.host = null; h.close(); } if (this.was) this.dial(); }
  }
  private fire(c: Partial<Change>) { const f = { peers: [], joined: [], updated: [], left: [], ...c }; this.subs.forEach(s => s(f)); }
  presence(patch: any) {
    this.mine = { ...this.mine, ...patch }; for (const k in this.mine) if (this.mine[k] === null) delete this.mine[k];
    // conexão lenta: pula o quadro em vez de acumular atraso (o próximo traz o estado inteiro)
    const put = (c: DataConnection) => { if (c.open && ((c as any).dataChannel?.bufferedAmount ?? 0) < 60000) c.send(this.mine); };
    if (this.isHost) for (const e of this.conns.values()) put(e.c); else if (this.host) put(this.host);
    return Promise.resolve();
  }
  onPeers(f: (c: Change) => void) { this.subs.push(f); if (this.hp) { const p = this.hp; setTimeout(() => f({ peers: [], joined: [{ peer: 'host', sameTab: false, presence: p }], updated: [], left: [] })); } return () => { this.subs = this.subs.filter(s => s !== f); }; }
  onConnection(f: (ok: boolean) => void) { this.net.push(f); setTimeout(() => f(true)); return () => { this.net = this.net.filter(s => s !== f); }; }
  async leave() { this.closed = true; clearInterval(this.timer); this.peer.destroy(); }
}
