import { build } from 'esbuild';
import { mkdir, rm, copyFile, readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile('clover.json', 'utf8'));
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
if (manifest.version !== pkg.version) throw new Error('Version mismatch');

const outdir = 'dist/MusicCardPlayer';
await rm('dist', { recursive: true, force: true });
await mkdir(outdir, { recursive: true });

await build({
  entryPoints: ['src/renderer.ts'],
  outdir,
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  external: ['clover:renderer'],
});

for (const file of ['clover.json', 'LICENSE', 'README.md']) {
  await copyFile(file, `${outdir}/${file}`);
}

console.log(`Built ${outdir}`);
