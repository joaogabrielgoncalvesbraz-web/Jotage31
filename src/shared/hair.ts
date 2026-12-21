import { clamp, rng } from './rng';

/**
 * CABELO EDITÁVEL
 * A cabeça é uma grade de 16 colunas (ângulo em volta) x 8 linhas (altura).
 * Cada célula guarda um comprimento de 0 (pele) a 9 (muito longo).
 * Coluna 0 = testa, 4 = lado direito do cliente (+x), 8 = nuca, 12 = outro lado.
 */
export const COLS = 16, ROWS = 8, CELLS = COLS * ROWS;
export const LAT = [-28, -14, 0, 14, 28, 43, 60, 80];
const D = Math.PI / 180;

/** Primeira linha com cabelo em cada coluna (abaixo disso é rosto, orelha ou pescoço). */
export function hairline(c: number) {
  const k = Math.min(c, COLS - c);
  return k <= 2 ? 5 : k === 3 ? 3 : k === 4 ? 2 : k === 5 ? 1 : 0;
}
export const VALID: boolean[] = Array.from({ length: CELLS }, (_, i) => Math.floor(i / COLS) >= hairline(i % COLS));
const DIRS = Array.from({ length: CELLS }, (_, i) => dir((i % COLS) * 22.5 * D, LAT[Math.floor(i / COLS)] * D));
function dir(th: number, la: number) {
  return [Math.sin(th) * Math.cos(la), Math.sin(la), Math.cos(th) * Math.cos(la)];
}

export interface Head {
  len: number[];
  /** contorno feito com navalha: um bit por coluna */
  fin: number;
  /** 0..100 penteado */
  prep: number;
  /** 0..100 molhado */
  wet: number;
}

export const TOOLS = ['maquina', 'tesoura', 'pente', 'navalha', 'secador'] as const;
export type ToolId = 0 | 1 | 2 | 3 | 4;
export const TOOL_NAMES = ['Máquina', 'Tesoura', 'Pente', 'Navalha', 'Secador'];
export const BRUSH = [17, 16, 26, 17, 32];

/**
 * Aplica um toque de ferramenta. A MESMA função roda no servidor (vale) e no
 * aparelho do jogador (previsão imediata). Devolve quantas células mudaram.
 */
export function applyStroke(h: Head, tool: number, guard: number, thDeg: number, latDeg: number, radius: number, power = 1, protect?: number[]) {
  const d = dir(thDeg * D, latDeg * D), lim = Math.cos(radius * D);
  let n = 0;
  if (tool === 2) { const o = h.prep; h.prep = Math.min(100, h.prep + 3.2 * power); return h.prep > o ? 1 : 0; }
  if (tool === 4) { const o = h.wet; h.wet = Math.max(0, h.wet - 4 * power); return h.wet < o ? 1 : 0; }
  for (let i = 0; i < CELLS; i++) {
    if (!VALID[i]) continue;
    const q = DIRS[i];
    if (q[0] * d[0] + q[1] * d[1] + q[2] * d[2] < lim) continue;
    const c = i % COLS, r = (i / COLS) | 0;
    if (tool === 3) {
      if (r === hairline(c) && !(h.fin & (1 << c))) { h.fin |= 1 << c; n++; }
      if (guard === 0) continue; // só contorno
    }
    let goal = tool === 3 ? 0 : guard;
    if (protect) goal = Math.max(goal, protect[i]);
    if (h.len[i] <= goal) continue;
    // tesoura desce um nível por toque; máquina e navalha vão direto na altura
    h.len[i] = tool === 1 ? Math.max(goal, h.len[i] - Math.max(1, Math.round(power))) : goal;
    n++;
  }
  return n;
}

