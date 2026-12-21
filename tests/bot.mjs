// Robô que joga de verdade: só usa os mesmos comandos que um jogador humano.
import { Game, Grid, newSave, applyStroke, CUTS, targetFor, unpackHead, startHead, VALID, LAT, COLS, tilesOf } from '../dist/shared.mjs';
const CHAIR = 7, WAIT = 1, PAY = 9;
/** Corta seguindo a guia: passadas da maior altura para a menor. */
export function strokes(head, target) {
  const out = [[2, 0, Array.from({ length: 36 }, (_, i) => [(i * 40) % 360, 30]).flat()], [4, 0, Array.from({ length: 30 }, () => [0, 60]).flat()]];
  for (let g = 8; g >= 0; g--) { const pts = []; for (let i = 0; i < 128; i++) if (VALID[i] && target[i] === g && head.len[i] > g) pts.push((i % COLS) * 22.5, LAT[(i / COLS) | 0]); for (let k = 0; k < (g > 6 ? 7 - 0 : 1); k++) if (pts.length) out.push([g > 6 ? 1 : 0, g, pts]); }
  out.push([3, 0, Array.from({ length: 16 }, (_, c) => [c * 22.5, LAT[[5, 5, 5, 3, 2, 1, 0, 0, 0, 0, 0, 1, 2, 3, 5, 5][c]]]).flat()]); return out;
}
export class Bot {
  constructor(send, layout) { this.send = send; this.lay = layout; this.job = null; this.wait = 0; }
  /** view: {p: minha linha, d: dyn} */
  think(p, d, heads, grid, dt) {
    const x = p[1] / 100, z = p[2] / 100, F = id => this.lay.findIndex(l => l[0] === id); this.wait -= dt; if (this.wait > 0) return;
    if (p[6] >= 0) { const st = d.s.find(s => s[0] === p[6]), c = d.c.find(c => c[0] === st?.[1]); if (!c) { this.send(['x']); this.wait = .2; return; }
      if (!this.plan || this.pid !== c[0]) { this.pid = c[0]; const h = heads[c[0]] ? unpackHead(heads[c[0]]) : startHead(c[3], c[1]); this.plan = strokes(h, targetFor(c[3], c[1])).flatMap(([t, g, a]) => { const o = []; for (let i = 0; i < a.length; i += 8) o.push(['k', t, g, a.slice(i, i + 8)]); return o; }).filter(k => st[2] & (1 << k[1])); }
      if (this.plan.length) { this.send(this.plan.shift()); this.wait = .19; } else { this.send(['f']); this.plan = null; this.wait = .3; } return; }
    const fol = d.c.find(c => c[0] === p[15]); let goal = null, near = null, hold = false;
    const busy = id => d.p.some(q => q !== p && q[6] === id), chairs = d.s; const pay = d.c.find(c => c[7] === PAY), need = chairs.find(s => { const c = d.c.find(c => c[0] === s[1]); return c && c[7] === CHAIR && !s[3]; }), ready = chairs.find(s => { const c = d.c.find(c => c[0] === s[1]); return c && c[7] === CHAIR && s[3]; }), dirty = chairs.find(s => !s[1] && s[4] > 0), free = chairs.find(s => !s[1] && !s[4]);
    if (p[4] === 6 && need) goal = need[0]; else if (p[4] === 7 && dirty) { goal = dirty[0]; hold = true; } else if (p[4]) goal = p[4] === 6 ? F('stock') : p[4] === 7 ? F('broom') : F('rack');
    else if (fol) goal = free ? free[0] : null; else if (ready) goal = ready[0]; else if (pay) goal = F('reception'); else if (need) goal = F('stock'); else if (dirty) goal = F('broom'); else near = free && d.c.find(c => c[7] === WAIT);
    let tx, tz; if (goal !== null && goal >= 0) { const l = this.lay[goal]; [tx, tz] = tilesOf(l).sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0]; } else if (near) { tx = Math.floor(near[4] / 100); tz = Math.floor(near[5] / 100); } else { this.send(['i', 0, 0, 0, 0]); return; }
    const path = grid.path(Math.floor(x), Math.floor(z), tx, tz); const hit = near ? p[11] === 1 && p[12] === near[0] : p[12] === goal && p[11] && ![10, 12, 20].includes(p[11]);
    if (hit) { this.send(['i', 0, 0, 0, hold ? 1 : 0]); if (!hold) { this.send(['a']); this.wait = .25; } return; }
    const n = path.length > 1 ? path[0] : [tx, tz]; let dx = n[0] + .5 - x, dz = n[1] + .5 - z; const l = Math.hypot(dx, dz) || 1; this.send(['i', dx / l, dz / l, 0, 0]);
  }
}
