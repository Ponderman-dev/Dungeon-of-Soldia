// Bundles fx-entry.js (fx.js + the game's effect code it reads) into ONE plain script dist-fx/fx.js.
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  logLevel: 'warn',
  build: { outDir: here('./dist-fx'), emptyOutDir: true, lib: { entry: here('./fx-entry.js'), formats: ['iife'], name: 'SoldiaItemFxBundle', fileName: () => 'fx.js' } },
});
