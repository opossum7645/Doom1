import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/**
 * GitHub Pages serves the repository root, where the TypeScript sources cannot run.
 * There index.html redirects to the compiled game in play/. Vite removes that redirect in dev and in builds.
 */
const stripRedirect = (): Plugin => ({ name: 'strip-redirect', transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/<!--unbuilt-->[\s\S]*?<!--\/unbuilt-->\n?/, '') } });

let out = 'dist';
/** Writes the list of built files and a content hash into the built service-worker.js. */
const precache = (): Plugin => ({
  name: 'precache', apply: 'build', configResolved(c) { out = c.build.outDir; },
  closeBundle() {
    const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
    const files = walk(out).map((f) => relative(out, f).replaceAll('\\', '/')).filter((f) => f !== 'service-worker.js').sort(), h = createHash('sha1');
    for (const f of files) h.update(f).update(readFileSync(join(out, f)));
    const sw = join(out, 'service-worker.js');
    writeFileSync(sw, readFileSync(sw, 'utf8').replace("'__VERSION__'", JSON.stringify(h.digest('hex').slice(0, 10))).replace('/*__FILES__*/', files.map((f) => JSON.stringify(f)).join(',')));
  },
});
export default defineConfig({
  base: './', plugins: [stripRedirect(), precache()],
  build: { target: 'es2021', chunkSizeWarningLimit: 2000, assetsInlineLimit: 0, rollupOptions: { output: { manualChunks: { phaser: ['phaser'] } } } },
});
