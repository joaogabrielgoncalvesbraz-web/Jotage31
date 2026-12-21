import * as THREE from 'three';
import { ACCS } from '../../shared/data';
import { ClientLook } from '../../shared/clients';
import { Head } from '../../shared/hair';
import { Build, canvasTex, ink, mesh, shade, toon } from './geo';
import { HairShell } from './hairMesh';

export const HR = .36; // raio da cabeça
export interface FaceSpec { skin: string; brow: string; eyes: 'open' | 'smile' | 'half'; mouth: 'grin' | 'smirk' | 'flat' | 'smile'; beard: 'none' | 'stubble' | 'goatee' | 'full' | 'mustache'; browTilt: number; lash?: boolean }

/** Rosto desenhado em 2D e aplicado sobre a cabeça 3D. */
export function faceTexture(f: FaceSpec, blink = false, S = 256) {
  return canvasTex(S, S, g => {
    const k = S / 256; g.scale(k, k); g.lineCap = 'round'; g.lineJoin = 'round';
    const bl = (x: number, y: number, r: number) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(235,90,60,.34)'); q.addColorStop(1, 'rgba(235,90,60,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    bl(48, 150, 32); bl(208, 150, 32);
    const dark = shade(f.brow, .9);
    if (f.beard === 'stubble' || f.beard === 'full') { g.fillStyle = dark; g.globalAlpha = f.beard === 'full' ? .92 : .2; g.beginPath(); g.moveTo(22, 140); g.quadraticCurveTo(30, 256, 128, 256); g.quadraticCurveTo(226, 256, 234, 140); g.quadraticCurveTo(214, 178, 178, 172); g.quadraticCurveTo(128, 152, 78, 172); g.quadraticCurveTo(42, 178, 22, 140); g.fill(); g.globalAlpha = 1; }
    if (f.beard === 'goatee') { g.fillStyle = dark; g.beginPath(); g.moveTo(84, 176); g.quadraticCurveTo(128, 154, 172, 176); g.quadraticCurveTo(180, 214, 158, 238); g.quadraticCurveTo(128, 254, 98, 238); g.quadraticCurveTo(76, 214, 84, 176); g.moveTo(98, 186); g.quadraticCurveTo(96, 214, 112, 214); g.lineTo(144, 214); g.quadraticCurveTo(160, 214, 158, 186); g.quadraticCurveTo(128, 172, 98, 186); g.fill('evenodd'); }
    if (f.beard === 'mustache' || f.beard === 'stubble') { g.strokeStyle = dark; g.lineWidth = f.beard === 'mustache' ? 13 : 8; g.beginPath(); g.moveTo(82, 178); g.quadraticCurveTo(104, 160, 126, 169); g.moveTo(174, 178); g.quadraticCurveTo(152, 160, 130, 169); g.stroke(); }
    // nariz
    g.strokeStyle = shade(f.skin, .68); g.lineWidth = 5; g.beginPath(); g.moveTo(115, 146); g.quadraticCurveTo(128, 157, 141, 146); g.stroke();
    // olhos
    for (const s of [-1, 1]) {
      const x = 128 + s * 45, y = 108;
      if (blink || f.eyes === 'smile') { g.strokeStyle = '#1a1210'; g.lineWidth = 8; g.beginPath(); if (blink) { g.moveTo(x - 19, y + 2); g.quadraticCurveTo(x, y + 10, x + 19, y + 2); } else { g.moveTo(x - 20, y + 8); g.quadraticCurveTo(x, y - 14, x + 20, y + 8); } g.stroke(); }
      else {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, 20, f.eyes === 'half' ? 15 : 20, 0, 0, 7); g.fill(); g.fillStyle = '#20120c'; g.beginPath(); g.ellipse(x - s * 2, y + 1, 13, f.eyes === 'half' ? 13 : 16, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, y - 6, 4.5, 0, 7); g.fill(); g.strokeStyle = '#1a1210'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, 21, f.eyes === 'half' ? 15 : 20, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      }
      if (f.lash) { g.strokeStyle = '#1a1210'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + s * 18, y + 4); g.lineTo(x + s * 28, y - 3); g.stroke(); }
      g.strokeStyle = f.brow; g.lineWidth = 11; g.beginPath(); g.moveTo(x - s * 22, 74 + f.browTilt * 9); g.quadraticCurveTo(x, 64 + f.browTilt * 2, x + s * 24, 74 - f.browTilt * 5); g.stroke();
    }
    // boca
    if (f.mouth === 'grin') { g.fillStyle = '#7c1f1d'; g.beginPath(); g.moveTo(90, 180); g.quadraticCurveTo(128, 192, 166, 180); g.quadraticCurveTo(162, 222, 128, 222); g.quadraticCurveTo(94, 222, 90, 180); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(94, 183); g.quadraticCurveTo(128, 194, 162, 183); g.quadraticCurveTo(160, 200, 128, 202); g.quadraticCurveTo(96, 200, 94, 183); g.fill(); }
    else { g.strokeStyle = f.beard === 'full' ? '#e08a74' : '#6d2a20'; g.lineWidth = 7; g.beginPath(); if (f.mouth === 'smirk') { g.moveTo(104, 192); g.quadraticCurveTo(136, 202, 156, 186); } else if (f.mouth === 'flat') { g.moveTo(110, 198); g.quadraticCurveTo(128, 189, 146, 198); } else { g.moveTo(100, 186); g.quadraticCurveTo(128, 208, 156, 186); } g.stroke(); }
  });
}
const faceGeo = new THREE.SphereGeometry(HR * 1.012, 20, 16, Math.PI / 2 - .98, 1.96, .92, 1.5);

