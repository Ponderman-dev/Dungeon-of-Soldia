// Seeker owners (systems/seeker.js): Genesis skins, banner and daily rerolls open and close with progress.seeker.
import fs from 'fs';
import { isSeeker, genesisLooks, wearGenesis, wearsGenesis, tokenCell, tokenLayer } from '../../src/systems/seeker.js';
import { ownsLook, wornLook, wearLook } from '../../src/systems/looks.js';
import { openBanners } from '../../src/systems/achievements.js';
import { dailyRerolls } from '../../src/systems/tokens.js';
import { walletOf, shortAddress, connectWallet, disconnectWallet } from '../../src/systems/wallet.js';
import { emptyProgress, cleanProgress } from '../../src/systems/progress.js';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f, import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const looks = r('shop.json').looks, banners = r('profile.json').banners, tokens = r('tokens.json'), page = r('seeker.json'), heroes = r('heroes.json');
const gen = genesisLooks(looks), sold = looks.find((l) => !l.seeker && !l.free && !l.earned), sb = banners.filter((b) => b.seeker);

const p = emptyProgress();
ok('a new player is no owner: no Genesis skin, banner or daily reroll', !isSeeker(p) && gen.every((l) => !ownsLook(l, p)) && !openBanners(p, banners).includes(sb[0].id) && dailyRerolls(p, tokens) === 0);
ok('...and cannot put the skins on', !wearGenesis(p, looks) && !wearLook(p, gen[0].hero, gen[0].id, looks) && !wornLook(gen[0].hero, p, looks));
p.seeker = true;
ok('an owner earns them one by one: none yet', gen.length === heroes.length && gen.every((l) => !ownsLook(l, p)) && !wearsGenesis(p, looks));
p.looks = [gen[0].id]; wearGenesis(p, looks);
ok('WEAR ALL puts on only the ones they have', Object.keys(p.wearing).join() === gen[0].hero && wearsGenesis(p, looks));
p.looks = gen.map((l) => l.id);
ok('with all of them earned: one for every hero', gen.every((l) => ownsLook(l, p)) && openBanners(p, banners).includes(sb[0].id) && dailyRerolls(p, tokens) === tokens.reroll.seekerPerDay);
ok('...but no skin that is sold', !ownsLook(sold, p));
ok('WEAR ALL dresses every hero', wearGenesis(p, looks) && wearsGenesis(p, looks) && gen.every((l) => wornLook(l.hero, p, looks) === l));
p.looks.push(sold.id); wearLook(p, sold.hero, sold.id, looks);
ok('one hero in another skin: not all worn', !wearsGenesis(p, looks));
wearGenesis(p, looks, false);
ok('TAKE OFF leaves other skins on', wornLook(sold.hero, p, looks) === sold && Object.keys(p.wearing).length === 1);
wearGenesis(p, looks);
const back = cleanProgress(JSON.parse(JSON.stringify(p)));
ok('the save keeps it', isSeeker(back) && wearsGenesis(back, looks));
back.seeker = false;
ok('no token any more: every hero is back in plain clothes', gen.every((l) => !wornLook(l.hero, back, looks)));
ok('the token is a round ball', tokenCell(0, 0, 8) >= 0 && tokenCell(-8, -8, 8) === -1);
ok('the page only names perks that exist', page.perks.every((k) => page.icons[k.icon] && ['skins', 'banner', 'rerolls', 'resurrect'].includes(k.id)) && page.heroes.every(([id]) => gen.some((l) => l.hero === id)) && sb.length === 1);
{ const same = (a, b) => a.pixels.every((c, i) => c === b.pixels[i]);
  ok('the token turns, and a full turn is back at the start', !same(tokenLayer(9), tokenLayer(9, true, 0.5)) && same(tokenLayer(9), tokenLayer(9, true, 1))); }
{ const w = emptyProgress(), a = page.wallet.testAddress;
  ok('nonsense is no wallet', !connectWallet(w, 'hello', true) && !walletOf(w) && !isSeeker(w));
  ok('a wallet without the token: connected, no perks', connectWallet(w, a) && walletOf(w) === a && !isSeeker(w));
  ok('a wallet with it: perks on', connectWallet(w, a, true) && isSeeker(w) && shortAddress(a).length === 11);
  ok('the save keeps the wallet, and drops a damaged one', walletOf(cleanProgress(JSON.parse(JSON.stringify(w)))) === a && walletOf(cleanProgress({ wallet: { x: 1 } })) === '');
  disconnectWallet(w); ok('disconnect: wallet and perks gone', !walletOf(w) && !isSeeker(w)); }
