import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type V3 = [number, number, number];
const cache = new Map<string, THREE.BufferGeometry>();
const get = (k: string, f: () => THREE.BufferGeometry) => { let g = cache.get(k); if (!g) { g = f(); if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); cache.set(k, g); } return g; };
const tmp = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();

/** Montador de modelos: junta várias formas coloridas em uma única malha (1 draw call por peça). */
export class Build {
  parts: THREE.BufferGeometry[] = [];
  add(src: THREE.BufferGeometry, color: string, p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) {
    const g = src.clone(); g.applyMatrix4(tmp.compose(new THREE.Vector3(...p), q.setFromEuler(e.set(...r)), new THREE.Vector3(...s)));
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.parts.push(g); return this;
  }
  box(color: string, w: number, h: number, d: number, p: V3, r?: V3, rad = .04) { const k = Math.min(rad, w / 2.01, h / 2.01, d / 2.01); return this.add(get(`b${w},${h},${d},${k}`, () => new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) < .5 ? 1 : 2, k)), color, p, r); }
  ball(color: string, r: number, p: V3, s?: V3, rot?: V3, det = 12) { return this.add(get('s' + det, () => new THREE.SphereGeometry(1, det, Math.max(6, Math.round(det * .7)))), color, p, rot, s ? [r * s[0], r * s[1], r * s[2]] : [r, r, r]); }
  cyl(color: string, r1: number, r2: number, h: number, p: V3, r?: V3, seg = 14) { return this.add(get(`c${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)), color, p, r); }
  cap(color: string, r: number, h: number, p: V3, rot?: V3) { return this.add(get(`p${r},${h}`, () => new THREE.CapsuleGeometry(r, h, 4, 10)), color, p, rot); }
  tor(color: string, r: number, t: number, p: V3, rot?: V3, arc = Math.PI * 2, s?: V3) { return this.add(get(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 6, 20, arc)), color, p, rot, s); }
  geo() { const g = mergeGeometries(this.parts)!; this.parts = []; return g; }
}

export const gradient = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 240, 240, 240, 255, 255, 255, 255, 255]), 4, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradient });
export const matte = new THREE.MeshLambertMaterial({ vertexColors: true });
export const shiny = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x555555 });
/** Contorno preto de desenho animado. */
export const inkMat = (w: number) => { const m = new THREE.MeshBasicMaterial({ color: 0x14100f, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${w.toFixed(4)};`); }; m.customProgramCacheKey = () => 'ink' + w; return m; };
export const ink = inkMat(.014);

export function mesh(g: THREE.BufferGeometry, m: THREE.Material, shadow = true) { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = shadow; return o; }
export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export const shade = (c: string, k: number) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
