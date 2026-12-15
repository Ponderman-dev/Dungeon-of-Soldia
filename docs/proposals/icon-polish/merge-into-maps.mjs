import fs from 'node:fs';
const R=new URL('../../../', import.meta.url).pathname; // usage: node docs/proposals/icon-polish/merge-into-maps.mjs <auto.json> (REPLACES every polished map: hand edits made in item-icon-maps.json are lost, add them as fix() lines here)
const J=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const st=JSON.parse(fs.readFileSync(R+'scripts/art/item-icon-maps.json','utf8'));
const {P}=await import(R+'docs/proposals/icon-polish/samples.mjs');
const v2={...st.palette,o:st.outline,p:'c8ccd6',s:'c8ccd6',S:'ffffff',k:'8c909c',z:'8c909c',q:'4a4a5a',c:'7fd8ff',g:'f2c544',j:'b8862a',w:'8b5a2b',v:'5e3a1a',r:'d9452b',e:'8e2a2a',Y:'ffe94d'};
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
const near=h=>{let b,bd=1e9;for(const [k,v] of Object.entries(J.palette)){const d=Math.hypot(...rgb(h).map((x,i)=>x-rgb(v)[i]));if(d<bd){bd=d;b=k;}}return b;};
for(const [id,s] of Object.entries(P))J.icons[id]=s.trim().split('\n').map(r=>[...r].map(ch=>ch==='.'?'.':near(v2[ch])).join(''));
// hand fixes after the automatic pass
const fix=(id,y,row)=>{if(row.length!==16)throw new Error(id);J.icons[id][y]=row;};
fix('quick_gloves',1,'......oo.o.o....');fix('quick_gloves',2,'.....orrororo...');
// drop unused palette letters
const used=new Set(Object.values(J.icons).flatMap(g=>g.flatMap(r=>[...r])));for(const k of Object.keys(J.palette))if(!used.has(k))delete J.palette[k];
st.polishPalette={_about:"letter -> colour for the `polished` icons (the OLD colours, near-identical ones merged). 'o' = the outline. Its own letters, not the style v2 `palette`.",...J.palette};
st.polished={_about:"OLD icons, polished (session 72, the user's pick over style v2): the same drawing as a FULL 16x16 letter map (outline and shading typed, nothing added by rule), exactly centred. First pass by docs/proposals/icon-polish/auto-polish.mjs, then fixed by hand here.",...J.icons};
fs.writeFileSync(R+'scripts/art/item-icon-maps.json',JSON.stringify(st,null,1)+'\n');
console.log(Object.keys(J.icons).length,'polished,',Object.keys(J.palette).length,'colours');
