import { CELLS, COLS, CUTS, Head, VALID, hairline, startHead, targetFor } from './hair';

/** AULAS: os passos saem do próprio corte pedido, então estão sempre certos, até no personalizado. */
export interface Step { title: string; text: string; tool: number; guard: number; cells: number[]; kind: 'comb' | 'cut' | 'edge' | 'dry'; yaw: number }

export const DICAS: Record<string, string> = {
  buzz: 'O mais fácil para começar: uma altura só na cabeça toda. Vá devagar e não esqueça a nuca.',
  social: 'O segredo é a escadinha: cada faixa um pouco mais curta que a de cima, sem marca entre elas.',
  low: 'O degradê baixo fica só no pezinho. A pele aparece embaixo e o resto continua cheio.',
  mid: 'A pele sobe até a altura da orelha. Capriche na faixa do meio, é ela que faz o degradê sumir.',
  taper: 'Aqui quase tudo fica comprido. Só a costeleta e o pezinho da nuca somem.',
  high: 'A pele sobe bastante e o topo fica cheio. O contraste forte é de propósito.',
  mil: 'Lateral zerada e topo baixinho. Tudo na máquina, sem tesoura.',
  mullet: 'Curto na frente e dos lados. A nuca fica comprida: só acerte as pontas com a tesoura.',
  moicano: 'Imagine uma faixa no meio, da testa até a nuca. Dela para fora, tudo baixinho.',
  under: 'Sem degradê: lateral toda igual e o topo comprido caindo por cima.',
  topete: 'Frente alta e coroa mais baixa. É a tesoura que dá a forma do topete.',
  risco: 'Primeiro o degradê, depois o risco. Faça o risco por último, com a navalha em Raspar na pele.',
  careca: 'Zere tudo na máquina e termine com o contorno na navalha.',
  custom: 'O cliente inventou esse corte. Olhe a foto e siga as áreas acesas, uma altura por vez.',
};

const k = (i: number) => Math.min(i % COLS, COLS - (i % COLS)), row = (i: number) => (i / COLS) | 0;
function where(c: number[]) {
  const rs = c.map(row), lo = Math.min(...rs), hi = Math.max(...rs), all = c.length > 80, back = c.every(i => k(i) >= 6), front = c.every(i => k(i) <= 3), mid = c.every(i => k(i) <= 1 || k(i) >= 7 || row(i) >= 6);
  const at = (n: number) => c.every(i => row(i) === hairline(i % COLS) + n) && c.some(i => k(i) === 3); if (at(0)) return 'na costeleta e no pezinho da nuca, bem na borda'; if (at(1)) return 'logo acima da borda, na costeleta e na nuca';
  if (all) return 'na cabeça toda, incluindo a nuca'; if (back) return hi >= 5 ? 'na parte de trás, da coroa até a nuca' : 'só na nuca'; if (mid && hi >= 5 && lo < 5) return 'na faixa do meio, da testa até a nuca';
  if (lo >= 5) return front ? 'na frente do topo, perto da testa' : hi === 5 ? 'na borda do topo, dando a volta' : 'no topo da cabeça';
  if (hi <= 1) return 'bem embaixo: costeleta e pezinho da nuca'; if (hi <= 2) return 'embaixo, até a altura da orelha'; if (lo >= 4 && hi <= 4) return 'na faixa acima da orelha, dando a volta'; if (lo >= 2 && hi <= 4) return 'na faixa em volta da orelha e atrás'; if (hi <= 4) return 'nas laterais e na nuca, até onde começa o topo';
  return lo >= 3 ? 'do meio da lateral para cima' : 'nas laterais e na nuca, subindo';
}
const view = (c: number[]) => (c.every(i => k(i) >= 6) ? Math.PI : c.every(i => row(i) >= 5) ? -.45 : -Math.PI / 2);

export function lesson(cut: number, seed: number): Step[] {
  const t = targetFor(cut, seed), s = startHead(cut, seed).len, out: Step[] = [{ title: 'Penteie', text: 'Pegue o pente e passe por todo o cabelo até alinhar.', tool: 2, guard: 0, cells: [], kind: 'comb', yaw: -.45 }];
  const cells = Array.from({ length: CELLS }, (_, i) => i).filter(i => VALID[i]), isLine = (i: number) => t[i] === 0 && row(i) > hairline(i % COLS) && t[i - COLS] > 0;
  for (let g = 8; g >= 0; g--) {
    const c = cells.filter(i => t[i] === g && s[i] > g && !isLine(i)); if (!c.length) continue; const sc = g > 6, w = where(c);
    out.push({ title: sc ? `Tesoura no ${g}` : `Máquina no ${g}`, text: sc ? `Pegue a tesoura, escolha ${g} e apare ${w}. Ela tira um pouco por vez, então passe mais de uma vez.` : g === 0 ? `Máquina no 0, bem rente, ${w}. É aqui que a pele aparece.` : `Pegue a máquina, coloque o pente ${g} e passe ${w}.`, tool: sc ? 1 : 0, guard: g, cells: c, kind: 'cut', yaw: view(c) });
  }
  const l = cells.filter(i => isLine(i) && s[i] > 0); if (l.length) out.push({ title: 'O risco', text: 'Navalha em Raspar na pele. Faça o risco dos dois lados, só na linha acesa.', tool: 3, guard: 1, cells: l, kind: 'cut', yaw: -Math.PI / 2 });
  out.push({ title: 'Contorno', text: 'Navalha em Contorno. Passe em todos os pontos azuis, dando a volta na cabeça.', tool: 3, guard: 0, cells: [], kind: 'edge', yaw: -.45 });
  return out;
}
/** 0 a 1: quanto do passo já foi feito. */
export function stepDone(s: Step, h: Head) {
  if (s.kind === 'comb') return Math.min(1, h.prep / 95); if (s.kind === 'dry') return Math.min(1, (100 - h.wet) / 95); if (s.kind === 'edge') { let n = 0; for (let c = 0; c < COLS; c++) if (h.fin & (1 << c)) n++; return n / COLS; }
  return s.cells.filter(i => h.len[i] <= s.guard).length / s.cells.length;
}
export const lessonName = (cut: number) => CUTS[cut].name;
