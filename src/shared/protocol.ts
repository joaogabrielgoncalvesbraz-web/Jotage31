/** Formato das mensagens trocadas entre aparelhos e servidor. */
import type { Game } from './game';

export const TICK = 30, SNAP = 15;
export type Dyn = ReturnType<Game['dyn']>;
/** [chave, versão, valor] */
export type Section = [string, number, any];
export const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const makeCode = (rand: () => number) => Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(rand() * CODE_CHARS.length)]).join('');
export const cleanCode = (s: any) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
