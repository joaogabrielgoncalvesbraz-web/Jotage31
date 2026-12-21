import { CUTS, targetFor } from './hair';
import { NAMES, PERSON, SPECIALS } from './data';
import { pick, rng } from './rng';

export interface ClientLook { name: string; person: number; special: number; skin: string; hair: string; curly: number; shirt: string; pants: string; shoes: string; beard: number; glasses: number; brow: number; wantsWash: boolean; wantsProd: boolean; long: boolean }
const SKIN = ['#f2c39c', '#e0a577', '#c98a58', '#a86b41', '#83502f', '#6a3e26', '#f7d3b3'];
const HAIR = ['#1c1513', '#2b1c14', '#4a2d1a', '#6b4423', '#a9743a', '#d8b25e', '#8c2f1b', '#77777d'];
const SHIRT = ['#e0473e', '#2f6fd0', '#2f9e62', '#f0a72e', '#8453b5', '#f2efe6', '#2b2b33', '#e9779b', '#25a2a8'];

/** Aparência, personalidade e detalhes do pedido saem todos da semente. */
export function lookOf(seed: number, special: boolean): ClientLook {
  const r = rng(seed);
  return {
    name: pick(r, NAMES), person: Math.floor(r() * PERSON.length), skin: pick(r, SKIN), hair: r() < .06 ? '#3f7de0' : pick(r, HAIR), curly: r() < .4 ? 1 : 0,
    shirt: pick(r, SHIRT), pants: pick(r, ['#2c3550', '#3b3b42', '#7a6248', '#4d5a3f']), shoes: pick(r, ['#f2f2f2', '#222226', '#c23b32']),
    beard: r() < .35 ? 1 + Math.floor(r() * 2) : 0, glasses: r() < .22 ? 1 : 0, brow: r(), wantsWash: r() < .4, wantsProd: r() < .35,
    special: special ? 1 + Math.floor(r() * SPECIALS.length) : 0, long: r() < .3,
  };
}
export const orderText = (cut: number) => CUTS[cut].desc;
export { targetFor };
