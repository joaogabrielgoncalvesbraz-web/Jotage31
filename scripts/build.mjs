import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/public', { recursive: true }); cpSync('public', 'dist/public', { recursive: true });
await build({ entryPoints: ['src/client/main.ts'], bundle: true, minify: true, target: 'es2022', format: 'iife', outfile: 'dist/public/game.js', legalComments: 'none' });
await build({ entryPoints: ['src/server/index.ts'], bundle: true, platform: 'node', target: 'node22', format: 'esm', outfile: 'dist/server.mjs', external: ['pg', 'ws'] });
await build({ entryPoints: ['src/shared/index.ts'], bundle: true, format: 'esm', platform: 'node', outfile: 'dist/shared.mjs' });
console.log('Pronto: dist/');