export interface Cut { id: string; name: string; desc: string; price: number; lvl: number; hard: number; tools: string }
export const CUTS: Cut[] = [
  { id: 'buzz', name: 'Buzz cut', desc: 'Tudo na máquina, pente 2 por igual.', price: 30, lvl: 1, hard: 1, tools: 'Máquina no 2' },
  { id: 'social', name: 'Corte social', desc: 'Laterais curtas, topo médio na tesoura.', price: 40, lvl: 1, hard: 2, tools: 'Máquina 1 a 4 e tesoura no 6' },
  { id: 'low', name: 'Degradê baixo', desc: 'Pele só embaixo, sobe rápido para o cheio.', price: 48, lvl: 1, hard: 2, tools: 'Máquina 0 a 4 e tesoura no 6' },
  { id: 'mid', name: 'Degradê médio', desc: 'Pele até o meio da orelha e transição limpa.', price: 55, lvl: 2, hard: 3, tools: 'Máquina 0 a 4 e tesoura no 6' },
  { id: 'taper', name: 'Taper fade', desc: 'Some só na costeleta e na nuca. Volume em cima.', price: 58, lvl: 3, hard: 3, tools: 'Máquina 0 a 5 e tesoura no 7' },
  { id: 'high', name: 'Degradê alto', desc: 'Pele quase até o topo, contraste forte.', price: 62, lvl: 4, hard: 3, tools: 'Máquina 0 a 4 e tesoura no 7' },
  { id: 'mil', name: 'Militar', desc: 'Lateral zerada e topo baixinho.', price: 50, lvl: 4, hard: 2, tools: 'Máquina 0 a 3' },
  { id: 'mullet', name: 'Mullet', desc: 'Curto na frente e dos lados, comprido na nuca.', price: 72, lvl: 5, hard: 4, tools: 'Máquina no 2 e tesoura no 6. Não corte a nuca!' },
  { id: 'moicano', name: 'Moicano', desc: 'Faixa alta no meio, lados bem baixos.', price: 78, lvl: 6, hard: 4, tools: 'Máquina no 1. Cuidado com a faixa!' },
  { id: 'under', name: 'Undercut', desc: 'Lateral no 1 e topo comprido, sem degradê.', price: 68, lvl: 7, hard: 3, tools: 'Máquina no 1 e tesoura no 8' },
  { id: 'topete', name: 'Topete', desc: 'Frente alta, descendo até a coroa, com degradê.', price: 80, lvl: 8, hard: 4, tools: 'Máquina 0 a 3 e tesoura 5 e 8' },
  { id: 'risco', name: 'Degradê com risco', desc: 'Degradê médio com um risco dos dois lados.', price: 88, lvl: 9, hard: 5, tools: 'Máquina 0 a 4 e navalha raspando o risco' },
  { id: 'careca', name: 'Careca na navalha', desc: 'Zera tudo, com contorno.', price: 45, lvl: 3, hard: 1, tools: 'Máquina no 0 ou navalha raspando' },
  { id: 'custom', name: 'Corte personalizado', desc: 'O cliente inventou. Siga a foto!', price: 95, lvl: 6, hard: 5, tools: 'Ligue a guia e confira as alturas' },
];
export const cutIndex = (id: string) => CUTS.findIndex(c => c.id === id);

