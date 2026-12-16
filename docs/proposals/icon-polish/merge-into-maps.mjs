import fs from 'node:fs';
import { NEW, grid16, OLD6, centre16 } from './new-designs.mjs';
const R=new URL('../../../', import.meta.url).pathname; // usage: node docs/proposals/icon-polish/merge-into-maps.mjs <auto.json> (REPLACES every polished map: hand edits made in item-icon-maps.json are lost, add them as fix() lines here)
const J=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const st=JSON.parse(fs.readFileSync(R+'scripts/art/item-icon-maps.json','utf8'));
const {P}=await import(R+'docs/proposals/icon-polish/samples.mjs');
const v2={...st.palette,o:st.outline,p:'c8ccd6',s:'c8ccd6',S:'ffffff',k:'8c909c',z:'8c909c',q:'4a4a5a',c:'7fd8ff',g:'f2c544',j:'b8862a',w:'8b5a2b',v:'5e3a1a',r:'d9452b',e:'8e2a2a',Y:'ffe94d'};
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
const near=h=>{let b,bd=1e9;for(const [k,v] of Object.entries(J.palette)){const d=Math.hypot(...rgb(h).map((x,i)=>x-rgb(v)[i]));if(d<bd){bd=d;b=k;}}return b;};
for(const [id,s] of Object.entries(P))J.icons[id]=s.trim().split('\n').map(r=>[...r].map(ch=>ch==='.'?'.':near(v2[ch])).join(''));
// hand fixes after the automatic pass
const fix=(id,y,row)=>{if(row.length!==16)throw new Error(id+' row '+y);J.icons[id][y]=row;};
// user note (session 72): a detail that should sit in the middle must sit in the middle
for(const y of [7,8])fix('necro_crown',y,'.oxssxxssxxssxo.'); // three 2x2 gems, evenly spaced
fix('metronome',9,'...oggccccggo...');
fix('mourning_bell',5,'....oPlllllo....');
fix('soul_lantern',10,'...ojQmiimQjo...');fix('soul_lantern',11,'...ojQmmmmQjo...');
fix('ghastly_fire',6,'..oqoqqAAqqoqo..');
fix('frozen_demon_head',6,'.oaieeeeeeeeiao.');
fix('plague_flask',12,'..odststtstsdo..');
// user note: a red cross on white is the protected Red Cross emblem -> the aid kit's cross is green
for(let y=6;y<=11;y++)fix('aid_kit',y,J.icons.aid_kit[y].replace(/b/g,'s'));
// user note: low contrast (bright green on the yellow bell). Swap one colour for a stronger one already in the set.
const L=(hex)=>Object.entries(J.palette).find(([,v])=>v===hex)[0];
const recolour=(id,from,to,y0=0,y1=15)=>{for(let y=y0;y<=y1;y++)J.icons[id][y]=J.icons[id][y].split(L(from)).join(L(to));};
recolour('mourning_bell','5ddf6a','2f7a3a',5,10); // dark green cross on the gold bell (the clapper stays bright)
recolour('martyrs_shield','c8ccd6','8c909c');      // darker steel panels inside the gold rim
recolour('frozen_thunderbolt','7fd8ff','3b8ee0'); // deeper blue ice behind the yellow bolt
// drop unused palette letters
const used=new Set(Object.values(J.icons).flatMap(g=>g.flatMap(r=>[...r])));for(const k of Object.keys(J.palette))if(!used.has(k))delete J.palette[k];
// NEW drawings the user marked OK on the review page (round 4) replace the polished old drawing
const PICKED=['fire_bombs','bandage_roll','hunters_badge','bone_charm','chill_band','conquerors_flag','echo_rune','frost_charm','frozen_thunderbolt','guardians_banner','rusty_nails','thousand_cuts','executioners_axe','feather_boots','shield_totem','excalibur','emergency_buckler','gargoyle_idol','life_crystal','provokers_horn','quick_gloves','second_wind_flask','sharpest_blade','spirit_axe','sweeping_strap','whetstone'];
for(const id of PICKED)J.icons[id]=grid16(NEW[id]);
// the 6 former style v2 icons: back to the old drawing (user, round 10); their v2 maps go away
for(const[id,rows]of Object.entries(OLD6))J.icons[id]=centre16(rows);
for(const id of[...Object.keys(OLD6),'fire_bombs'])delete st.maps[id];
st.polishPalette={_about:"letter -> colour for the `polished` icons (the OLD colours, near-identical ones merged). 'o' = the outline. Its own letters, not the style v2 `palette`.",...J.palette};
st.polished={_about:"OLD icons, polished (session 72, the user's pick over style v2): the same drawing as a FULL 16x16 letter map (outline and shading typed, nothing added by rule), exactly centred. First pass by docs/proposals/icon-polish/auto-polish.mjs, then fixed by hand here.",...J.icons};
fs.writeFileSync(R+'scripts/art/item-icon-maps.json',JSON.stringify(st,null,1)+'\n');
console.log(Object.keys(J.icons).length,'polished,',Object.keys(J.palette).length,'colours');
