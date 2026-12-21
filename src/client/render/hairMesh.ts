import * as THREE from 'three';
import { COLS, Head, LAT, ROWS, VALID, hairline } from '../../shared/hair';

/** Espessura do cabelo (em raios de cabeça) para cada comprimento 0..9. */
const THICK = [-.03, .012, .03, .052, .08, .115, .16, .215, .285, .36];
const D = Math.PI / 180, LMIN = -40;
const thick = (l: number) => { const a = Math.floor(l), f = l - a; return THICK[a] + (THICK[Math.min(9, a + 1)] - THICK[a]) * f; };

/** Preenche a área sem cabelo com o vizinho válido, para a borda não "derreter". */
function field(len: number[]) { const f = len.slice(); for (let c = 0; c < COLS; c++) { const h = hairline(c); for (let r = 0; r < h; r++) f[r * COLS + c] = len[h * COLS + c]; } return f; }

/**
 * Casca de cabelo: uma malha cuja superfície sobe e desce conforme a grade
 * de comprimentos. Muda em tempo real a cada passada da ferramenta.
 */
export class HairShell {
  mesh: THREE.Mesh; private pos: THREE.BufferAttribute; private col: THREE.BufferAttribute; private U: number; private V: number;
  constructor(public radius: number, private hair: string, private skin: string, private curly: number, U = 48, V = 20, mat?: THREE.Material) {
    this.U = U; this.V = V; const n = (U + 1) * (V + 1), g = new THREE.BufferGeometry(), idx: number[] = [];
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3); this.col = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) { const a = v * (U + 1) + u, b = a + 1, c = a + U + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
    g.setAttribute('position', this.pos); g.setAttribute('color', this.col); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat || new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
  }
  paint(hair: string, skin: string, curly: number) { this.hair = hair; this.skin = skin; this.curly = curly; }
  update(h: Head, guide?: number[], focus?: Set<number>) {
    const { U, V } = this, F = field(h.len), G = guide ? guide : null, hc = new THREE.Color(this.hair), sk = new THREE.Color(this.skin), c = new THREE.Color(), messy = 1 - h.prep / 100, wet = h.wet / 100;
    const P = this.pos.array as Float32Array, C = this.col.array as Float32Array;
    for (let v = 0; v <= V; v++) {
      const la = LMIN + (90 - LMIN) * (v / V); let r = 0; while (r < ROWS - 2 && LAT[r + 1] < la) r++; const fr = Math.min(1, Math.max(0, (la - LAT[r]) / (LAT[r + 1] - LAT[r])));
      for (let u = 0; u <= U; u++) {
        const uu = u % U, cf = uu / U * COLS, c0 = Math.floor(cf) % COLS, c1 = (c0 + 1) % COLS, ff = cf - Math.floor(cf), th = uu / U * Math.PI * 2;
        const i00 = r * COLS + c0, i01 = r * COLS + c1, i10 = i00 + COLS, i11 = i01 + COLS;
        const l = (F[i00] * (1 - ff) + F[i01] * ff) * (1 - fr) + (F[i10] * (1 - ff) + F[i11] * ff) * fr;
        // máscara da linha do cabelo
        const e0 = LAT[hairline(c0)], e1 = LAT[hairline(c1)], edge = e0 * (1 - ff) + e1 * ff - 7, m = Math.min(1, Math.max(0, (la - edge) / 6 + .5));
        const sn = Math.sin(th), cs = Math.cos(th), y = Math.sin(la * D), k = Math.cos(la * D);
        let t = thick(Math.min(9, l)); const L = Math.max(0, l - 1) / 8;
        const wob = this.curly ? Math.sin(th * 11 + la * .23) * Math.sin(la * .31 + th * 5) * .5 + Math.sin(th * 17 - la * .4) * .35 : Math.sin(th * 24 + Math.sin(la * .12) * 2) * .35;
        const mess = (Math.sin(th * 7.3 + la * .5) + Math.sin(th * 13.1 - la * .37)) * .5 * messy;
        if (t > 0) t *= 1 + (wob * (this.curly ? .3 : .13) + mess * .22) * Math.min(1, L * 2.2) * (1 - wet * .6) - wet * .3;
        const R = this.radius * (m < .5 ? 1 - (.5 - m) * .16 : 1 + t * Math.min(1, (m - .5) * 2.4)), hang = l > 5 && la < 30 ? (l - 5) * .045 * this.radius * (1 - Math.max(0, la) / 40) * Math.max(0, -cs + .2) : 0;
        const i = (v * (U + 1) + u) * 3; P[i] = sn * k * R; P[i + 1] = y * R - hang * 1.5; P[i + 2] = cs * k * R - hang * .15;
        const a = Math.min(1, l / 2.4); c.copy(sk).lerp(hc, l < .05 ? 0 : .28 + a * .72);
        const st = 1 + (this.curly ? wob * .28 : wob * .34) * a; c.multiplyScalar(st * (1 - wet * .35));
        if (G) { const near = (fr < .5 ? r : r + 1) * COLS + (ff < .5 ? c0 : c1); if (VALID[near] && (!focus || focus.has(near))) { const d = h.len[near] - G[near]; if (d > 0) c.lerp(TOO_LONG, Math.min(.6, .3 + d * .07)); else if (d < 0) c.lerp(TOO_SHORT, .75); else c.lerp(OK, .42); } }
        C[i] = c.r; C[i + 1] = c.g; C[i + 2] = c.b;
      }
    }
    this.pos.needsUpdate = this.col.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); this.mesh.geometry.computeBoundingSphere();
  }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
const TOO_LONG = new THREE.Color('#ff9d1f'), TOO_SHORT = new THREE.Color('#ff2a4d'), OK = new THREE.Color('#25d06a');
