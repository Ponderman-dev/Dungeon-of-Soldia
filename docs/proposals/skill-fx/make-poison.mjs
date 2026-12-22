// Builds the POISON SPLASH REVIEW (Alchemist), published over the Skill Effects page (CLAUDE.md: no new pages).
// The old look vs the picked one (B, the gas) for his basic attack and Flask Barrage; notes saved in the db, collection `poison`.
// Run: node docs/proposals/skill-fx/make-poison.mjs <out.html>
import fs from 'node:fs';
import { execSync } from 'node:child_process';
execSync('npx vite build --config docs/proposals/skill-fx/vite.poison.config.js', { cwd: new URL('../../../', import.meta.url), stdio: 'inherit' });
const bundle = fs.readFileSync(new URL('./dist-poison/poison.js', import.meta.url), 'utf8').replaceAll('</script', '<\\/script');
const font = fs.readFileSync(new URL('../../../src/assets/fonts/press-start-2p.woff2', import.meta.url)).toString('base64');
const tpl = fs.readFileSync(new URL('./poison.html', import.meta.url), 'utf8');
fs.writeFileSync(process.argv[2] || 'poison-page.html', tpl.replace('/*FONT*/', () => `data:font/woff2;base64,${font}`).replace('/*BUNDLE*/', () => bundle));
fs.rmSync(new URL('./dist-poison', import.meta.url), { recursive: true, force: true });
console.log('wrote', process.argv[2]);
