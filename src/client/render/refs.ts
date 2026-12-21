import * as THREE from 'three';
import { CUTS, targetFor } from '../../shared/hair';
import { HairShell } from './hairMesh';
import { faceTexture } from './people';
import { Build, matte, shade } from './geo';

/** Fotos de referência: renderiza o corte pedido de frente, de lado e de costas. */
export class Refs {
  private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(24, 1, .1, 20); private rt = new THREE.WebGLRenderTarget(168, 168, { samples: 4, colorSpace: THREE.SRGBColorSpace }); private g = new THREE.Group(); private shell: HairShell; private cache = new Map<string, string>(); private skin: THREE.Mesh | null = null; private face: THREE.MeshLambertMaterial;
  constructor(private r: THREE.WebGLRenderer) {
    this.scene.background = new THREE.Color('#f0e4cf'); const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(2, 3, 4); this.scene.add(new THREE.HemisphereLight(0xffffff, 0x997766, 1.8), d, this.g);
    this.shell = new HairShell(1, '#221814', '#d9a077', 0, 64, 26); this.g.add(this.shell.mesh); this.face = new THREE.MeshLambertMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
    this.g.add(new THREE.Mesh(new THREE.SphereGeometry(1.012, 20, 16, Math.PI / 2 - .98, 1.96, .92, 1.5), this.face)); this.cam.position.set(0, .35, 6.1); this.cam.lookAt(0, -.02, 0);
  }
  get(cut: number, seed: number, hair = '#221814', skin = '#d9a077', curly = 0) {
    const key = [cut, CUTS[cut].id === 'custom' ? seed : 0, hair, skin, curly].join(); let u = this.cache.get(key); if (u) return u;
    if (this.skin) { this.g.remove(this.skin); this.skin.geometry.dispose(); }
    this.skin = new THREE.Mesh(new Build().ball(skin, 1, [0, 0, 0], undefined, undefined, 28).ball(skin, .23, [-.98, -.14, 0], [.6, 1, .8]).ball(skin, .23, [.98, -.14, 0], [.6, 1, .8]).cyl(shade(skin, .85), .42, .5, .8, [0, -1.15, -.05]).cyl('#2563d4', .75, 1.5, .7, [0, -1.75, -.05]).geo(), matte); this.g.add(this.skin);
    this.face.map?.dispose(); this.face.map = faceTexture({ skin, brow: shade(hair, .8), eyes: 'open', mouth: 'smile', beard: 'none', browTilt: -.2 }, false, 128); this.face.needsUpdate = true;
    this.shell.paint(hair, skin, curly); this.shell.update({ len: targetFor(cut, seed), fin: 0, prep: 100, wet: 0 });
    const S = 168, cv = document.createElement('canvas'); cv.width = S * 3; cv.height = S; const c = cv.getContext('2d')!, buf = new Uint8Array(S * S * 4), im = c.createImageData(S, S), old = this.r.getRenderTarget();
    [-.32, -Math.PI / 2, Math.PI].forEach((a, i) => { this.g.rotation.y = a; this.r.setRenderTarget(this.rt); this.r.render(this.scene, this.cam); this.r.readRenderTargetPixels(this.rt, 0, 0, S, S, buf); for (let y = 0; y < S; y++) im.data.set(buf.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); c.putImageData(im, i * S, 0); });
    this.r.setRenderTarget(old); u = cv.toDataURL('image/jpeg', .85); this.cache.set(key, u); if (this.cache.size > 80) this.cache.delete(this.cache.keys().next().value!); return u;
  }
}
