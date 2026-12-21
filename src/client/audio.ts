import { ls } from './net/net';
/** Todo o som é sintetizado na hora (nenhum arquivo para baixar). */
type Loop = { g: GainNode; stop(): void };
class Audio {
  ctx: AudioContext | null = null; master!: GainNode; sfxG!: GainNode; musG!: GainNode; private noise!: AudioBuffer; private loops = new Map<string, Loop>(); private step = 0; private next = 0; private timer = 0;
  vol = { sfx: +(ls.get('vs') ?? .8), mus: +(ls.get('vm') ?? .45) }; mood: 'menu' | 'play' | 'rush' = 'menu';
  unlock() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); return; }
    try { this.ctx = new AudioContext(); } catch { return; }
    const c = this.ctx, comp = c.createDynamicsCompressor(); comp.connect(c.destination); this.master = c.createGain(); this.master.connect(comp); this.sfxG = c.createGain(); this.sfxG.connect(this.master); this.musG = c.createGain(); this.musG.connect(this.master);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.set(); this.next = c.currentTime + .1; this.timer = window.setInterval(() => this.music(), 60);
    document.addEventListener('visibilitychange', () => { if (document.hidden) c.suspend(); else c.resume(); });
  }
  set(k?: 'sfx' | 'mus', v?: number) { if (k) { this.vol[k] = v!; ls.set(k === 'sfx' ? 'vs' : 'vm', String(v)); } if (!this.ctx) return; this.sfxG.gain.value = this.vol.sfx; this.musG.gain.value = this.vol.mus * .5; }
  private tone(f: number, t: number, len: number, type: OscillatorType, v: number, to?: number, out: AudioNode = this.sfxG) { const c = this.ctx!, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); }
  private hiss(t: number, len: number, f: number, v: number, q = 1, type: BiquadFilterType = 'bandpass', out: AudioNode = this.sfxG) { const c = this.ctx!, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5, len + .02); }
  play(n: string, k = 0) {
    if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime;
    switch (n) {
      case 'ui': this.tone(520, t, .07, 'triangle', .2, 760); break;
      case 'pick': this.tone(330, t, .09, 'triangle', .3, 620); break;
      case 'put': this.tone(300, t, .1, 'triangle', .3, 170); this.hiss(t, .05, 900, .12); break;
      case 'snip': this.hiss(t, .035, 5200, .3, 3); this.hiss(t + .055, .04, 6800, .34, 4); break;
      case 'door': this.tone(1320, t, .5, 'sine', .16); this.tone(1760, t + .13, .7, 'sine', .14); this.hiss(t, .18, 300, .1); break;
      case 'cash': this.tone(1200, t, .09, 'square', .07); this.tone(1800, t + .08, .3, 'square', .07); this.tone(2400, t + .1, .35, 'sine', .14); this.hiss(t, .06, 3000, .16); break;
      case 'done': [523, 659, 784].forEach((f, i) => this.tone(f, t + i * .06, .16, 'triangle', .22)); break;
      case 'great': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, t + i * .07, .28, 'triangle', .22)); break;
      case 'bad': this.tone(260, t, .22, 'sawtooth', .11, 180); this.tone(200, t + .2, .32, 'sawtooth', .11, 110); break;
      case 'no': this.tone(170, t, .14, 'square', .09); break;
      case 'power': this.tone(260, t, .5, 'sawtooth', .1, 1400); this.hiss(t, .5, 2600, .12); break;
      case 'step': this.hiss(t, .03, 420, .05, 1.5); break;
      case 'end': [784, 659, 784, 1047].forEach((f, i) => this.tone(f, t + i * .15, .32, 'triangle', .24)); break;
      case 'voice': { const b = 130 + (k % 7) * 22, n = 4 + (k % 4); for (let i = 0; i < n; i++) { const q = t + i * .085, f = b * (1 + Math.sin(k * 3 + i * 2.3) * .22); this.tone(f, q, .08, 'sawtooth', .05, f * .9); this.hiss(q, .02, 1500 + (i * 400) % 1500, .03, 5); } break; }
    }
  }
  /** sons contínuos: máquina, secador, água, vassoura, navalha */
  loop(n: string, on: boolean, level = 1) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime; let l = this.loops.get(n);
    if (on && !l) {
      const g = c.createGain(); g.gain.value = 0; g.connect(this.sfxG); const src: AudioScheduledSourceNode[] = [];
      const osc = (type: OscillatorType, f: number, v: number) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = v; o.connect(a).connect(g); o.start(); src.push(o); }, nz = (f: number, v: number, q = .7) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.value = v; s.connect(b).connect(a).connect(g); s.start(); src.push(s); };
      if (n === 'clip') { osc('sawtooth', 118, .16); osc('square', 236, .05); nz(3400, .1); } else if (n === 'dry') { osc('sawtooth', 190, .03); nz(1300, .4); } else if (n === 'water') nz(1900, .3, .4); else if (n === 'sweep') nz(3000, .16, .8); else nz(5200, .16, 2);
      l = { g, stop() { g.gain.setTargetAtTime(0, c.currentTime, .03); setTimeout(() => { src.forEach(s => s.stop()); g.disconnect(); }, 200); } }; this.loops.set(n, l);
    }
    if (l) { if (on) l.g.gain.setTargetAtTime(level, t, .03); else { l.stop(); this.loops.delete(n); } }
  }
  private music() {
    const c = this.ctx!; if (c.state !== 'running') return; if (this.next < c.currentTime - .3) this.next = c.currentTime + .05; const bpm = this.mood === 'rush' ? 122 : this.mood === 'play' ? 102 : 88, s = 60 / bpm / 4, out = this.musG;
    // groove de baixo, acordes, bateria e uma melodia curta
    const roots = [45, 50, 43, 48, 45, 50, 52, 52], ch = [[0, 3, 7, 10], [0, 3, 7, 10], [0, 4, 7, 10], [0, 4, 7, 11], [0, 3, 7, 10], [0, 3, 7, 10], [0, 4, 7, 10], [0, 4, 7, 10]], mel = [12, -1, 15, 12, -1, 10, 7, -1, 12, -1, 10, 12, 15, -1, 17, 15], hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
    while (this.next < c.currentTime + .25) {
      const i = this.step % 16, bar = Math.floor(this.step / 16) % 8, r = roots[bar], t = this.next + (i % 2 ? s * .16 : 0);
      if ([0, 3, 6, 10, 11].includes(i)) this.tone(hz(r - (i === 11 ? 5 : 12) + (i === 6 ? 12 : 0)), t, s * 2.1, 'triangle', .34, undefined, out);
      if (i === 4 || i === 12 || i === 7) ch[bar].forEach(n => this.tone(hz(r + 12 + n), t, s * (i === 7 ? 1.2 : 2.6), 'square', .022, undefined, out));
      if (i % 8 === 0 || i === 10) this.tone(130, t, .14, 'sine', .5, 42, out); if (i === 4 || i === 12) this.hiss(t, .12, 1900, .17, .7, 'bandpass', out); if (this.mood !== 'menu' ? i % 2 === 0 : i % 4 === 2) this.hiss(t, .03, 8000, .07, 1, 'highpass', out);
      const m = mel[(i + bar * 5) % 16]; if (bar % 4 > 1 && m >= 0 && i % 2 === 0) this.tone(hz(r + 12 + m), t, s * 1.7, 'sine', .085, undefined, out);
      this.next += s; this.step++;
    }
  }
}
export const audio = new Audio();
