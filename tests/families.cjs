'use strict';
const assert=require('node:assert/strict');
const S=require('../src/sim.js'),forecast=require('../src/outlook.js'),F=S.families;
let w,t,mother,father;
function start(){
 w=S.start();t=S.home();mother=S.get(2);father=S.get(1)
}
function deliver(){
 mother.gest=w.day+1;mother.father=father.id;
 S.tick();return S.get(mother.youngest)
}
start();
const chance=()=>F.outlook(t,mother,60).chance,base=chance();
assert.ok(base>0);
assert.equal(F.outlook(t,father,60).chance,base);
const initial=JSON.stringify(w);
for(const [p,k,v] of [[father,'sick',1],[mother,'health',20],[father,'full',48],[father,'spouse',0],[mother,'grief',5],[father,'born',-17*360],[mother,'born',-17*360],[father,'tribe',1],[mother,'h',2]]){
 const old=p[k];p[k]=v;assert.equal(chance(),0,k);p[k]=old
}
assert.equal(initial,JSON.stringify(w));
assert.ok(F.outlook(t,mother,6).chance<base);
const house=t.houses[mother.h];
house.strain=.8;assert.ok(chance()<base);house.strain=0;
house.help=.6;assert.ok(chance()>base);house.help=0;
house.short=7;assert.ok(chance()<base);house.short=0;
F.rememberSeason(t,1);assert.ok(chance()<base);t.scarcity=0;
t.shelter/=2;assert.ok(chance()<base);t.shelter*=2;
// Equal living conditions in a larger camp must yield the same chance.
const extra={...t,ids:[...t.ids,...w.tribes[1].ids,...w.tribes[2].ids.slice(0,2)],shelter:t.shelter*2};
assert.equal(F.outlook(extra,mother,60).chance,base);
console.log('Both partners, food security, crowding, shared care and scale independence OK');

start();
mother.gest=224;mother.father=1;assert.equal(S.demand(mother),1);
mother.gest=180;assert.equal(S.demand(mother),1.16);assert.equal(chance(),0);
const child=deliver();
assert.equal(t.births,1);assert.deepEqual(child.parents,[2,1]);assert.equal(child.h,mother.h);
assert.equal(mother.gest,0);assert.equal(mother.lastBirth,w.day);assert.ok(mother.cool>=w.day+360);
assert.equal(S.demand(mother),1.18);assert.equal(S.demand(child),.35);
assert.equal(S.demand(father),1);assert.equal(chance(),0);assert.equal(F.ageText(child),'出生当天');
assert.ok(F.dependents(t,father).includes(child));
const save=JSON.stringify(w),older=JSON.parse(save);
delete older.people[2].lastBirth;delete older.people[2].youngest;
for(const u of older.tribes){delete u.arrivals;delete u.departures;delete u.flowSince}
S.load(older);assert.equal(S.home().flowSince,1);assert.equal(S.home().arrivals,0);
assert.equal(F.nursing(S.get(2)).id,child.id);assert.equal(S.demand(S.get(2)),1.18);
S.load(w);assert.equal(JSON.stringify(w),save);
for(let i=0;i<29;i++){
 S.tick();assert.equal(mother.job,'rest');assert.ok(F.recovering(mother));assert.equal(child.job,'infant');
 assert.equal(chance(),0)
}
S.tick();assert.ok(!F.recovering(mother));assert.equal(F.ageText(child),'1 个月');
const snapshot=JSON.stringify(w),next=forecast(S,'assembly');
assert.equal(next.pop,next.startPop+next.births-next.deaths+next.arrivals-next.departures);
assert.equal(snapshot,JSON.stringify(w));
w.day=mother.cool;father.health=mother.health=90;father.full=mother.full=99;
father.sick=mother.sick=0;const nursing=chance();assert.ok(nursing>0);
w.day=child.born+720;assert.equal(F.nursing(mother),null);assert.equal(S.demand(mother),1);assert.ok(chance()>nursing);
console.log('Birth, recovery, food needs, spacing, save migration and forecast accounting OK');

start();
const infant=deliver(),neighbor=S.get(3),ps=S.folk(t),h=t.houses[infant.h];
for(const p of ps){p.job='rest';p.sick=0}
neighbor.job='care';
S.society.careDay(t,ps);F.childcare(t,ps);
assert.equal(infant.caredBy,neighbor.id);assert.equal(neighbor.caringFor,infant.id);
assert.ok(h.help>0&&!infant.carriedBy);
neighbor.job='rest';father.energy=77;
S.society.careDay(t,ps);F.childcare(t,ps);
assert.equal(infant.carriedBy,father.id);assert.equal(father.carrying,infant.id);
assert.ok(father.energy<77&&h.strain>0);
father.sick=2;const health=infant.health;
S.society.careDay(t,ps);F.childcare(t,ps);
assert.ok(!infant.caredBy&&!infant.carriedBy&&infant.health<health);
father.sick=0;infant.born=w.day-3*360;F.childcare(t,ps);
assert.ok(!father.carrying&&!infant.carriedBy);
console.log('Dedicated caregiver, double duty, care gap and aging out OK');

start();
const u=w.tribes[1],movers=S.folk(u).slice(0,2);
const before=F.destination(t,movers);
assert.equal(before.room,0);assert.ok(before.days<t.food/S.summary(t).need);
assert.ok(!F.petition(u,t));u.shelter=10;t.food=1200;
const guest=F.petition(u,t);assert.equal(guest.h,movers[0].h);
const stock=()=>w.tribes.reduce((sum,a)=>sum+a.food+S.summary(a).privateFood,0);
const reserves=stock();
w.event={k:'visitor',title:'来客',guest:guest.h,u:u.id,choices:[['接纳','','food',24],['送药'],['婉拒']]};
S.decide(0);
assert.ok(movers.every(p=>p.tribe===0&&p.h===movers[0].h));
assert.equal(t.arrivals,2);assert.equal(u.departures,2);assert.ok(Math.abs(stock()-reserves+24)<1e-8);
console.log('Visitor identity, household transfer, food and migration counters OK');

// The same two adults choose opposite settlements when the available space is reversed.
for(const dest of [0,1]){
 start();
 const baby=deliver(),neighbor=w.tribes[1],partner=S.get(neighbor.ids[0]);
 for(const p of [mother,partner]){
  const former=S.get(p.spouse);former.spouse=0;former.born=-55*360;p.spouse=0
 }
 w.day=179;w.auto=true;neighbor.relation=70;
 for(const u of w.tribes.slice(2))u.relation=0;
 for(const u of [t,neighbor]){u.shelter=u.id===dest?40:16;u.food=1500}
 S.tick();
 assert.equal(mother.spouse,partner.id);assert.equal(partner.spouse,mother.id);
 for(const p of [mother,partner,baby]){assert.equal(p.tribe,dest);assert.equal(p.h,mother.h)}
 assert.deepEqual([t.arrivals,t.departures],dest?[0,2]:[1,0])
}
console.log('Marriage in either direction with a dependent child OK');