export interface Rig { root: THREE.Group; body: THREE.Group; head: THREE.Group; armL: THREE.Object3D; armR: THREE.Object3D; legL: THREE.Object3D; legR: THREE.Object3D; hand: THREE.Object3D; hair?: HairShell; faceMat: THREE.MeshLambertMaterial; faces: [THREE.Texture, THREE.Texture]; phase: number; blinkT: number; acc?: THREE.Object3D; accId: number; seated: number; phaseBlink?: number }

interface Outfit { skin: string; top: string; sleeve: string; pants: string; short: boolean; shoes: string; sole: string; stripe?: string; scale?: number }
function skeleton(o: Outfit, face: FaceSpec, torso: Build, headB: Build, outline = true): Rig {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); root.add(body);
  const part = (b: Build, parent: THREE.Object3D, x: number, y: number, z: number) => { const g = b.geo(), n = new THREE.Group(), m = mesh(g, toon); n.position.set(x, y, z); n.add(m); if (outline) { const k = new THREE.Mesh(g, ink); n.add(k); } parent.add(n); return n; };
  const leg = (s: number) => {
    const b = new Build(); if (o.short) { b.cap(o.skin, .062, .12, [0, -.16, 0]).cyl(o.pants, .1, .115, .17, [0, -.05, 0]).cyl('#f3f3f3', .07, .07, .05, [0, -.225, 0]); } else b.cyl(o.pants, .1, .1, .2, [0, -.08, 0]).cyl(shade(o.pants, .8), .112, .108, .06, [0, -.2, 0]);
    b.box(o.shoes, .15, .1, .25, [0, -.265, .045], undefined, .045).box(o.sole, .165, .045, .27, [0, -.31, .045], undefined, .02).ball(o.sole, .062, [0, -.275, .15], [1.1, .8, .7]); if (o.stripe) b.box(o.stripe, .156, .03, .05, [0, -.25, .05], [0, 0, 0], .01);
    return part(b, body, s * .105, .33, 0);
  };
  const arm = (s: number) => { const b = new Build(); b.cap(o.sleeve, .072, .09, [0, -.06, 0]).cap(o.skin, .055, .1, [0, -.18, .01]).ball(o.skin, .073, [0, -.285, .015]); return part(b, body, s * .225, .7, 0); };
  const legL = leg(-1), legR = leg(1); part(torso, body, 0, 0, 0); const armL = arm(-1), armR = arm(1); body.add(head); head.position.y = 1.08; 
  headB.ball(o.skin, HR, [0, 0, 0], [1, 1, 1], undefined, 24).ball(o.skin, .085, [-HR * .98, -.05, 0], [.6, 1, .8]).ball(o.skin, .085, [HR * .98, -.05, 0], [.6, 1, .8]);
  part(headB, head, 0, 0, 0);
  const faces: [THREE.Texture, THREE.Texture] = [faceTexture(face), faceTexture(face, true)], faceMat = new THREE.MeshLambertMaterial({ map: faces[0], transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const fm = new THREE.Mesh(faceGeo, faceMat); head.add(fm);
  const hand = new THREE.Group(); hand.position.set(0, -.3, .06); armR.add(hand); if (o.scale) root.scale.setScalar(o.scale);
  return { root, body, head, armL, armR, legL, legR, hand, faceMat, faces, phase: Math.random() * 6, blinkT: 2, accId: 0, seated: 0 };
}

const R3 = Math.PI;
function shirt(top: string, trim: string, polo = false) { const b = new Build(); b.cyl(top, .17, .235, .38, [0, .56, 0], undefined, 18).ball(top, .19, [0, .72, 0], [1.12, .55, .9]).cyl(shade(top, .85), .238, .236, .035, [0, .375, 0], undefined, 18); if (polo) b.box(trim, .1, .05, .035, [-.06, .795, .14], [-.4, .3, .5], .012).box(trim, .1, .05, .035, [.06, .795, .14], [-.4, -.3, -.5], .012).box(shade(top, 1.5), .035, .13, .01, [0, .7, .178], [-.12, 0, 0], .004); return b; }
function glasses(b: Build, color: string, lens: string | null, w = .15, h = .1, tilt = 0) {
  for (const s of [-1, 1]) { const x = s * .117, z = HR * .985, r: [number, number, number] = [0, s * .26, tilt]; b.box(color, w, .02, .022, [x, .035 + h / 2, z], r, .008).box(color, w, .02, .022, [x, .035 - h / 2, z], r, .008).box(color, .02, h, .022, [x - Math.cos(.26) * w / 2, .035, z + s * .26 * w / 2], r, .008).box(color, .02, h, .022, [x + Math.cos(.26) * w / 2, .035, z - s * .26 * w / 2], r, .008); b.box(color, .018, .022, .17, [s * .262, .05, .262], [0, s * -.75, 0], .006).box(color, .018, .022, .24, [s * .352, .045, .1], [0, s * -.12, 0], .006); }
  b.box(color, .05, .018, .02, [0, .05, HR * 1.03], undefined, .006); void lens;
}
/** Lentes translúcidas. */
function lenses(rig: Rig, color: string, op = .32) { const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false }); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.145, .1), m); l.position.set(s * .117, .035, HR * .995); l.rotation.y = s * .26; rig.head.add(l); } }
const curls = (b: Build, color: string, n: number, f: (i: number) => { p: [number, number, number]; r: number } | null) => { for (let i = 0; i < n; i++) { const o = f(i); if (o) b.ball(i % 3 ? color : shade(color, 1.45), o.r, o.p, undefined, undefined, 8); } };
const GOLD = '#d9a441';