export function targetFor(cut: number, seed: number): number[] {
  const id = CUTS[cut]?.id ?? 'buzz', r = rng(seed ^ 0x51ab);
  const cs = { s: 1 + Math.floor(r() * 3), t: 4 + Math.floor(r() * 5), b: Math.floor(r() * 3), f: r() < .5, line: Math.floor(r() * 3), step: 2 + Math.floor(r() * 3) };
  return Array.from({ length: CELLS }, (_, i) => {
    if (!VALID[i]) return 0;
    const c = i % COLS, y = (i / COLS) | 0, k = Math.min(c, COLS - c), d = DIRS[i], ax = Math.abs(d[0]);
    const L = (a: number[]) => a[y];
    switch (id) {
      case 'buzz': return 2;
      case 'careca': return 0;
      case 'social': return L([1, 2, 3, 3, 4, 5, 6, 6]);
      case 'low': return L([0, 1, 3, 4, 4, 5, 6, 6]);
      case 'mid': return L([0, 0, 1, 3, 4, 5, 6, 6]);
      case 'high': return L([0, 0, 0, 1, 2, 4, 7, 7]);
      case 'taper': return y === hairline(c) && k > 2 ? 0 : y === hairline(c) + 1 && k > 2 ? 2 : y < 5 ? 5 : 7;
      case 'mil': return L([0, 0, 1, 1, 2, 3, 3, 3]);
      case 'mullet': return k >= 6 ? L([8, 8, 8, 8, 7, 6, 6, 6]) : y < 5 ? 2 : 6;
      case 'moicano': return ax < .3 && !(k >= 7 && y < 2) ? 8 : 1;
      case 'under': return y < 5 ? 1 : 8;
      case 'topete': return y < 5 ? L([0, 1, 2, 3, 3, 3, 3, 3]) : k <= 3 ? 8 : 5;
      case 'risco': return y === 4 && k >= 3 && k <= 6 ? 0 : L([0, 0, 1, 3, 4, 5, 6, 6]);
      default: {
        if (cs.line === 1 && y === 3 && k >= 4 && k <= 6) return 0;
        if (cs.line === 2 && ax < .3 && y >= 5) return clamp(cs.t + 2, 0, 8);
        if (y >= 5) return cs.f && k <= 2 ? clamp(cs.t + 1, 0, 8) : cs.t;
        return cs.b === 0 ? clamp(Math.floor(y / 1.3), 0, cs.t) : cs.b === 1 ? cs.s : (k >= 6 ? cs.step + 3 : cs.s);
      }
    }
  });
}

/** Cabelo com que o cliente chega: sempre maior ou igual ao pedido, para dar para fazer. */
export function startHead(cut: number, seed: number): Head {
  const t = targetFor(cut, seed), r = rng(seed ^ 0x77), base = 2 + Math.floor(r() * 2);
  return {
    len: t.map((v, i) => (VALID[i] ? clamp(Math.max(v + 1, Math.min(9, v + base + Math.floor(r() * 2)), 5 + Math.floor(r() * 2)), 0, 9) : 0)),
    fin: 0, prep: 0, wet: 0,
  };
}

export interface Score { prec: number; sym: number; len: number; fin: number; total: number }
const near = [1, .6, .2];
export function scoreHead(h: Head, target: number[], start: number[], wantsProduct: boolean, hasProduct: boolean): Score {
  let s = 0, b = 0, n = 0, ml = 0, mt = 0, ms = 0, asym = 0, an = 0;
  for (let i = 0; i < CELLS; i++) {
    if (!VALID[i]) continue;
    n++;
    s += near[Math.abs(h.len[i] - target[i])] ?? 0;
    b += near[Math.abs(start[i] - target[i])] ?? 0;
    ml += h.len[i]; mt += target[i]; ms += start[i];
    const c = i % COLS, m = i - c + ((COLS - c) % COLS);
    if (m > i) { asym += Math.abs((h.len[i] - target[i]) - (h.len[m] - target[m])); an++; }
  }
  const base = Math.min(.85, b / n);
  const prec = clamp((s / n - base) / (1 - base), 0, 1);
  const len = clamp(1 - Math.abs(ml - mt) / Math.max(1, Math.abs(ms - mt)), 0, 1);
  const sym = clamp(1 - asym / an / 1.6, 0, 1) * Math.min(1, prec / .3);
  let edges = 0; for (let c = 0; c < COLS; c++) if (h.fin & (1 << c)) edges++;
  const fin = (edges / COLS) * .5 + (h.prep / 100) * .25 + (1 - h.wet / 100) * .15 + (!wantsProduct || hasProduct ? .1 : 0);
  return { prec, sym, len, fin, total: clamp(prec * .52 + sym * .14 + len * .14 + fin * .2, 0, 1) };
}

/** Compacta a cabeça para a rede. */
export const packHead = (h: Head) => h.len.join('') + '|' + h.fin.toString(36) + '|' + Math.round(h.prep) + '|' + Math.round(h.wet);
export function unpackHead(s: string): Head {
  const [l, f, p, w] = s.split('|');
  return { len: Array.from({ length: CELLS }, (_, i) => clamp(+l[i] || 0, 0, 9)), fin: parseInt(f, 36) || 0, prep: +p || 0, wet: +w || 0 };
}
