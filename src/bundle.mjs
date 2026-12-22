// Bundles the two scripts: ui.js (every page) and scene.js (3D, loaded on demand).
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
const here = new URL('.', import.meta.url).pathname.replaceAll('%20', ' ');
await Promise.all(['ui', 'scene'].map((n) => build({ entryPoints: [`${here}js/${n}.js`], bundle: true, minify: true, format: 'iife', target: 'es2022', outfile: `${here}../docs/assets/${n}.js`, logLevel: 'error' })));
for (const n of ['ui', 'scene']) console.log(n, Math.round(gzipSync(readFileSync(`${here}../docs/assets/${n}.js`)).length / 1024) + ' KB gzipped');
