const S=require('../src/sim.js'),assert=require('node:assert/strict');
function audit(){
 let all=new Set(),w=S.w;
 let net=0;
 for(let t of w.tribes){
  const founders=[20,18,24,16][t.id]||0;
  net+=t.arrivals-t.departures;
  assert.equal(t.ids.length,founders+t.births-t.deaths+t.arrivals-t.departures);

  for(let k of Object.keys(S.resources))assert.ok(Number.isFinite(t[k])&&t[k]>=0,[S.date(),t.name,k,t[k]].join());
  for(let f of Object.values(t.houses))assert.ok(f.food>=-1e-8&&Number.isFinite(f.food));
  if(t.leader)assert.ok(t.ids.includes(t.leader));
  for(let p of S.folk(t)){
   assert.ok(!all.has(p.id));all.add(p.id);
   assert.equal(p.tribe,t.id);assert.ok(t.houses[p.h]);assert.ok(!p.death);
   for(let k of ['health','energy','mood','trust','full'])assert.ok(p[k]>=0&&p[k]<=100,[k,p.id,p[k]].join());
   if(S.age(p)<14)assert.ok(['infant','play','learn','rest'].includes(p.job));
   if(p.carrying)assert.equal(S.get(p.carrying).carriedBy,p.id);
   if(p.carriedBy)assert.ok(!p.caredBy&&S.get(p.carriedBy).carrying===p.id);
   if(p.spouse){
    const spouse=S.get(p.spouse);
    assert.equal(spouse.spouse,p.id);
    assert.equal(spouse.tribe,p.tribe);
    assert.equal(spouse.h,p.h);
    assert.ok(S.age(p)>=18);
    const ancestors=x=>[x.id,...x.parents,...x.parents.flatMap(y=>S.get(y).parents)];
    assert.ok(ancestors(p).every(id=>!ancestors(spouse).includes(id)))
   }
   if(p.gest)assert.ok(p.father&&p.sex&&S.age(p)>=18);
   assert.ok(p.mem.length&&p.mem.length<=14)
  }
 }
 assert.equal(net,0);
 assert.equal(all.size,Object.values(w.people).filter(p=>!p.death).length);
}
function run(n){for(let i=0;i<n;i++)S.tick()}
let w=S.start(),t=S.home();
assert.equal(t.ids.length,20);assert.equal(Object.keys(t.houses).length,10);
assert.ok(S.folk(t).every(p=>p.spouse));audit();
assert.ok(S.build('store'));assert.equal(t.wood,26);assert.equal(t.stone,18);assert.ok(!S.build('hut'));S.cancel();assert.equal(t.wood,54.5);
let u=w.tribes[1],old=t.food+u.food;
assert.equal(S.action('buy',1),'');assert.equal(t.food+u.food,old);assert.ok(S.action('sell',1));
run(65);
let snapshot=JSON.stringify(w);run(180);let after=JSON.stringify(S.w);S.load(JSON.parse(snapshot));run(180);assert.ok(after===JSON.stringify(S.w));
let choices=[];
for(let i=0;i<3;i++){
 w=S.start();S.decide(i);run(75);
 let s=S.summary();choices.push([Math.round(s.privateFood),Math.round(S.home().food),Math.round(s.trust)])
}
console.log('household/public/trust by opening decision',choices);
assert.ok(choices[2][0]>choices[0][0]&&choices[0][0]>choices[1][0]);
w=S.start();t=S.home();S.decide(1);w.nextEvent=1000;S.get(1).lastShare=1;w.nextEvent=1;S.tick();assert.equal(w.event.k,'stash');let who=S.get(w.event.who),prior=who.trust;S.decide(1);assert.ok(who.trust<prior);assert.match(who.mem[0][1],/余粮/);
S.get(3).full=5;w.nextEvent=2;S.tick();assert.equal(w.event.k,'aid');let food=t.food;S.decide(0);assert.equal(t.food,food-8);
console.log('decisions, determinism, trade and construction OK');
for(let seed of [887131,23433,98245]){
 w=S.start(seed);t=S.home();let jobs=new Set(),events=new Set(),leaders=new Set(),seasons=new Set();
 for(let d=0;d<36000&&!w.ended;d++){
  if(d%30===0){
   audit();
   for(let k of [t.ids.length+3>S.beds(t)?'hut':'store','store','net','field','well','herb','hall','shop','ditch','wall'])if(S.build(k))break;
   if(d%180===0&&seed!==887131){S.policy('rule',d/180%3);S.policy('focus',d/180%4);S.policy('wild',d/180%3);S.policy('share',d/180%3)}
  }
  if(w.event){events.add(w.event.k);S.delegate()}
  if(d%360===0)leaders.add(t.leader);
  S.tick();seasons.add(S.season());
  if(d%5===0)for(let id of t.ids)jobs.add(S.get(id).job);
 }
 audit();
 let gen=p=>p.parents.length?1+Math.max(...p.parents.map(id=>gen(S.get(id)))):1;
 let maxGen=Math.max(...Object.values(w.people).filter(p=>!p.tribe).map(gen));
 assert.ok(t.births>0&&t.deaths>0&&leaders.size>1&&maxGen>=3&&jobs.size>=11&&seasons.size===4&&events.size>=9);
 assert.ok(w.tribes.slice(1).some(a=>a.births&&a.deaths));
 if(seed===887131)assert.ok(w.day===36000&&t.b.field&&t.b.hall);
 console.log({seed,years:S.year()-1,maxGen,leaders:leaders.size,events:events.size,pop:t.ids.length,jobs:jobs.size,stage:S.stage(t)})
}