function shield(b: Build, x: number, y: number, z: number, c: string, k = 1) { b.box(c, .05 * k, .045 * k, .012, [x, y, z], [-.12, 0, 0], .008).add(coneG, c, [x, y - .034 * k, z], [Math.PI, Math.PI / 4, 0], [.036 * k, .03 * k, .01]); }
const coneG = (() => { const g = new THREE.ConeGeometry(1, 1, 4).toNonIndexed(); g.deleteAttribute('uv'); return g; })();

/** Os cinco personagens, na ordem da imagem de referência. */
export function buildHero(i: number): Rig {
  const skin = ['#e8ab80', '#dba077', '#dea37a', '#d69a70', '#dba077'][i], H = '#1d1411', h = new Build(); let t: Build, rig: Rig;
  if (i === 0) { // Nathanael: polo preta, jeans dobrado, tênis branco, cabelo ondulado para trás, bigode, óculos claros
    t = shirt('#1f1f23', '#2c2c32', true); t.box('#2a2a30', .07, .07, .012, [.09, .68, .185], [-.1, .2, 0], .01);
    h.ball(shade(H, 1.7), HR * 1.015, [0, .035, -.06], [1.0, .93, .95], undefined, 24);
    h.ball(H, HR * .97, [0, .115, -.05], [1.01, .88, .97], undefined, 20);
    // mechas penteadas para trás e para o lado
    for (let k = 0; k < 26; k++) { const a = -1.2 + (k % 9) * .3, r = (k / 9) | 0, w = Math.sin(k * 2.1) * .03; h.ball(k % 3 ? H : '#2f2019', .13, [Math.sin(a) * (.3 - r * .07) + .015, .225 + r * .075 + w * .4 + Math.sin(a + .5) * .02, .19 - r * .17 + Math.cos(a) * .06], [.62, .6, 1.25], [-.55 + r * .3, a * .8 + .25, a * -.5], 12); }
    h.ball(H, .07, [.2, .2, .27], [.8, .7, 1], [0, 0, -.6]).ball(H, .06, [.29, .14, .19], [.7, 1.1, .9]);
    glasses(h, '#aeb4bd', null);
    rig = skeleton({ skin, top: '#1f1f23', sleeve: '#1f1f23', pants: '#2a3147', short: false, shoes: '#f4f3f0', sole: '#ffffff', stripe: '#9a9aa2' }, { skin, brow: H, eyes: 'smile', mouth: 'grin', beard: 'stubble', browTilt: -.3 }, t, h); lenses(rig, '#c08a8c', .3);
  } else if (i === 1) { // Gabriel: cabelo curto com degradê, cavanhaque, avental da barbearia
    t = shirt('#232328', '#33333a', true); const ap = '#2d2d33'; t.cyl(ap, .215, .285, .44, [0, .43, .012], undefined, 18).box(ap, .24, .2, .03, [0, .66, .175], [-.12, 0, 0], .02).box('#54545c', .03, .22, .02, [-.095, .74, .165], [-.3, 0, .12], .008).box('#54545c', .03, .22, .02, [.095, .74, .165], [-.3, 0, -.12], .008).box(GOLD, .035, .025, .02, [.1, .7, .19], undefined, .006);
    t.box(GOLD, .15, .016, .012, [0, .45, .272], [-.13, 0, .8], .005).box(GOLD, .15, .016, .012, [0, .45, .274], [-.13, 0, -.8], .005).box('#f2ead8', .09, .02, .01, [-.075, .45, .268], [-.13, -.25, 0], .004).box('#f2ead8', .09, .02, .01, [.075, .45, .268], [-.13, .25, 0], .004).tor(GOLD, .016, .005, [-.055, .395, .284]).tor(GOLD, .016, .005, [.055, .395, .284]);
    h.ball(shade(skin, .5), HR * 1.008, [0, .02, -.06], [1.005, .96, .97], undefined, 24).ball(H, HR * .97, [0, .115, -.035], [1.0, .87, .97], undefined, 18);
    for (let k = 0; k < 12; k++) { const a = -1.15 + (k % 6) * .46, r = (k / 6) | 0; h.ball(k % 2 ? H : '#291a14', .085, [Math.sin(a) * .28, .265 + r * .055, .17 - r * .11 + Math.cos(a) * .06], [1.05, .75, 1.2], [0, a, 0], 12); }
    rig = skeleton({ skin, top: '#232328', sleeve: '#232328', pants: '#23262f', short: false, shoes: '#f0efec', sole: '#ffffff', stripe: '#1c1c20' }, { skin, brow: H, eyes: 'open', mouth: 'smirk', beard: 'goatee', browTilt: -.2 }, t, h);
  } else if (i === 2) { // Renata: cabelão cacheado, óculos claros, jaqueta preta, cinto
    t = shirt('#26262b', '#26262b'); for (const s of [-1, 1]) t.box('#17171b', .13, .33, .06, [s * .115, .6, .155], [-.1, s * .35, s * -.04], .025).box('#c9c9cf', .012, .3, .012, [s * .058, .6, .2], [-.12, 0, s * -.06], .004).box('#101014', .13, .05, .05, [s * .09, .79, .12], [-.4, s * .3, s * .5], .015);
    t.cyl('#5b4334', .243, .243, .045, [0, .39, 0], undefined, 18).box(GOLD, .07, .05, .02, [0, .39, .24], undefined, .01);
    const HB = '#2a1a14'; h.ball(HB, HR * 1.06, [0, .06, -.07], [1.04, .98, .95], undefined, 18);
    curls(h, HB, 84, k => { const a = (k * 2.399) % (R3 * 2), y = .32 - (k / 84) * .86, front = Math.cos(a) > .3; if (front && y < .23) { if (y < -.1 || Math.cos(a) > .62) return null; } const rr = y > .15 ? .3 : .38 + Math.min(.1, (.15 - y) * .2); return { p: [Math.sin(a) * rr * (y > .25 ? .8 : 1), y, Math.cos(a) * rr * (y > .25 ? .75 : .85) - .05], r: .095 + (k % 5) * .008 }; });
    glasses(h, '#ece6df', null, .16, .115);
    rig = skeleton({ skin, top: '#17171b', sleeve: '#17171b', pants: '#2b2d38', short: false, shoes: '#f4f3f0', sole: '#ffffff', stripe: '#d9cdb8' }, { skin, brow: H, eyes: 'smile', mouth: 'grin', beard: 'none', browTilt: -.4, lash: true }, t, h); lenses(rig, '#d9a59a', .22);
  } else { // João Gabriel e Henrique: cachos no topo, óculos escuros, camisa de futebol
    const jo = i === 3, top = jo ? '#8e1526' : '#f3e6c4', trim = jo ? GOLD : '#b98a2e'; t = shirt(top, trim);
    t.tor(trim, .1, .018, [0, .8, .02], [R3 / 2, 0, 0]).cyl(trim, .2385, .2385, .016, [0, .385, 0], undefined, 18);
    if (jo) { shield(t, -.085, .67, .19, '#e8b7c6', .9); shield(t, 0, .67, .205, GOLD, .9); shield(t, .085, .67, .19, GOLD, .9); for (const s of [-1, 1]) t.box(trim, .014, .3, .012, [s * .2, .55, .075], [0, 0, s * -.16], .004); t.box('#a61d31', .11, .08, .012, [0, .5, .219], [-.14, 0, R3 / 4], .01); }
    else { shield(t, .085, .68, .187, GOLD, 1.15); t.box('#c23b32', .15, .014, .02, [-.13, .775, .07], [0, .5, .35], .004).box('#c23b32', .15, .014, .02, [.13, .775, .07], [0, -.5, -.35], .004).box(trim, .02, .07, .01, [-.045, .56, .213], [-.12, 0, 0], .004).box(trim, .02, .07, .01, [0, .56, .216], [-.12, 0, .55], .004).box(trim, .02, .07, .01, [.05, .56, .213], [-.12, 0, 0], .004); }
    h.ball(shade(skin, .48), HR * 1.008, [0, .015, -.06], [1.004, .95, .96], undefined, 24).ball(H, HR * .96, [0, .12, -.03], [1, .86, .97], undefined, 18);
    curls(h, H, 58, k => { const y = 1 - (k / 58) * .92, a = k * 2.399, r = Math.sqrt(Math.max(0, 1 - y * y)); const x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .5 && y < .35) return null; return { p: [x * .345, .12 + y * .265, z * .345 - .01], r: .07 + (k % 4) * .009 }; });
    curls(h, H, 9, k => ({ p: [-.24 + k * .06, .225 + Math.sin(k * 1.9) * .018, .27 - Math.abs(k - 4) * .018], r: .062 }));
    glasses(h, jo ? '#2b2d33' : '#4a4f58', null, .155, .1);
    rig = skeleton({ skin, top, sleeve: top, pants: jo ? '#25252a' : '#d5b98a', short: true, shoes: '#1c1c20', sole: '#ffffff', stripe: '#f4f4f4', scale: jo ? .97 : .88 }, { skin, brow: H, eyes: jo ? 'half' : 'open', mouth: jo ? 'flat' : 'smirk', beard: 'none', browTilt: jo ? .9 : .5 }, t, h); lenses(rig, '#3b3a55', .38);
  }
  return rig;
}

