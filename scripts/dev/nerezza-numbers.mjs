// NEREZZA'S NUMBERS (floor 180, before her fight exists): what the saved ready squads (boss-squads.json, floors 120-160) do there.
// node scripts/dev/nerezza-numbers.mjs dummy = damage per second on a boss that does nothing; rows = how fast sets of creatures fall; fight = phase 1 as it is in the game. Seconds each.
import fs from 'node:fs';
const R=new URL('../../',import.meta.url).pathname;
const {seeded,DATA}=await import(R+'scripts/tests/smartbot.mjs');
const {dressSquad}=await import(R+'src/systems/resurrection.js');
const B=(await import(R+'src/systems/BattleState.js')).default;
const SQ=JSON.parse(fs.readFileSync(R+'scripts/dev/boss-squads.json')).filter(s=>s.floor>=120);
const start=Date.now();
function mk(sq,defs,seed,ids,floor=180){const rng=seeded(seed);
 const s=new B({heroDefs:sq.heroes.map(h=>DATA.heroes.find(d=>d.id===h.id)),enemyDefs:defs,itemDefs:DATA.itemDefs,skillDefs:DATA.skillDefs,minionDefs:DATA.minionDefs,statusDefs:DATA.statusDefs,rules:DATA.rules,leveling:DATA.leveling,damageTypes:DATA.damageTypes,rng});
 dressSquad(s,sq.heroes);s.heroes.forEach(h=>{h.hp=h.maxHp});s.refreshStats();s.spawnEnemies(ids,floor);s.placeLines();s.startFloor();return s}
function step(s){s.update(50);if(!s.focusUnit){const l=s.enemies.filter(e=>e.alive&&!s.untargetable(e));if(l.length)s.setFocus(l.reduce((a,b)=>b.hp<a.hp?b:a).uid)}for(const h of s.heroes)for(let i=0;i<h.skills.length;i++)s.castSkill(h.uid,i)}
const med=a=>{a=[...a].sort((x,y)=>x-y);return [.1,.25,.5,.75,.9].map(q=>Math.round(a[Math.floor(q*(a.length-1))]))};
const mode=process.argv[2];
if(mode==='dummy')for(const d of [15,40]){const defs=structuredClone(DATA.enemyDefs);const {abilities,mirror,...m}=defs.sela;defs.dum={...m,weak:[],resists:[],stats:{health:1e6,attack:0.001,defense:d,resist:d,attackEfficiency:50}};
 const by={};const hp=[];let sc;for(const sq of SQ){const s=mk(sq,defs,7,['dum']);const b=s.enemies[0];sc=[b.maxHp/1e6,b.attack/0.001];hp.push(...s.heroes.map(h=>h.maxHp));for(let t=0;t<4000;t+=50)step(s);const h0=b.hp;for(let t=0;t<20000;t+=50)step(s);(by[sq.floor]??=[]).push((h0-b.hp)/20)}
 console.log('def',d,'boss scale hp x atk x',sc);for(const f in by)console.log(' squads',f,'dps 10/25/50/75/90%',med(by[f]));console.log(' all',med(Object.values(by).flat()),'hero hp',med(hp))}
else if(mode==='rows'){const sets={A:[['crab',4],['horse',2]],B:[['crab',4],['horse',2],['reefShark',1],['harpooner',1]],C:[['crab',4],['horse',4],['siren',1],['deepAngler',1],['lanternJelly',2]]};
 for(const [hpc,apc] of [[1,.4],[2,.4],[3,.4]])for(const [n,l] of Object.entries(sets)){const defs=structuredClone(DATA.enemyDefs);
 const mk0=(o,h,a,x)=>({...o,sting:undefined,stats:{...o.stats,health:h,attack:a,evasion:0},...x});defs.crab=mk0(defs.lanternJelly,110,5,{name:'Crab',flying:false,hitType:undefined,weak:['electric']});defs.horse=mk0(defs.lanternJelly,70,5,{name:'Horse',damageType:'ranged',hitType:undefined,weak:['melee']});
 for(const k of ['reefShark','harpooner','siren','deepAngler','lanternJelly','crab','horse']){defs[k].stats.health*=hpc;defs[k].stats.attack*=apc}
 const ids=l.flatMap(([k,c])=>Array(c).fill(k)),T=[],left=[];let lost=0,info;for(const sq of SQ){const s=mk(sq,defs,7,ids);let t=0;info=[...new Set(s.enemies.map(e=>e.def.name+' hp '+Math.round(e.maxHp)))].join(', ');while(!s.allEnemiesDead()&&!s.allHeroesDead()&&t<60000){step(s);t+=50}if(s.allHeroesDead()||t>=60000)lost++;else{T.push(t/100);left.push(100*s.heroes.reduce((a,h)=>a+Math.max(0,h.hp),0)/s.heroes.reduce((a,h)=>a+h.maxHp,0))}}
 console.log('hp x',hpc,'atk x',apc,'set',n,'clear 0.1s',med(T),'lost',lost,'/15 hp left%',med(left),info)}}
// fight = the real phase 1 with every saved squad: when the first wave is cleared, the squad's health then, how it ends.
else if(mode==='fight'){for(const sq of SQ){const s=mk(sq,DATA.enemyDefs,11,['kraken']),b=s.enemies[0];const hp=()=>s.heroes.map(h=>h.alive?Math.round(100*h.hp/h.maxHp):0).join('/');
 let t=0,open=null,peak=0,log=[],arms=[0,0],by={},waves=0;const old=s.update.bind(s);s.update=(d)=>{const ev=old(d);for(const e of ev){if(e.type==='portalsUp')waves++;if(e.type==='tideOpen'){open??=t;log.push((t/1000).toFixed(0)+'s squad '+hp())}if(e.type==='armLand')arms[0]++;if(e.type==='death'&&e.unit.def.arm)arms[1]++;
  if(e.type==='attack'&&e.target.side==='hero'&&!e.target.minion&&!e.result.dodged)by[e.attacker.def.id||e.attacker.name]=(by[e.attacker.def.id||e.attacker.name]||0)+e.result.amount/e.target.maxHp*100;if(e.type==='death'&&e.unit.side==='hero'&&!e.unit.minion)log.push((t/1000).toFixed(0)+'s '+e.unit.def.id+' falls to '+(e.killer&&e.killer.name))}return ev};
 for(;t<300000&&!s.allEnemiesDead()&&!s.allHeroesDead();t+=50){step(s);if(t<40000)peak=Math.max(peak,s.tideCreatures(b).length)}
 console.log(sq.name,s.allHeroesDead()?'LOST':'WON',(t/1000).toFixed(0)+'s','her hp left',Math.round(100*b.hp/b.maxHp)+'%','waves',waves,'most at once',peak,'slams landed/arms',arms.join('/'),'|',log.join(', '),'|',Object.entries(by).map(([k,v])=>k+' '+Math.round(v)).join(' '))}
 const s=mk(SQ[0],DATA.enemyDefs,1,['kraken']);console.log('her health',s.enemies[0].maxHp,'attack',s.enemies[0].stats.attack);for(const id of new Set(DATA.enemyDefs.kraken.waves.list.concat('kraken_tentacle'))){const e=s.spawnEnemyUnit(id,s.enemies[0],[]);console.log(id,'health',e.maxHp,'attack',e.stats.attack)}}
console.log('secs',(Date.now()-start)/1000);
