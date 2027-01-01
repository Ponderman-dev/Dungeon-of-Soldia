// Builds the FIGHT TEXT REVIEW (texts.js: skill name designs + every fight word now / new), published as the review page's index.html (CLAUDE.md 'Preview pages').
// Answers are kept in the page's db: collection `texts1`, doc `names` { pick, text } and doc `words` { <word id>: 'yes' | 'no', text } (round 1); round 2 = `names2`, `words2`; fonts = `font1`, then `font2` (Ironslab Narrow styles) + `words3` (shorter words); cues = `words4`, then `words5`, `words6`.
// Run: node docs/proposals/skill-fx/make-texts.mjs <out.html>
import fs from 'node:fs';
import { build } from 'vite';
import { fileURLToPath } from 'node:url';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const out = await build({ configFile: false, logLevel: 'warn', build: { write: false, lib: { entry: here('./texts-entry.js'), formats: ['iife'], name: 'SoldiaTextsBundle' } } });
const bundle = [out].flat()[0].output[0].code.replaceAll('</script', '<\\/script');
fs.writeFileSync(process.argv[2] || 'texts-page.html', fs.readFileSync(here('./texts.html'), 'utf8').replace('/*BUNDLE*/', () => bundle));
console.log('wrote', process.argv[2]);
