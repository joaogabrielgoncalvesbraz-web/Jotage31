import * as THREE from 'three';
import { DOOR, FURN, LEVELS } from '../../shared/data';
import { Build, canvasTex, matte, mesh } from './geo';
import { Piece, buildFurn, poleTex } from './furniture';

const brick = () => canvasTex(256, 256, g => { g.fillStyle = '#8f5a45'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const v = ((r * 7 + c * 13) % 5) / 5; g.fillStyle = `hsl(${14 + v * 6},${38 + v * 8}%,${44 + v * 9}%)`; const x = c * 64 + (r % 2) * 32; g.beginPath(); g.roundRect(x + 3, r * 32 + 3, 58, 26, 5); g.fill(); g.fillStyle = 'rgba(255,230,200,.13)'; g.fillRect(x + 7, r * 32 + 5, 48, 5); } });
const sign = (w: number, h: number, lines: [string, number, number, string][]) => canvasTex(w, h, g => { g.fillStyle = '#1d1c20'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c98d55'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.strokeRect(24, 24, w - 48, h - 48); g.textAlign = 'center'; for (const [t, y, s, c] of lines) { g.fillStyle = c; g.font = `${s}px "Lilita One", Impact, sans-serif`; g.fillText(t, w / 2, y, w - 70); } });

/** Cenário: chão, paredes, porta, luzes e móveis. É refeito quando a barbearia muda. */
export class Room {
  o = new THREE.Group(); pieces: Piece[] = []; w = 10; h = 8; private furn = new THREE.Group(); private door = new THREE.Group(); doorOpen = 0; private shop = 0; private own: { dispose(): void }[] = []; hot = new THREE.Group();
  constructor() { this.o.add(this.furn); }
  private tex<T extends { dispose(): void }>(t: T) { this.own.push(t); return t; }
  shell(shop: number) {
    if (shop === this.shop) return; this.shop = shop; const L = LEVELS[shop - 1]; this.w = L.w; this.h = L.h;
    this.own.forEach(x => x.dispose()); this.own = []; [...this.o.children].forEach(c => { if (c !== this.furn) this.o.remove(c); }); this.door = new THREE.Group();
    const add = (m: THREE.Object3D, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); this.o.add(m); return m; };
    // piso xadrez, com um par de cores para cada área
    const S = 32, fl = this.tex(canvasTex(L.w * S, L.h * S, g => {
      for (let x = 0; x < L.w; x++) for (let z = 0; z < L.h; z++) { const zone = [...L.zones].reverse().find(q => x >= q.x) || LEVELS[0].zones[0], all = LEVELS.slice(0, shop).flatMap(l => l.zones).filter(q => x >= q.x).sort((a, b) => b.x - a.x)[0] || zone; g.fillStyle = all.floor[(x + z) % 2]; g.fillRect(x * S, z * S, S, S); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x * S + 1, z * S + 1, S - 2, 3); g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(x * S, z * S + S - 1.5, S, 1.5); g.fillRect(x * S + S - 1.5, z * S, 1.5, S); }
      const q = g.createLinearGradient(0, 0, 0, S * 1.6); q.addColorStop(0, 'rgba(20,10,20,.35)'); q.addColorStop(1, 'rgba(20,10,20,0)'); g.fillStyle = q; g.fillRect(0, 0, L.w * S, S * 1.6);
    }));
    const f = new THREE.Mesh(this.tex(new THREE.PlaneGeometry(L.w, L.h)), this.tex(new THREE.MeshLambertMaterial({ map: fl }))); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; add(f, L.w / 2, 0, L.h / 2);
    const base = mesh(this.tex(new Build().box('#5a3a26', L.w + .5, .4, L.h + .4, [L.w / 2, -.21, L.h / 2 + .02], undefined, .05).box('#77707f', L.w + 60, .1, 60, [L.w / 2, -.46, L.h / 2], undefined, .02).geo()), matte); base.castShadow = false; add(base);
    // paredes
    const H = 2.6, bt = this.tex(brick()); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; const wall = (w: number, h: number, x: number, y: number, z: number, ry = 0) => { const g = this.tex(new THREE.BoxGeometry(w, h, .2)), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / 2, (p.getY(i) + h / 2 + y) / 2); const m = new THREE.Mesh(g, wm); m.rotation.y = ry; m.receiveShadow = m.castShadow = true; add(m, x, y, z); };
    const wm = this.tex(new THREE.MeshLambertMaterial({ map: bt })), d0 = DOOR.x, d1 = DOOR.x + 1;
    wall(d0 + .2, H, (d0 - .2) / 2, H / 2, -.1); wall(L.w - d1 + .2, H, (L.w + d1 + .2) / 2, H / 2, -.1); wall(1, H - 2, d0 + .5, 2 + (H - 2) / 2, -.1); wall(L.h + .2, H, -.1, H / 2, L.h / 2 - .1, Math.PI / 2); wall(L.h + .2, H, L.w + .1, H / 2, L.h / 2 - .1, Math.PI / 2);
    const b = new Build(), lam = (x: number, w: number) => b.box('#6b4226', w, .8, .06, [x + w / 2, .4, .02], undefined, .015).box('#c98d55', w, .07, .09, [x + w / 2, .82, .03], undefined, .02).box('#3f2716', w, .1, .08, [x + w / 2, .05, .03], undefined, .02).box('#c98d55', w, .1, .28, [x + w / 2, H + .03, -.1], undefined, .03);
    lam(0, d0); lam(d1, L.w - d1); b.box('#c98d55', 1.2, .1, .28, [d0 + .5, H + .03, -.1], undefined, .03);
    for (const s of [0, 1]) { const x = s ? L.w - .02 : .02; b.box('#6b4226', .06, .8, L.h, [x, .4, L.h / 2], undefined, .015).box('#c98d55', .09, .07, L.h, [x, .82, L.h / 2], undefined, .02).box('#c98d55', .28, .1, L.h + .2, [s ? L.w + .1 : -.1, H + .03, L.h / 2 - .1], undefined, .03); }
    // meias-paredes que separam as salas
    for (const [x, z] of L.walls) b.box('#a5654b', 1, .95, 1.01, [x + .5, .47, z + .5], undefined, .02).box('#c98d55', 1.08, .09, 1.06, [x + .5, .98, z + .5], undefined, .03);
    for (const x of new Set(L.walls.map(w => w[0]))) { const n = L.walls.filter(w => w[0] === x).length; b.cyl('#c7683c', .16, .12, .2, [x + .5, 1.12, n - .5]); for (let i = 0; i < 6; i++) b.ball('#57b85a', .14, [x + .5 + Math.sin(i) * .12, 1.36, n - .5 + Math.cos(i * 1.7) * .12], [.6, 1.2, .5]); }
    // batente, capacho e calçada
    b.box('#f3ead9', .1, 2.05, .3, [d0 - .02, 1.02, -.1], undefined, .02).box('#f3ead9', .1, 2.05, .3, [d1 + .02, 1.02, -.1], undefined, .02).box('#f3ead9', 1.14, .1, .3, [d0 + .5, 2.03, -.1], undefined, .02).box('#a8232c', .84, .025, .55, [d0 + .5, .012, .42], undefined, .01).box('#b9b6bd', 4, .3, 3, [d0 + .5, -.16, -1.7], undefined, .02);
    // rodapé da frente
    b.box('#c98d55', L.w + .5, .16, .12, [L.w / 2, .02, L.h + .08], undefined, .03);
    add(mesh(this.tex(b.geo()), matte));
    const db = this.tex(new Build().box('#2563d4', .92, 1.94, .07, [.46, .97, 0], undefined, .03).box('#cfeaf5', .62, 1.0, .08, [.46, 1.28, 0], undefined, .03).ball('#dda83a', .045, [.82, .9, .06]).box('#f6f0e2', .4, .14, .02, [.46, .55, .045], undefined, .01).geo());
    this.door.add(mesh(db, matte)); add(this.door, d0 + .04, 0, -.05);
    // placas e relógio
    const put = (t: THREE.Texture, w: number, h: number, x: number, y: number, z: number, ry = 0) => { const m = new THREE.Mesh(this.tex(new THREE.PlaneGeometry(w, h)), this.tex(new THREE.MeshLambertMaterial({ map: this.tex(t), emissive: 0x332a20 }))); m.rotation.y = ry; add(m, x, y, z); };
    put(sign(512, 256, [['NATHANAEL BRAZ', 128, 62, '#fff'], ['BARBEARIA', 200, 46, '#e8b04a']]), 1.7, .85, 5.55, 1.95, .015);
    put(sign(384, 384, [['CORTE', 120, 68, '#e8b04a'], ['ESTILO', 210, 68, '#fff'], ['QUALIDADE', 300, 60, '#fff']]), 1.1, 1.1, .015, 1.72, 3, Math.PI / 2);
    if (L.w > 10) put(sign(512, 256, [['CAFÉ, CORTE', 118, 60, '#fff'], ['E RESENHA', 194, 60, '#e8b04a']]), 1.7, .85, L.w - 1.6, 2.0, .015);
    // poste giratório na entrada
    const pb = mesh(this.tex(new Build().cyl('#1f1f25', .11, .13, .08, [0, .52, 0]).cyl('#c3c9d2', .1, .1, .06, [0, .46, 0]).cyl('#c3c9d2', .1, .1, .06, [0, -.02, 0]).cyl('#1f1f25', .11, .09, .08, [0, -.08, 0]).box('#1f1f25', .05, .05, .16, [0, .22, -.12], undefined, .01).geo()), matte); add(pb, 2.35, 1.5, .2);
    const pc = new THREE.Mesh(this.tex(new THREE.CylinderGeometry(.085, .085, .46, 16, 1, true)), this.tex(new THREE.MeshLambertMaterial({ map: poleTex() }))); add(pc, 2.35, 1.72, .2);
    this.o.add(this.furn);
  }
  layout(rows: number[][], shop: number) {
    [...this.furn.children].forEach(c => this.furn.remove(c)); this.pieces = rows.map(([f, x, z, r]) => this.piece(FURN[f].id, x, z, r, shop)); this.pieces.forEach(p => this.furn.add(p.o));
  }
  piece(id: string, x: number, z: number, r: number, shop: number) { const p = buildFurn(id, shop), two = FURN.find(f => f.id === id)!.w === 2; p.o.rotation.y = r * Math.PI / 2; place(p.o, x, z, r, two); return p; }
  tick(t: number, dt: number) { poleTex().offset.y = -t * .35; for (const p of this.pieces) p.anim?.(t); const a = this.doorOpen > 0 ? 1.75 : 0; this.doorOpen -= dt; this.door.rotation.y += (a - this.door.rotation.y) * Math.min(1, dt * 7); }
}
/** Peças de 2 blocos crescem em +x (ou +z); giradas 180°/270°, o modelo precisa partir do outro bloco. */
export function place(o: THREE.Object3D, x: number, z: number, r: number, two: boolean) { let ox = x + .5, oz = z + .5; if (two && r === 2) ox++; if (two && r === 1) oz++; o.position.set(ox, 0, oz); }