export function setAcc(rig: Rig, id: number) {
  if (rig.accId === id) return; rig.accId = id; if (rig.acc) { rig.acc.removeFromParent(); (rig.acc as THREE.Mesh).geometry.dispose(); rig.acc = undefined; }
  const b = new Build(); let on: THREE.Object3D = rig.head;
  switch (ACCS[id]?.id) {
    case 'cap': case 'capb': { const c = ACCS[id].id === 'cap' ? '#d8232f' : '#2563d4'; b.ball(c, .4, [0, .17, -.03], [1, .72, 1], undefined, 18).box(c, .4, .035, .28, [0, .2, .42], [.12, 0, 0], .017).ball('#fff', .035, [0, .46, -.03]).box('#fff', .12, .09, .02, [0, .29, .335], [-.45, 0, 0], .02); break; }
    case 'apron': b.cyl('#a3222b', .22, .29, .42, [0, .44, .012], undefined, 18).box('#a3222b', .25, .22, .03, [0, .67, .18], [-.12, 0, 0], .02).box('#f4e6c8', .15, .08, .02, [0, .46, .28], [-.13, 0, 0], .02); on = rig.body; break;
    case 'bow': b.ball('#d8232f', .06, [-.06, .8, .19], [1.1, .75, .5]).ball('#d8232f', .06, [.06, .8, .19], [1.1, .75, .5]).ball('#8f1620', .03, [0, .8, .21]); on = rig.body; break;
    case 'phones': b.tor('#2563d4', .4, .028, [0, .06, 0], undefined, Math.PI).cyl('#20242e', .1, .1, .09, [-.4, .02, 0], [0, 0, Math.PI / 2]).cyl('#20242e', .1, .1, .09, [.4, .02, 0], [0, 0, Math.PI / 2]); break;
    case 'chef': b.cyl('#18181c', .25, .23, .36, [0, .56, -.03], undefined, 20).cyl('#18181c', .4, .4, .035, [0, .39, -.03], undefined, 20).cyl('#d8232f', .238, .234, .06, [0, .44, -.03], undefined, 20); break;
    case 'cape': b.box('#d8232f', .4, .62, .03, [0, .5, -.23], [.14, 0, 0], .015).box('#d8232f', .36, .05, .3, [0, .8, -.08], undefined, .02).ball(GOLD, .035, [0, .79, .17]); on = rig.body; break;
    case 'crown': b.cyl(GOLD, .24, .21, .12, [0, .43, -.02], undefined, 16); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; b.ball(k % 2 ? '#d8232f' : '#2563d4', .035, [Math.sin(a) * .235, .54, Math.cos(a) * .235 - .02]).cyl(GOLD, .01, .05, .1, [Math.sin(a) * .235, .5, Math.cos(a) * .235 - .02], undefined, 5); } break;
    default: return;
  }
  rig.acc = mesh(b.geo(), toon); on.add(rig.acc);
}

