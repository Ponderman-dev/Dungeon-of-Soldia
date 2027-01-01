// Builds the SHIELD REVIEW (shields.js: today + 3 looks), published as the review page's index.html (CLAUDE.md 'Preview pages').
// The pick + note are kept in the page's db: collection `shields1`, doc `pick` { pick: 'today' | 'A' | 'B' | 'C' | '', text }.
// Run: node docs/proposals/skill-fx/make-shields.mjs <out.html>
import fs from 'node:fs';
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const out = await build({ configFile: false, logLevel: 'warn', build: { write: false, lib: { entry: here('./shields-entry.js'), formats: ['iife'], name: 'SoldiaShieldsBundle' } } });
const bundle = [out].flat()[0].output[0].code.replaceAll('</script', '<\\/script');
fs.writeFileSync(process.argv[2] || 'shields-page.html', fs.readFileSync(here('./shields.html'), 'utf8').replace('/*BUNDLE*/', () => bundle));
console.log('wrote', process.argv[2]);
