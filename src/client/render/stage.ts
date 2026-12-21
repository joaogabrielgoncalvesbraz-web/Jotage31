import * as THREE from 'three';
import { FURN, LEVELS, P, Placed, furnIndex } from '../../shared/data';
import { Grid, moveBody } from '../../shared/grid';
import { CS, Game } from '../../shared/game';
import { lookOf } from '../../shared/clients';
import { startHead, unpackHead } from '../../shared/hair';
import { tilesOf } from '../../shared/save';
import type { Store } from '../net/net';
import { Build, matte, mesh } from './geo';
import { Rig, animate, buildCarry, buildClient, buildHero, disposeRig, heroPose, setAcc, setHair } from './people';
import { Piece, buildFurn } from './furniture';
import { Room, place } from './room';

interface Actor { rig: Rig; key: string; carry: number; item?: THREE.Mesh; x: number; z: number; ang: number; hv: any; px: number; pz: number }
const turn = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/** Palco 3D: desenha o estado recebido, com interpolação e previsão do próprio jogador. */
export class Stage {
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 1, .5, 120); room = new Room(); players = new Map<string, Actor>(); clients = new Map<number, Actor>(); private items = new Map<number, THREE.Mesh>(); private stuff = new Map<number, { cape: THREE.Mesh; dirt: THREE.Mesh; tools: THREE.Mesh[] }>(); grid = new Grid(1, LEVELS[0].adds); rows: number[][] = []; shop = 0; private ring: THREE.Mesh; me: Actor | null = null; input = { dx: 0, dz: 0, run: false }; private sun: THREE.DirectionalLight; private look = new THREE.Vector3(5, 0, 4); private pos = new THREE.Vector3(5, 10, 14); private pops: { m: THREE.Mesh; v: THREE.Vector3; t: number }[] = []; ghost: Piece | null = null; private ghostKey = ''; private gmark: THREE.Mesh; camMode: 'auto' | 'inteira' | 'seguir' = 'auto'; heroes: Rig[] = []; private stepT = 0; onStep = () => {}; snapCam = true; upShoes = 0; private coin = new Build().cyl('#ffd447', .1, .1, .03, [0, 0, 0], [Math.PI / 2, 0, 0]).geo();
  constructor() {
    this.scene.background = new THREE.Color('#8a8791'); this.scene.fog = new THREE.Fog('#8a8791', 40, 80); this.scene.add(new THREE.HemisphereLight(0xfff3e2, 0x8a6a62, 1.95), this.room.o);
    const s = this.sun = new THREE.DirectionalLight(0xffe4c2, 2.1); s.castShadow = true; s.shadow.mapSize.set(1536, 1536); s.shadow.normalBias = .035; s.shadow.bias = -.0004; this.scene.add(s, s.target);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.44, .56, 28), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: .9, depthTest: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.renderOrder = 5; this.scene.add(this.ring);
    this.gmark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x25d06a, transparent: true, opacity: .55, depthWrite: false })); this.gmark.rotation.x = -Math.PI / 2; this.gmark.visible = false; this.scene.add(this.gmark);
  }
  setLayout(rows: number[][], shop: number) {
    this.rows = rows; if (shop !== this.shop) { this.shop = shop; this.room.shell(shop); const { w, h } = this.room, r = Math.max(w, h) * .62 + 2, c = this.sun.shadow.camera; this.sun.position.set(w / 2 - w * .15, 14, h / 2 + 7); this.sun.target.position.set(w / 2, 0, h / 2); Object.assign(c, { left: -w * .62 - 1, right: w * .62 + 1, top: r, bottom: -r, near: 1, far: 40 }); c.updateProjectionMatrix(); }
    this.room.layout(rows, shop); this.grid = new Grid(shop, rows.map(r => [FURN[r[0]].id, r[1], r[2], r[3]] as Placed)); this.stuff.forEach(s => { s.cape.removeFromParent(); s.dirt.removeFromParent(); s.tools.forEach(t => t.removeFromParent()); }); this.stuff.clear();
  }
  refresh() { const s = this.shop; this.shop = 0; (this.room as any).shop = 0; if (s) this.setLayout(this.rows, s); }
  clear() { for (const a of [...this.players.values(), ...this.clients.values()]) disposeRig(a.rig); this.players.clear(); this.clients.clear(); this.items.forEach(m => m.removeFromParent()); this.items.clear(); this.me = null; this.ring.visible = false; }
  private actor(rig: Rig, key: string, x: number, z: number, ang: number): Actor { rig.root.position.set(x, 0, z); this.scene.add(rig.root); return { rig, key, carry: 0, x, z, ang, hv: null, px: x, pz: z }; }
  pop(x: number, z: number, n: number) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(this.coin, matte); m.position.set(x, 1.4, z); this.scene.add(m); this.pops.push({ m, v: new THREE.Vector3((Math.random() - .5) * 3, 3 + Math.random() * 2, (Math.random() - .5) * 3), t: 1 }); } }

  /** tela inicial e sala de espera: personagens em fila, em pose */
  lineup(chars: { char: number; acc: number }[], t: number, dt: number, aspect: number, frac: number) {
    const key = chars.map(c => c.char).join(); if ((this as any).lk !== key) { (this as any).lk = key; this.heroes.forEach(disposeRig); this.heroes = chars.map(c => { const r = buildHero(c.char); this.scene.add(r.root); return r; }); }
    this.room.pieces.forEach((p, i) => { p.o.visible = this.rows[i][2] < 2; }); (this.scene.background as THREE.Color).set('#2a1f2b'); const n = chars.length, cx = this.room.w > 10 ? 6.2 : 5.4, z = 3.4; this.heroes.forEach((r, i) => { animate(r, dt, 0, false, false); heroPose(r, chars[i].char, t); setAcc(r, chars[i].acc); r.root.position.set(cx + (i - (n - 1) / 2) * 1.06, 0, z); r.root.rotation.y = -(i - (n - 1) / 2) * .07; });
    const half = Math.max(n * .56 + .1, 1.35), tan = Math.tan(14 * Math.PI / 180), d = Math.max(half / (tan * aspect), 1.15 / tan / Math.max(.3, frac)); this.cam.fov = 28; this.pos.set(cx, 1.5 + d * .05, z + d); this.look.set(cx, .82, z); this.cam.position.copy(this.pos); this.cam.lookAt(this.look); this.ring.visible = false;
  }
  endLineup() { this.room.pieces.forEach(p => { p.o.visible = true; }); (this.scene.background as THREE.Color).set('#5b5364'); (this.scene.fog as THREE.Fog).color.set('#5b5364'); this.heroes.forEach(disposeRig); this.heroes = []; (this as any).lk = ''; this.snapCam = true; }

  sync(store: Store, meId: string, dt: number, t: number) {
    const d = store.dyn; if (!d) return; const seen = new Set<string>(), k = 1 - Math.pow(.00002, dt);
    const bodies = (d.p as any[]).map(p => ({ x: p[1] / 100, z: p[2] / 100, id: p[16] as string }));
    for (const p of d.p as any[]) {
      const id = p[16], key = 'h' + p[0]; seen.add(id); const x = p[1] / 100, z = p[2] / 100, ang = p[3] / 50; let a = this.players.get(id);
      if (!a || a.key !== key) { if (a) disposeRig(a.rig); a = this.actor(buildHero(p[0]), key, x, z, ang); this.players.set(id, a); }
      setAcc(a.rig, p[14]); const mine = id === meId; let st = p[5]; a.rig.root.visible = !!p[9] || Math.sin(t * 8) > 0;
      if (mine) {
        this.me = a; const e = Math.hypot(x - a.x, z - a.z), m = Math.hypot(this.input.dx, this.input.dz);
        if (e > 1.6 || p[6] >= 0) { a.x += (x - a.x) * (e > 1.6 ? 1 : k); a.z += (z - a.z) * (e > 1.6 ? 1 : k); a.ang = turn(a.ang, ang, k); }
        else { if (m > .05 && d.pz === 0) { const v = Game.speed({ char: p[0], run: this.input.run, ab: p[8] }, this.upShoes); moveBody(this.grid, a, this.input.dx * v * dt, this.input.dz * v * dt, bodies.filter(b => b.id !== id)); a.ang = turn(a.ang, Math.atan2(this.input.dx, this.input.dz), Math.min(1, dt * 16)); st = this.input.run ? 2 : 1; } else if (st !== 3) st = 0; const c = Math.min(1, dt * (m > .05 ? 1.6 : 7)); a.x += (x - a.x) * c; a.z += (z - a.z) * c; }
        if (st === 1 || st === 2) { this.stepT -= dt * (st === 2 ? 1.5 : 1); if (this.stepT < 0) { this.stepT = .3; this.onStep(); } }
      } else { a.x += (x - a.x) * k; a.z += (z - a.z) * k; a.ang = turn(a.ang, ang, k); }
      if (a.carry !== p[4]) { a.carry = p[4]; if (a.item) { a.item.removeFromParent(); a.item.geometry.dispose(); a.item = undefined; } if (p[4]) { a.item = buildCarry(p[4]); a.item.rotation.x = 1.25; a.rig.hand.add(a.item); } }
      a.rig.root.position.set(a.x, 0, a.z); a.rig.root.rotation.y = a.ang; animate(a.rig, dt, p[6] >= 0 ? 3 : st, p[4] > 0, false);
    }
    for (const [id, a] of this.players) if (!seen.has(id)) { disposeRig(a.rig); this.players.delete(id); }
    const cs = new Set<number>();
    for (const c of d.c as any[]) {
      const id = c[0], key = c[1] + '.' + c[3]; cs.add(id); const x = c[4] / 100, z = c[5] / 100, st = c[7], fl = c[9]; let a = this.clients.get(id);
      if (!a || a.key !== key) { if (a) disposeRig(a.rig); const l = lookOf(c[1], !!c[2]); a = this.actor(buildClient(l, c[1]), key, x, z, c[6] / 50); this.clients.set(id, a); setHair(a.rig, startHead(c[3], c[1])); }
      const hv = store.get('h' + id); if (hv && hv !== a.hv) { a.hv = hv; setHair(a.rig, unpackHead(hv)); }
      const chair = st === CS.chair || st === CS.wash || st === CS.washed, sit = chair || (st === CS.wait && !!(fl & 8)); const ck = Math.min(1, dt * 9); a.x += (x - a.x) * ck; a.z += (z - a.z) * ck; a.ang = turn(a.ang, c[6] / 50, ck);
      const mv = Math.hypot(x - a.x, z - a.z) > .04; const lift = st === CS.chair ? .14 : st === CS.wash || st === CS.washed ? .08 : sit ? .16 : 0, off = st === CS.wash || st === CS.washed ? .22 : .02; a.rig.root.position.set(a.x + (sit ? Math.sin(a.ang) * off : 0), a.rig.root.position.y + (lift - a.rig.root.position.y) * ck, a.z + (sit ? Math.cos(a.ang) * off : 0)); a.rig.root.rotation.y = a.ang;
      animate(a.rig, dt, sit ? 0 : mv ? (st === CS.angry ? 2 : 1) : 0, false, sit); if (st === CS.wash) a.rig.head.rotation.x = -.5; else a.rig.head.rotation.x = 0;
      if ((st === CS.enter || st >= CS.happy) && z < 1) this.room.doorOpen = .5;
    }
    for (const [id, a] of this.clients) if (!cs.has(id)) { disposeRig(a.rig); this.clients.delete(id); }
    for (const s of d.s as any[]) {
      const f = this.rows[s[0]]; if (!f) continue; let u = this.stuff.get(s[0]);
      if (!u) {
        const g = new Build(); g.cyl('#f3f3f5', .2, .37, .5, [0, .74, .06], undefined, 18).cyl('#2563d4', .205, .215, .05, [0, .98, .06], undefined, 18); const cape = mesh(g.geo(), matte);
        const h = new Build(); for (let i = 0; i < 16; i++) h.ball(i % 2 ? '#2a1a12' : '#4a2f1f', .06 + (i % 3) * .02, [Math.sin(i * 2.4) * (.3 + (i % 4) * .08), .03, Math.cos(i * 2.4) * (.3 + (i % 4) * .08) + .1], [1.3, .35, 1], undefined, 6); const dirt = mesh(h.geo(), matte, false);
        const tools = [1, 2, 3, 4, 5].map((c, i) => { const m = buildCarry(c); m.scale.setScalar(.72); m.position.set(i < 3 ? -.42 : .42, .62, .16 - (i % 3) * .17); m.rotation.x = Math.PI / 2; m.rotation.z = .3; return m; });
        u = { cape, dirt, tools }; const o = this.room.pieces[s[0]]?.o; if (!o) continue; o.add(cape, dirt, ...tools); this.stuff.set(s[0], u);
      }
      u.cape.visible = !!s[3] && s[1] > 0; u.dirt.visible = s[4] > 0; u.dirt.scale.setScalar(.35 + s[4] / 100 * .65); u.tools.forEach((m, i) => { m.visible = !!(s[2] & (1 << i)); });
    }
    const fs = new Set<number>(); for (const f of d.f as any[]) { fs.add(f[0]); if (!this.items.has(f[0])) { const m = buildCarry(f[1]); m.position.set(f[2] / 100, .1, f[3] / 100); m.rotation.z = 1.2; this.scene.add(m); this.items.set(f[0], m); } } for (const [id, m] of this.items) if (!fs.has(id)) { m.removeFromParent(); m.geometry.dispose(); this.items.delete(id); }
    // anel no alvo da ação
    const mp = (d.p as any[]).find(p => p[16] === meId); let tx = 0, tz = 0, on = false; if (mp && mp[6] < 0) { const [pk, pid] = [mp[11], mp[12]]; if (pk === P.call || pk === P.coffee) { const a = this.clients.get(pid); if (a) { tx = a.x; tz = a.z; on = true; } } else if (pk === P.floor) { const m = this.items.get(pid); if (m) { tx = m.position.x; tz = m.position.z; on = true; } } else if (pk && pk !== P.drop && this.rows[pid]) { const f = this.rows[pid], ts = tilesOf([FURN[f[0]].id, f[1], f[2], f[3]]); tx = ts.reduce((s, q) => s + q[0] + .5, 0) / ts.length; tz = ts.reduce((s, q) => s + q[1] + .5, 0) / ts.length; on = true; } }
    this.ring.visible = on; if (on) { this.ring.position.set(tx, .04, tz); this.ring.scale.setScalar(1.05 + Math.sin(t * 6) * .07); }
  }
  tick(t: number, dt: number) { this.room.tick(t, dt); for (const p of [...this.pops]) { p.t -= dt; p.v.y -= 11 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.y += dt * 9; if (p.t <= 0) { p.m.removeFromParent(); this.pops.splice(this.pops.indexOf(p), 1); } } }

  /** Enquadra a barbearia inteira; se ficaria pequena demais no celular, segue o jogador. */
  camera(w: number, h: number, dt: number, build = false) {
    const R = this.room, tan = Math.tan(14 * Math.PI / 180), asp = w / h, pt = .95, land = asp > 1.1; const padB = build ? .34 : land ? .02 : .2;
    const wide = R.w + 1.2, tall = (R.h + 2.6) * Math.sin(pt) + .6; let D = Math.max(wide / 2 / (tan * asp), tall / 2 / (tan * (1 - padB))) * 1.07; const px = w / (2 * D * tan * asp), min = land ? 36 : 39; let follow = this.camMode === 'seguir' || (this.camMode === 'auto' && px < min); if (build) follow = false;
    let tx = R.w / 2, tz = R.h / 2 - .55; if (follow) { const D2 = w / ((land ? Math.max(38, Math.min(60, h / 8.6)) : 46) * 2 * tan * asp); D = Math.min(D, D2); const vw = 2 * D * tan * asp, vh = 2 * D * tan * (1 - padB) / Math.sin(pt), a = this.me; if (a) { tx = a.x; tz = a.z - .4; } tx = vw >= wide ? R.w / 2 : Math.max(vw / 2 - .7, Math.min(R.w - vw / 2 + .7, tx)); const lo = vh / 2 - 2.3, hi = R.h - vh / 2 + .5; tz = lo > hi ? R.h / 2 - .55 : Math.max(lo, Math.min(hi, tz)); }
    tz += padB * D * tan / Math.sin(pt); const L = new THREE.Vector3(tx, .3, tz), p = new THREE.Vector3(tx, .3 + Math.sin(pt) * D, tz + Math.cos(pt) * D), k = this.snapCam ? 1 : Math.min(1, dt * 5); this.snapCam = false; this.look.lerp(L, k); this.pos.lerp(p, k); this.cam.fov = 28; this.cam.aspect = asp; this.cam.position.copy(this.pos); this.cam.lookAt(this.look); this.cam.updateProjectionMatrix();
  }
  project(x: number, y: number, z: number, w: number, h: number) { const v = new THREE.Vector3(x, y, z).project(this.cam); return [(v.x * .5 + .5) * w, (-v.y * .5 + .5) * h]; }
  tileAt(nx: number, ny: number): [number, number] | null { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(nx, ny), this.cam); const p = r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -.25), new THREE.Vector3()); return p ? [Math.floor(p.x), Math.floor(p.z)] : null; }
  setGhost(g: { id: string; x: number; z: number; r: number; ok: boolean; hide: number } | null) {
    if (g || this.ghostKey) this.room.pieces.forEach((p, i) => { p.o.visible = !g || i !== g.hide; }); const key = g ? g.id : ''; if (key !== this.ghostKey) { this.ghostKey = key; this.ghost?.o.removeFromParent(); this.ghost = g ? buildFurn(g.id, this.shop) : null; if (this.ghost) this.scene.add(this.ghost.o); }
    this.gmark.visible = !!g; if (!g || !this.ghost) return; const two = FURN[furnIndex(g.id)].w === 2; this.ghost.o.rotation.y = g.r * Math.PI / 2; place(this.ghost.o, g.x, g.z, g.r, two); this.ghost.o.position.y = .1; const v = g.r % 2; this.gmark.scale.set(two && !v ? 2 : 1, two && v ? 2 : 1, 1); this.gmark.position.set(g.x + (two && !v ? 1 : .5), .03, g.z + (two && v ? 1 : .5)); (this.gmark.material as THREE.MeshBasicMaterial).color.set(g.ok ? 0x25d06a : 0xff2a4d);
  }
}
