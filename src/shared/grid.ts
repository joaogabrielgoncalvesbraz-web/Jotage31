import { DOOR, LEVELS, Placed } from './data';
import { tilesOf } from './save';

/** Mapa de colisão da barbearia, com busca de caminho para os clientes. */
export class Grid {
  w: number; h: number; solid: Uint8Array;
  constructor(shop: number, layout: Placed[]) {
    const L = LEVELS[shop - 1];
    this.w = L.w; this.h = L.h; this.solid = new Uint8Array(this.w * this.h);
    for (const [x, z] of L.walls) this.solid[z * this.w + x] = 1;
    for (const p of layout) for (const [x, z] of tilesOf(p)) this.solid[z * this.w + x] = 1;
  }
  blocked(x: number, z: number) {
    if (x === DOOR.x && (z === -1 || z === -2)) return false;
    return x < 0 || z < 0 || x >= this.w || z >= this.h || this.solid[z * this.w + x] === 1;
  }
  /** Distâncias a partir de um ponto (para conferir se tudo é alcançável). */
  flood(sx: number, sz: number) {
    const d = new Int16Array(this.w * this.h).fill(-1); if (this.blocked(sx, sz)) return d;
    const q = [sz * this.w + sx]; d[q[0]] = 0;
    for (let i = 0; i < q.length; i++) {
      const x = q[i] % this.w, z = (q[i] / this.w) | 0;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + a, Z = z + b; if (Z < 0 || this.blocked(X, Z)) continue;
        const k = Z * this.w + X; if (d[k] < 0) { d[k] = d[q[i]] + 1; q.push(k); }
      }
    }
    return d;
  }
  /** Caminho em blocos; o destino pode ser um móvel (cadeira, sofá). Fora da porta z = -2. */
  path(ax: number, az: number, bx: number, bz: number): [number, number][] {
    const W = this.w + 2, H = this.h + 3, key = (x: number, z: number) => (z + 2) * W + x + 1;
    const from = new Int32Array(W * H).fill(-1), s = key(ax, az), g = key(bx, bz);
    if (s === g) return [[bx, bz]];
    const q = [s]; from[s] = s;
    for (let i = 0; i < q.length; i++) {
      const k = q[i]; if (k === g) break;
      const x = (k % W) - 1, z = ((k / W) | 0) - 2;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + a, Z = z + b; if (X < 0 || Z < -2 || X >= this.w || Z >= this.h) continue;
        const n = key(X, Z); if (from[n] >= 0) continue;
        if (n !== g && this.blocked(X, Z)) continue;
        from[n] = k; q.push(n);
      }
    }
    if (from[g] < 0) return [];
    const out: [number, number][] = []; let k = g;
    while (k !== s) { out.push([(k % W) - 1, ((k / W) | 0) - 2]); k = from[k]; }
    return out.reverse();
  }
}

export const RADIUS = .3;
export interface Body { x: number; z: number }
/** Movimento com colisão. Roda igual no servidor e na previsão do aparelho. */
export function moveBody(g: Grid, b: Body, dx: number, dz: number, others: Body[]) {
  const hit = (x: number, z: number) => {
    for (let i = Math.floor(x - RADIUS); i <= Math.floor(x + RADIUS); i++) for (let j = Math.floor(z - RADIUS); j <= Math.floor(z + RADIUS); j++) if (j < 0 || g.blocked(i, j)) return true;
    return false;
  };
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / .2)); dx /= n; dz /= n;
  for (let s = 0; s < n; s++) {
    if (!hit(b.x + dx, b.z)) b.x += dx;
    if (!hit(b.x, b.z + dz)) b.z += dz;
  }
  for (const o of others) {
    const ox = b.x - o.x, oz = b.z - o.z, d = Math.hypot(ox, oz);
    if (d > .001 && d < RADIUS * 1.9) {
      const k = (RADIUS * 1.9 - d) / d * .5, X = b.x + ox * k, Z = b.z + oz * k;
      if (!hit(X, b.z)) b.x = X; if (!hit(b.x, Z)) b.z = Z;
    }
  }
}
