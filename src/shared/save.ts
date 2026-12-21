import { ACCS, ACHS, FURN, LEVELS, MISSIONS, Placed, UPGRADES, Stat, CHALLENGES } from './data';
import { clamp } from './rng';

/** Progresso da barbearia. É o que fica gravado no banco de dados. */
export interface Save {
  v: 1; money: number; xp: number; shop: number; day: number;
  up: Record<string, number>; accs: string[]; inv: Record<string, number>; layout: Placed[];
  ach: string[]; st: Record<Stat, number>; mis: [number, number][]; misNext: number; best: Record<string, number>; at: number;
}
const STATS: Stat[] = ['cuts', 'perfect', 'earned', 'tips', 'washes', 'sweeps', 'special', 'fades', 'coffees', 'days', 'bestCombo', 'coop', 'lost'];

export function newSave(): Save {
  return {
    v: 1, money: 100, xp: 0, shop: 1, day: 1, up: {}, accs: ['none'], inv: {}, layout: LEVELS[0].adds.map(a => [...a] as Placed),
    ach: [], st: Object.fromEntries(STATS.map(s => [s, 0])) as Record<Stat, number>, mis: [[0, 0], [2, 0], [3, 0]], misNext: 4, best: {}, at: 0,
  };
}

const int = (v: unknown, a: number, b: number, d = a) => (Number.isFinite(v) ? clamp(Math.floor(v as number), a, b) : d);

/** Nunca confia no que veio de fora: reconstrói o save campo a campo. */
export function cleanSave(x: any): Save {
  const s = newSave();
  if (!x || typeof x !== 'object' || x.v !== 1) return s;
  s.money = int(x.money, 0, 9999999, 100); s.xp = int(x.xp, 0, 9999999); s.shop = int(x.shop, 1, LEVELS.length); s.day = int(x.day, 1, 9999); s.at = int(x.at, 0, 9e15);
  for (const u of UPGRADES) s.up[u.id] = int(x.up?.[u.id], 0, u.max);
  s.accs = ['none', ...ACCS.filter(a => a.id !== 'none' && Array.isArray(x.accs) && x.accs.includes(a.id)).map(a => a.id)];
  for (const f of FURN) { const n = int(x.inv?.[f.id], 0, 50); if (n) s.inv[f.id] = n; }
  s.ach = ACHS.filter(a => Array.isArray(x.ach) && x.ach.includes(a.id)).map(a => a.id);
  for (const k of STATS) s.st[k] = int(x.st?.[k], 0, 99999999);
  if (Array.isArray(x.mis) && x.mis.length === 3) s.mis = x.mis.map((m: any) => [int(m?.[0], 0, MISSIONS.length - 1), int(m?.[1], 0, 1e6)]);
  s.misNext = int(x.misNext, 0, 1e6, 4);
  for (const k of ['exp', ...CHALLENGES.map(c => c.id)]) if (x.best?.[k]) s.best[k] = int(x.best[k], 0, 1e6);
  if (Array.isArray(x.layout)) {
    const L = LEVELS[s.shop - 1], out: Placed[] = [];
    for (const p of x.layout.slice(0, 200)) {
      if (!Array.isArray(p)) continue;
      const q: Placed = [String(p[0]), int(p[1], 0, L.w - 1), int(p[2], 0, L.h - 1), int(p[3], 0, 3)];
      if (canPlace(out, q, s.shop)) out.push(q); else if (FURN.some(f => f.id === q[0])) s.inv[q[0]] = (s.inv[q[0]] || 0) + 1;
    }
    s.layout = out;
  }
  return s;
}

export function tilesOf(p: Placed): [number, number][] {
  const f = FURN.find(f => f.id === p[0]);
  const t: [number, number][] = [[p[1], p[2]]];
  if (f && f.w === 2) t.push(p[3] % 2 ? [p[1], p[2] + 1] : [p[1] + 1, p[2]]);
  return t;
}

/** Regras de posicionamento: dentro da área, sem sobrepor, e com a entrada livre. */
export function canPlace(layout: Placed[], p: Placed, shop: number): boolean {
  if (!FURN.some(f => f.id === p[0])) return false;
  const L = LEVELS[shop - 1], used = new Set<string>();
  for (const q of layout) for (const [x, z] of tilesOf(q)) used.add(x + ',' + z);
  for (const [x, z] of L.walls) used.add(x + ',' + z);
  for (const k of ['1,0', '1,1', '1,2', '2,2']) used.add(k);
  return tilesOf(p).every(([x, z]) => x >= 0 && z >= 0 && x < L.w && z < L.h && !used.has(x + ',' + z));
}

export const styleOf = (layout: Placed[]) => {
  const seen: Record<string, number> = {}; let s = 0;
  for (const p of layout) { const f = FURN.find(f => f.id === p[0])!; seen[f.id] = (seen[f.id] || 0) + 1; if (seen[f.id] <= 3) s += f.style; }
  return s;
};
