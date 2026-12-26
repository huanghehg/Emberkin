const assert=require('node:assert/strict'),S=require('../src/sim.js'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),preview=require('../src/outlook.js');
let C=S.society,w=S.start();
function sim(n){for(let i=0;i<n;i++)S.tick()}
function round(n){return Math.round(n)}
function fromOld(){
 const archive=fs.readFileSync(path.resolve(__dirname,'../版本/薪火-初版.html'),'utf8');
 const code=archive.split('<script>').find(chunk=>chunk.includes('const Sim=')).split('</script>')[0];
 return vm.runInNewContext(code+'\nSim;');
}
const v1=fromOld();
function oldSave(){return JSON.parse(JSON.stringify(v1.w))}
v1.start();S.load(oldSave());
assert.equal(S.w.event.poll.votes.length,20);
v1.decide(0);for(let i=0;i<192;i++)v1.tick();
let old=oldSave();S.load(old);
assert.ok(old.event.poll.votes.length>=19);
S.delegate();sim(40);
assert.ok(S.home().ids.length>=18);
const fixture=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/valley.json'),'utf8'));
S.load(fixture);assert.equal(S.year(),57);assert.equal(S.home().ids.length,112);
sim(25);assert.ok(S.w.event);console.log('migrated legacy start, old event and year 57');
w=S.start();
const base=JSON.stringify(w);const routes=['assembly','communal','private'].map(k=>preview(S,k));
assert.equal(JSON.stringify(S.w),base);assert.equal(S.w,w);
assert.ok(routes.every(r=>r.days===360&&r.range.length===36));
assert.deepEqual(preview(S,'assembly'),routes[0]);
console.table(routes.map(r=>({route:r.label,pop:r.pop,trust:r.trust,days:r.food,private:r.privateFood,gift:r.shares,care:r.care})));
let weatherA;
for(let pick=0;pick<3;pick++){
 w=S.start();S.decide(pick);let pattern=[];
 for(let i=0;i<360;i++){S.tick();pattern.push([w.weather,w.temp])}
 if(!pick)weatherA=pattern;else assert.deepEqual(pattern,weatherA)
}
console.log('identical climate during the first year across policies');
function branch(i,act){
 w=S.start();
 S.decide(0);sim(18);let e=w.event;
 assert.ok(e.k==='council'&&e.plans.length===2);
 assert.deepEqual(e.plans.map(p=>p.kind),['depot','fair']);assert.equal(e.poll.counts.reduce((a,b)=>a+b,0),e.poll.votes.length);
 let id=e.plans[i].who;
 S.decide(i);
 if(act){if(i)S.policy('share',0);else assert.ok(S.build('store'))}
 sim(9);
 let snapshot=JSON.stringify(w);
 sim(36);let after=JSON.stringify(w);
 S.load(JSON.parse(snapshot));sim(36);
 assert.ok(JSON.stringify(S.w)===after,'loading a pledge must preserve the next 36 days');
 let q=S.w.promises[0];
 assert.equal(q.ok,!!act);
 assert.ok(S.get(id).mem.some(([,m])=>m.includes('兑现')));
 return {title:q.title,ok:q.ok,result:q.why,trust:S.summary().trust}
}
let bs=[branch(0,false),branch(0,true),branch(1,false),branch(1,true)];
assert.ok(bs[0].trust+5<bs[1].trust&&bs[2].trust+5<bs[3].trust);console.table(bs.map(b=>({...b,trust:round(b.trust)})));
w=S.start();let t=S.home();
let before=t.food,own=t.houses[1].food;
assert.equal(C.introduction(1,2),'');assert.equal(t.food,before-12);assert.ok(C.introduction(1,3));assert.equal(t.food,before-12);
assert.equal(C.grant(1),'');assert.equal(t.food,before-20);assert.equal(t.houses[1].food,own+8);assert.ok(C.grant(1));
const reserves=()=>S.summary().privateFood;
t.houses[1].food=24;t.houses[2].food=0;
let a=reserves();C.exchanges(t,S.folk(t));assert.ok(Math.abs(reserves()-a)<.001);assert.ok(C.ties(t,1,2).send>0);
sim(90);assert.ok(!C.paired(t,1,2));
w=S.start();t=S.home();
for(let p of S.folk(t))p.job='rest';
let worker=S.get(1),sick=S.get(3);worker.job='care';sick.sick=10;
C.careDay(t,S.folk(t));assert.equal(sick.caredBy,worker.id);assert.equal(worker.caringFor,sick.id);assert.equal(C.ties(t,1,2).care,1);
w.day=115;t.b.field=1;t.crop=1000;before=t.food;
let e=S.earlyHarvest(t,true);assert.ok(e.gained<e.cut);assert.equal(S.earlyHarvest(),'');assert.equal(Math.floor(t.food-before),e.gained);assert.equal(t.crop,1000-e.cut);assert.ok(t.crop>=500);
let wood=t.wood;t.food=500;w.tribes[1].wood=150;assert.equal(S.action('timber',1),'');assert.equal(t.wood,wood+32);assert.equal(t.food,428);assert.equal(w.tribes[1].wood,118);
console.log('pairing, reciprocity, conservation, care, spring/summer reserve, timber trade OK')

