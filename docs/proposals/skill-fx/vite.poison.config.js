// Bundles poison-entry.js (poison.js + the game effect code) into ONE plain script dist-poison/poison.js.
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  logLevel: 'warn',
  build: { outDir: here('./dist-poison'), emptyOutDir: true, lib: { entry: here('./poison-entry.js'), formats: ['iife'], name: 'SoldiaPoisonBundle', fileName: () => 'poison.js' } },
});
