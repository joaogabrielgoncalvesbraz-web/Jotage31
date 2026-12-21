import * as THREE from 'three';
import { Head, applyStroke, hairline, COLS, LAT } from '../../shared/hair';
import { ClientLook } from '../../shared/clients';
import { Build, matte, mesh, shade } from './geo';
import { HairShell } from './hairMesh';
import { buildCarry, faceTexture } from './people';

/** Cena de corte: cabeça grande, editável, com a ferramenta seguindo o dedo. */
export class CutScene {
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 1, .1, 50); head = new THREE.Group(); private shell: HairShell; private skin: THREE.Mesh | null = null; private face: THREE.MeshLambertMaterial; private faces: THREE.Texture[] = []; private ring: THREE.Mesh; private tools: THREE.Mesh[]; private bits: THREE.InstancedMesh; private bit: { p: THREE.Vector3; v: THREE.Vector3; r: number; t: number }[] = []; private marks: THREE.Mesh[] = [];
  yaw = 0; pitch = .1; tYaw = 0; tPitch = .1; h: Head = { len: [], fin: 0, prep: 0, wet: 0 }; target: number[] = []; guide = true; focus: Set<number> | undefined; dirty = true; tool = 0; private hair = '#222'; private at: THREE.Vector3 | null = null; private atT = 0; private blink = 2; shift = 0;
  constructor() {
    const s = this.scene; s.background = new THREE.Color('#2b3a63'); const d = new THREE.DirectionalLight(0xfff0da, 2.4); d.position.set(2.5, 4, 5); const d2 = new THREE.DirectionalLight(0x7fa7ff, .9); d2.position.set(-4, 1, -2); s.add(new THREE.HemisphereLight(0xffffff, 0x8a6a5a, 1.7), d, d2, this.head);
    // fundo: espelho com luzes e parede
    const b = new Build(); b.box('#35477a', 16, 12, .2, [0, 0, -4.2]).box('#1f1f25', 6.4, 7.2, .2, [0, .6, -3.95], undefined, .1).box('#46608f', 5.7, 6.5, .1, [0, .6, -3.85], undefined, .08).box('#5b78ab', .5, 7.6, .02, [-1.2, .6, -3.79], [0, 0, -.5], .01).box('#5b78ab', .2, 7.6, .02, [-.5, .6, -3.79], [0, 0, -.5], .01); for (const x of [-3, 3]) for (let i = 0; i < 6; i++) b.ball('#fff0c2', .14, [x, -2 + i * 1.05, -3.8]); s.add(mesh(b.geo(), matte, false));
    this.shell = new HairShell(1, '#221814', '#d9a077', 0, 96, 38); this.head.add(this.shell.mesh); this.face = new THREE.MeshLambertMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }); this.head.add(new THREE.Mesh(new THREE.SphereGeometry(1.012, 28, 22, Math.PI / 2 - .98, 1.96, .92, 1.5), this.face));
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 6, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthTest: false })); this.ring.visible = false; this.head.add(this.ring);
    this.tools = [1, 2, 3, 4, 5].map(k => { const m = buildCarry(k); m.scale.setScalar(2.3); m.visible = false; this.head.add(m); return m; });
    this.bits = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, .012, .012), new THREE.MeshLambertMaterial({ color: 0xffffff }), 90); this.bits.frustumCulled = false; s.add(this.bits); for (let i = 0; i < 90; i++) this.bit.push({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), r: 0, t: 0 });
    const mk = new THREE.MeshBasicMaterial({ color: 0x38b6ff }); for (let c = 0; c < COLS; c++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), mk); const th = c * 22.5 * Math.PI / 180, la = (LAT[hairline(c)] - 9) * Math.PI / 180; m.position.set(Math.sin(th) * Math.cos(la), Math.sin(la), Math.cos(th) * Math.cos(la)).multiplyScalar(1.03); this.head.add(m); this.marks.push(m); }
  }
  load(l: ClientLook, h: Head, target: number[]) {
    this.h = h; this.target = target; this.hair = l.hair; this.shell.paint(l.hair, l.skin, l.curly); this.dirty = true; if (this.skin) { this.head.remove(this.skin); this.skin.geometry.dispose(); }
    const b = new Build().ball(l.skin, 1, [0, 0, 0], undefined, undefined, 40).ball(l.skin, .24, [-.98, -.14, 0], [.55, 1, .8]).ball(l.skin, .24, [.98, -.14, 0], [.55, 1, .8]).cyl(shade(l.skin, .85), .42, .5, .9, [0, -1.15, -.08]).cyl('#f5f5f7', .5, .56, .16, [0, -1.35, -.06], undefined, 24).cyl('#2563d4', .62, 1.9, 1.1, [0, -1.95, -.08], undefined, 28).ball('#2563d4', 1.15, [0, -2.2, -.08], [1.75, .75, 1.05], undefined, 24);
    if (l.glasses) for (const s of [-1, 1]) b.tor('#2b2d33', .22, .025, [s * .33, .1, .98], [0, s * .32, 0]);
    this.skin = mesh(b.geo(), matte, false); this.head.add(this.skin); this.faces.forEach(t => t.dispose()); const f = { skin: l.skin, brow: shade(l.hair, .8), eyes: l.brow > .5 ? 'open' as const : 'half' as const, mouth: 'smile' as const, beard: (['none', 'stubble', 'full'] as const)[l.beard], browTilt: -.1 };
    this.faces = [faceTexture(f, false, 512), faceTexture(f, true, 512)]; this.face.map = this.faces[0]; this.face.needsUpdate = true;
    (this.bits.material as THREE.MeshLambertMaterial).color.set(l.hair);
  }
  /** Converte um ponto da tela em ângulo/latitude na cabeça (ou null se passou fora). */
  hit(nx: number, ny: number): [number, number] | null {
    const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(nx, ny), this.cam); this.head.updateMatrixWorld();
    for (const R of [1.2, 1.06]) { const p = r.ray.intersectSphere(new THREE.Sphere(this.head.position.clone(), R), new THREE.Vector3()); if (!p) continue; if (R > 1.1 && r.ray.distanceToPoint(this.head.position) < 1.03) continue; this.head.worldToLocal(p).normalize(); const la = Math.asin(p.y) * 180 / Math.PI; if (la < -45) return null; return [((Math.atan2(p.x, p.z) * 180 / Math.PI) + 360) % 360, la]; }
    return null;
  }
  stroke(tool: number, guard: number, th: number, la: number, radius: number, power: number, protect?: number[]) {
    const before = this.h.len.reduce((a, b) => a + b, 0), n = applyStroke(this.h, tool, guard, th, la, radius, power, protect), cut = before - this.h.len.reduce((a, b) => a + b, 0); if (n) this.dirty = true; this.point(tool, th, la, radius);
    if (cut > 0) { const w = this.head.localToWorld(this.at!.clone()); let k = Math.min(8, 2 + cut); for (const b of this.bit) if (b.t <= 0 && k-- > 0) { b.p.copy(w).add(new THREE.Vector3((Math.random() - .5) * .3, (Math.random() - .5) * .3, .1)); b.v.set((Math.random() - .5) * 1.6, 1 + Math.random(), .5 + Math.random()); b.r = Math.random() * 6; b.t = 1.2; } }
    return { n, cut };
  }
  point(tool: number, th: number, la: number, radius: number) {
    const a = th * Math.PI / 180, l = la * Math.PI / 180; this.at = new THREE.Vector3(Math.sin(a) * Math.cos(l), Math.sin(l), Math.cos(a) * Math.cos(l)); this.atT = .5; this.tool = tool; const n = this.at.clone(); this.at.multiplyScalar(1.12);
    this.ring.position.copy(this.at); this.ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); this.ring.scale.setScalar(Math.sin(radius * Math.PI / 180) * 1.1); this.tools.forEach((m, i) => { m.position.copy(n).multiplyScalar(1.28); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.clone().negate().add(new THREE.Vector3(0, .9, 0)).normalize()); void i; });
  }
  rot(dx: number, dy: number) { this.tYaw += dx; this.tPitch = Math.max(-.35, Math.min(1.15, this.tPitch + dy)); }
  tick(dt: number, w: number, h: number, razor: boolean) {
    const portrait = h > w; this.cam.aspect = w / h; const need = portrait ? 1.62 / (w / h) : 2.05; this.cam.position.set(0, .1, Math.max(need, 1.95) / Math.tan(13 * Math.PI / 180)); this.cam.setViewOffset(w, h, 0, this.shift * h, w, h); this.cam.updateProjectionMatrix();
    const k = Math.min(1, dt * 11); this.yaw += (this.tYaw - this.yaw) * k; this.pitch += (this.tPitch - this.pitch) * k; this.head.rotation.set(this.pitch, this.yaw, 0, 'XYZ');
    if (this.dirty) { this.dirty = false; this.shell.update(this.h, this.guide || this.focus ? this.target : undefined, this.focus); }
    this.atT -= dt; this.ring.visible = this.atT > 0; this.tools.forEach((m, i) => { m.visible = this.atT > 0 && i === this.tool; if (m.visible && i !== 3) m.position.y += Math.sin(performance.now() * .05) * .004; });
    this.marks.forEach((m, c) => { m.visible = razor && !(this.h.fin & (1 << c)); });
    this.blink -= dt; if (this.blink < 0) { this.blink = 3; this.face.map = this.faces[1]; } else if (this.blink < 2.88 && this.face.map !== this.faces[0]) this.face.map = this.faces[0];
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), e = new THREE.Euler(); this.bit.forEach((b, i) => { if (b.t > 0) { b.t -= dt; b.v.y -= 9 * dt; b.p.addScaledVector(b.v, dt); b.r += dt * 6; if (b.t <= 0) b.p.y = -99; } this.bits.setMatrixAt(i, M.compose(b.p, q.setFromEuler(e.set(b.r, b.r * .7, b.r * .3)), one)); }); this.bits.instanceMatrix.needsUpdate = true;
  }
}