const SP_TOP = ['', '#f6f6f6', '#1f8f4d', '#ff5fa2', '#7a2fd0', '#2a3350', '#e9edf2'];
export function buildClient(l: ClientLook, seed: number): Rig {
  const top = l.special ? SP_TOP[l.special] : l.shirt, t = shirt(top, shade(top, .8), (seed & 3) === 0), h = new Build();
  if (l.special === 1) t.box('#fff', .1, .22, .02, [0, .68, .18], [-.12, 0, 0], .01).ball('#18181c', .035, [-.03, .79, .19]).ball('#18181c', .035, [.03, .79, .19]);
  if (l.special === 2) t.box('#fff', .06, .13, .015, [0, .58, .215], [-.12, 0, 0], .01); if (l.special === 4) t.tor(GOLD, .1, .014, [0, .76, .09], [1.1, 0, 0]); if (l.special === 5) t.box('#c23b32', .05, .24, .02, [0, .66, .19], [-.12, 0, 0], .01);
  if (l.special === 6) t.box('#c9ced6', .3, .34, .14, [0, .6, -.22], undefined, .05).box('#2563d4', .1, .06, .02, [0, .62, .21], [-.12, 0, 0], .01);
  if (l.glasses || l.special === 3) glasses(h, l.special === 3 ? '#ff5fa2' : '#2b2d33', null);
  const r = skeleton({ skin: l.skin, top, sleeve: top, pants: l.special === 1 ? '#18181c' : l.pants, short: l.special === 2, shoes: l.shoes, sole: '#ffffff' }, { skin: l.skin, brow: shade(l.hair, .8), eyes: l.brow > .5 ? 'open' : 'half', mouth: ['smile', 'flat', 'flat', 'smile', 'grin'][l.person] as any, beard: (['none', 'stubble', 'full'] as const)[l.beard], browTilt: [-.3, .7, .5, -.4, -.2][l.person] }, t, h, false);
  r.hair = new HairShell(HR, l.hair, l.skin, l.curly, 32, 13); r.head.add(r.hair.mesh); return r;
}
export function setHair(r: Rig, h: Head) { r.hair?.update(h); }

