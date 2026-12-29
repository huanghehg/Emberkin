'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const S=require('../src/sim.js'),createVillageMotion=require('../src/motion.js');
// Use the game's actual work sites, huts and river without creating a browser.
let layout;
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../src/art.js'),'utf8'),{
 Sim:S,document:{createElement(){return {}}},createWorkArt(){},createVillageMotion(o){layout=o}
});
function roster(seed,varied){
 const w=S.start(seed,varied),ps=S.folk(S.home());
 assert.equal(ps.length,20);
 assert.equal(new Set(ps.map(p=>p.name)).size,20);
 assert.equal(new Set(ps.map(p=>p.job)).size,6);
 assert.ok(ps.every(p=>S.get(p.spouse).spouse===p.id));
 assert.equal(S.get(w.event.who).job,'hunt');
 return ps.map(p=>[p.name,p.job])
}
const basic=roster(),first=roster(1234),second=roster(3245);
assert.deepEqual(first,roster(1234));
assert.deepEqual(roster(1234,false),basic);
assert.notDeepEqual(first.map(p=>p[1]),second.map(p=>p[1]));
assert.notDeepEqual(first.map(p=>p[0]),second.map(p=>p[0]));
console.log('Distinct founders, repeatable openings and original seed compatibility OK');
function watch(seconds,speed){
 const motion=createVillageMotion(layout),t=S.home(),w=S.w,original=JSON.stringify(w);
 let prev=new Map(),walkers=new Set(),tenders=new Set(),goods=new Set(),stations=new Map(),lastDay=0,firstMove=Infinity,bridge=false;
 for(let ms=0;ms<=seconds*1000;ms+=50){
  let day=Math.floor(ms*speed/1000);
  while(lastDay<day){S.tick();lastDay++}
  const positions=motion.frame(t,S.folk(t),speed===1&&day>=16&&day<21,ms,speed>0);
  assert.equal(t.ids.length,positions.length);
  const occupied=new Set();
  for(let a of positions){
   const {p,x,y,job,cargo,moving,working}=a;
   assert.ok(Number.isFinite(x)&&Number.isFinite(y));
   let prevPos=prev.get(p.id);
   if(prevPos)assert.ok(Math.hypot(prevPos.x-x,prevPos.y-y)<=7,'teleport '+p.name);
   const water=Math.abs(x-layout.river(y))<layout.width(y)-1;
   if(water){
    if(Math.abs(y-235)<=6)bridge=true;
    else assert.ok(t.b.net&&y>=181&&y<=189&&x>=199,'off bridge '+p.name+' '+[x,y])
   }
   if(moving){firstMove=Math.min(firstMove,ms);walkers.add(p.id);if(cargo)goods.add(cargo)}
   if(working){
    if(!speed&&['farm','fish'].includes(job)){
     const slot=[job,x,y].join(',');
     assert.ok(!occupied.has(slot),'shared work position '+slot);
     occupied.add(slot)
    }
    if(job==='fire')tenders.add(p.id);
    if(!stations.has(p.id))stations.set(p.id,new Set());
    stations.get(p.id).add([x,y].join(','))
   }
  }
  prev=new Map(positions.map(a=>[a.p.id,a]))
 }
 if(!speed)assert.equal(JSON.stringify(w),original);
 return {walkers,tenders,goods,stations,firstMove,bridge}
}
S.start();
const opening=watch(30,0);
assert.equal(opening.walkers.size,20);
assert.ok(opening.firstMove<=1500);
assert.ok(opening.tenders.size>=2);
assert.ok(opening.stations.get(3).size>=2&&opening.stations.get(4).size>=2);
for(let k of ['fish','herb','wood','gather','stone'])assert.ok(opening.goods.has(k),k);
console.log('All 20 residents move, trade fire duty, carry goods and change stations without advancing the save');
for(let speed of [1,5,30,120]){
 const w=S.start();w.auto=w.manage=true;
 if(speed===5)S.build('store');
 let sample=watch(23,speed);
 assert.ok(sample.bridge&&sample.walkers.size>=15);
 console.log(speed+'x bridge and movement continuity OK')
}
S.load(JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/valley.json'),'utf8')));
const village=watch(30,0);
assert.equal(village.walkers.size,S.home().ids.length);
console.log('All 112 residents move in the established village, with separate fishing and farming spots');
