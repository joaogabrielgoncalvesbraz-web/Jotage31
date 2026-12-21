import test from 'node:test'; import assert from 'node:assert/strict';
import { Game, newSave, cleanSave, CUTS, startHead, targetFor, scoreHead, applyStroke, LEVELS, Grid, canPlace, cutIndex } from '../dist/shared.mjs';
import { Bot, strokes } from './bot.mjs';
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
test('todos os cortes dão para fazer com nota alta, e não cortar dá nota baixa', () => {
  for (let c = 0; c < CUTS.length; c++) for (const seed of [1, 77, 991]) { const t = targetFor(c, seed), h = startHead(c, seed), s = [...h.len]; const none = scoreHead(h, t, s, false, true).total; assert.ok(none < .35, CUTS[c].id + ' parado ' + none);
    for (let k = 0; k < 30; k++) applyStroke(h, 2, 0, 0, 30, 26); for (let i = 0; i < 128; i++) while (h.len[i] > t[i]) applyStroke(h, 1, t[i], (i % 16) * 22.5, [-28, -14, 0, 14, 28, 43, 60, 80][i >> 4], 2); h.fin = 65535; assert.ok(scoreHead(h, t, s, false, true).total > .98, CUTS[c].id);
    const f = startHead(c, seed); for (const [tool, g, a] of strokes(f, t)) for (let i = 0; i < a.length; i += 2) applyStroke(f, tool, g, a[i], a[i + 1], tool === 3 ? 17 : 8); const q = scoreHead(f, t, s, false, true).total; assert.ok(q > .8, CUTS[c].id + ' com pincel ' + q); }
});
test('robô joga um dia inteiro da carreira sozinho', () => {
  const g = new Game(newSave(), seeded(42)); let saves = 0; g.onSave = () => saves++; g.join('a', 'Robô'); g.cmd('a', ['start', 'carreira', 0]); assert.equal(g.phase, 'play'); const b = new Bot(m => g.cmd('a', m), g.save.layout), grid = g.grid; let t = 0;
  while (g.phase === 'play' && t < 900) { g.tick(1 / 30); t += 1 / 30; if (g.tickN % 3 === 0) { const d = g.dyn(), heads = Object.fromEntries(g.sections().filter(s => s[0][0] === 'h').map(s => [s[0].slice(1), s[2]()])); b.think(d.p[0], d, heads, grid, .1); } }
  console.log('   resultado:', JSON.stringify(g.result), 'tempo', Math.round(t)); assert.equal(g.phase, 'result'); assert.ok(g.result.cuts >= 2); assert.ok(g.save.money > 100); assert.equal(g.save.day, 2); assert.ok(saves >= 1); assert.ok(g.save.ach.includes('a1'));
});
test('os cinco níveis cabem, têm caminho livre e aceitam jogo', () => {
  const s = newSave(); s.money = 1e6; s.xp = 1e6; const g = new Game(s, seeded(7)); g.join('a', 'A'); for (let l = 2; l <= 5; l++) { g.cmd('a', ['expand']); assert.equal(g.save.shop, l); assert.deepEqual(g.save.inv, {}, 'móveis do nível ' + l + ' cabem'); }
  const fl = g.grid.flood(1, 0); for (const p of g.save.layout) { const ok = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [0, 2]].some(([a, b]) => { const x = p[1] + a, z = p[2] + b; return x >= 0 && z >= 0 && x < g.grid.w && z < g.grid.h && fl[z * g.grid.w + x] >= 0; }); assert.ok(ok, p.join()); }
  for (let i = 1; i < 5; i++) g.join('p' + i, 'P' + i); assert.equal(g.join('p9', 'x'), null); assert.equal(new Set(g.players.map(p => p.char)).size, 5);
  g.cmd('a', ['start', 'desafio', 5]); for (let i = 0; i < 30 * 400 && g.phase === 'play'; i++) g.tick(1 / 30); assert.equal(g.phase, 'result'); const again = cleanSave(JSON.parse(JSON.stringify(g.save))); again.at = g.save.at; assert.deepEqual(again.layout, g.save.layout); assert.equal(again.money, g.save.money);
});
test('trapaças são recusadas', () => {
  const g = new Game(newSave(), seeded(3)); g.join('a', 'A'); g.join('b', 'B'); g.cmd('b', ['start', 'carreira', 0]); assert.equal(g.phase, 'lobby', 'só o anfitrião começa'); g.cmd('b', ['buyU', 'clip']); assert.equal(g.up('clip'), 0); g.cmd('a', ['buyU', 'shoes']); assert.equal(g.up('shoes'), 0, 'sem dinheiro');
  g.cmd('a', ['char', 1]); assert.equal(g.players[0].char, 0, 'personagem já em uso'); g.cmd('a', ['move', 1, 1, 0, 0]); assert.notDeepEqual(g.save.layout[1].slice(1, 3), [1, 0], 'não tampa a porta');
  g.cmd('a', ['start', 'carreira', 0]); const x = g.players[0].x; g.cmd('a', ['i', 999, NaN, 1, 0]); g.tick(.033); assert.ok(Math.abs(g.players[0].x - x) < .3); g.cmd('a', ['k', 0, 0, [0, 80]]); g.cmd('a', ['f']); assert.equal(g.round.money, 0); g.cmd('a', ['i', 'x', {}, null]); g.cmd('a', null); g.cmd('a', ['put', 'chair', 3, 3, 0]); assert.equal(g.save.layout.filter(p => p[0] === 'chair').length, 2);
  assert.equal(cleanSave({ v: 1, money: 'x', layout: [['zzz', 1, 1, 0], ['chair', -4, 99, 7]] }).money, 100);
});
import { lesson, stepDone, DICAS, VALID, COLS, LAT } from '../dist/shared.mjs';
test('as aulas dos 14 cortes levam ao corte certo, passo a passo', () => {
  for (let c = 0; c < CUTS.length; c++) { assert.ok(DICAS[CUTS[c].id], CUTS[c].id); for (const seed of [1, 7, 42, 991, 5555]) { const t = targetFor(c, seed), h = startHead(c, seed), s0 = [...h.len], st = lesson(c, seed); assert.ok(st.length >= 3);
    for (const s of st) { assert.ok(!/undefined|NaN/.test(s.title + s.text)); const pts = s.kind === 'cut' ? s.cells : Array.from({ length: 128 }, (_, i) => i).filter(i => VALID[i]); for (let r = 0; r < 9 && stepDone(s, h) < 1; r++) for (const i of pts) applyStroke(h, s.tool, s.guard, (i % COLS) * 22.5, LAT[(i / COLS) | 0], 17, 1, t); assert.equal(stepDone(s, h), 1, CUTS[c].id + ': ' + s.title); }
    const q = scoreHead(h, t, s0, false, true); assert.ok(q.total > .97, CUTS[c].id + ' ' + q.total); } }
});