/** Objetos que as pessoas carregam. */
export function buildCarry(k: number): THREE.Mesh {
  const b = new Build();
  if (k === 1) b.box('#20242e', .09, .24, .08, [0, .08, 0], undefined, .03).box('#c23b32', .095, .05, .085, [0, .1, 0], undefined, .02).box('#d5dae2', .11, .05, .05, [0, .22, .01], undefined, .01);
  else if (k === 2) b.box('#d5dae2', .025, .22, .012, [0, .14, 0], [0, 0, .22], .005).box('#d5dae2', .025, .22, .012, [0, .14, 0], [0, 0, -.22], .005).tor('#c23b32', .04, .013, [-.05, 0, 0]).tor('#c23b32', .04, .013, [.05, 0, 0]);
  else if (k === 3) { b.box('#e9b23c', .26, .035, .02, [0, .1, 0], undefined, .008); for (let i = 0; i < 9; i++) b.box('#e9b23c', .012, .07, .014, [-.115 + i * .029, .06, 0], undefined, .003); }
  else if (k === 4) b.box('#6b3b1f', .04, .16, .025, [0, .02, 0], [0, 0, .5], .01).box('#e4e9ef', .05, .17, .01, [.03, .16, 0], [0, 0, -.35], .004);
  else if (k === 5) b.cyl('#c23b32', .065, .075, .22, [0, .14, .05], [Math.PI / 2, 0, 0]).box('#20242e', .05, .16, .06, [0, .03, -.01], undefined, .02).cyl('#20242e', .055, .06, .05, [0, .14, .18], [Math.PI / 2, 0, 0]);
  else if (k === 6) b.box('#f3f3f5', .26, .07, .2, [0, .08, .02], undefined, .03).box('#2563d4', .265, .02, .205, [0, .08, .02], undefined, .01);
  else if (k === 7) b.cyl('#b07a43', .018, .018, .8, [0, .2, 0]).box('#c23b32', .24, .06, .08, [0, -.2, 0], undefined, .02).box('#e9c46a', .26, .13, .07, [0, -.27, 0], undefined, .02);
  else if (k === 8) b.cyl('#17171c', .075, .075, .11, [0, .08, 0]).cyl(GOLD, .078, .078, .03, [0, .145, 0]);
  else if (k === 9) b.cyl('#fafafa', .06, .045, .12, [0, .08, 0]).cyl('#4a2d1a', .052, .052, .01, [0, .137, 0]).tor('#fafafa', .035, .01, [.07, .08, 0]);
  return mesh(b.geo(), toon);
}