// A normal year with both authorities enabled matches the unmodified assembly preview.
w=S.start();w.manage=true;w.auto=true;sim(360);
let a0=routes[0],end=S.summary();
assert.deepEqual([end.ps.length,Math.round(end.trust),end.days,Math.floor(end.privateFood),Math.floor(S.home().food),Math.round(S.home().giftTotal),S.home().careTotal],[a0.pop,a0.trust,a0.food,a0.privateFood,a0.publicFood,a0.shares,a0.care]);
let fulfilled=w.promises.find(q=>q.kind==='fair');
assert.ok(fulfilled.ok&&fulfilled.before.days<2&&fulfilled.after.days>=2&&fulfilled.after.trust>fulfilled.before.trust);
assert.ok(S.home().b.store&&w.promises.find(q=>q.kind==='depot').ok);
console.log('full autonomy matches preview, stores built, private food and trust before/after',fulfilled.before,fulfilled.after);
w=S.start();w.auto=true;sim(20);assert.equal(S.home().pol.share,1);assert.ok(!w.manage);
w.manage=true;sim(1);assert.equal(S.home().pol.share,0);S.policy('share',1);sim(1);assert.equal(S.home().pol.share,1);
w=S.start();S.decide(0);sim(18);S.decide(0);w.manage=true;
t=S.home();t.wood=0;sim(1);assert.equal(t.project,null);t.wood=80;sim(1);assert.equal(t.project.k,'store');sim(42);assert.ok(t.b.store);
console.log('mandates independent, manual policy retained, construction resumes once affordable');

// Verify the exact two histories displayed in the companion clip.
for (let change of [false,true]){
 w=S.start();S.decide(0);sim(18);
 const choices=new Map(w.event.poll.votes.map(a=>[S.get(a.id).name,a.i]));
 assert.deepEqual(w.event.poll.counts,[7,13,0]);
 assert.equal(S.get(S.get(5).spouse).name,'南枝');
 assert.deepEqual(['砾石','南枝','禾音','岩松','阿沅'].map(n=>choices.get(n)),[1,0,0,1,1]);
 S.decide(1);if(change)S.policy('share',0);sim(45);
 let p=S.get(5),t=S.home();
 assert.equal(S.date(),'1年春 64日');
 assert.deepEqual([S.society.group(t).get(p.h).days.toFixed(1),Math.round(p.trust),Math.round(S.summary().trust)],change?['10.1',77,75]:['0.5',56,59]);
 if(change)assert.ok(t.exchanges.some(x=>x.day===20&&S.get(x.from).name==='禾音'&&S.get(x.to).name==='岩松'&&x.food.toFixed(1)==='0.8'));
 else assert.ok(t.exchanges.some(x=>S.get(x.from).name==='星萤'&&S.get(x.to).name==='砾石'&&x.food.toFixed(1)==='1.8'));
}
console.log('replay votes, food transfers, memory and day 64 comparison OK');