/** estado: 0 parado, 1 andando, 2 correndo, 3 trabalhando */
export function animate(r: Rig, dt: number, st: number, carry: boolean, seated: boolean) {
  const sp = st === 2 ? 15 : 10.5, mv = st === 1 || st === 2; r.phase += dt * (mv ? sp : 2.2); const s = Math.sin(r.phase), k = 1 - Math.pow(.0005, dt);
  const L = (o: THREE.Object3D, x: number, z = 0) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += (z - o.rotation.z) * k; };
  r.seated += ((seated ? 1 : 0) - r.seated) * k; const amp = st === 2 ? .95 : .65;
  if (seated) { L(r.legL, -1.45); L(r.legR, -1.45); L(r.armL, -.55, .1); L(r.armR, -.55, -.1); } else if (mv) { L(r.legL, s * amp); L(r.legR, -s * amp); L(r.armL, -s * amp, -.15); L(r.armR, carry ? -1.25 : s * amp, .15); }
  else if (st === 3) { L(r.legL, 0); L(r.legR, 0); r.armR.rotation.x = -1.5 + Math.sin(r.phase * 7) * .35; L(r.armL, -1.2, .2); } else { L(r.legL, 0); L(r.legR, 0); L(r.armL, 0, -.13 - s * .03); L(r.armR, carry ? -1.25 : 0, .13 + s * .03); }
  r.body.position.y = r.seated * .12 + (mv ? Math.abs(s) * .05 : 0); r.body.rotation.x += ((st === 2 ? .16 : mv ? .06 : 0) - r.body.rotation.x) * k; r.head.rotation.z = mv ? s * .035 : s * .02; r.body.scale.y = 1 + (mv ? 0 : s * .008);
  r.blinkT -= dt; if (r.blinkT < 0) { r.blinkT = 2 + Math.random() * 3; r.faceMat.map = r.faces[1]; } else if (r.faceMat.map === r.faces[1] && r.blinkT < 9 && r.blinkT > 0) { r.phaseBlink = (r.phaseBlink || 0) + dt; if (r.phaseBlink > .12) { r.phaseBlink = 0; r.faceMat.map = r.faces[0]; } }
}
/** Poses da arte original: joinha, braços cruzados e paz. */
export function heroPose(r: Rig, i: number, t: number) {
  const b = Math.sin(t * 2 + i) * .04;
  if (i === 1 || i === 3) { r.armL.rotation.set(-1.2 + b, 0, .62); r.armR.rotation.set(-1.42 + b, 0, -.62); }
  else if (i === 4) { r.armL.rotation.set(-.25, 0, -.5); r.armR.rotation.set(-1.9 + b * 2, 0, .75); }
  else { r.armL.rotation.set(-1.9 + b * 2, 0, -.75); r.armR.rotation.set(-.25, 0, .5); }
  r.head.rotation.z = [.07, -.03, -.08, 0, .06][i] + b * .4;
}
export function disposeRig(r: Rig) { r.root.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry !== faceGeo) m.geometry.dispose(); }); r.faces.forEach(t => t.dispose()); r.faceMat.dispose(); r.hair?.dispose(); r.root.removeFromParent(); }
