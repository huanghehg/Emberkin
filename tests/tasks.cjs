const assert=require('node:assert/strict'),S=require('../src/sim.js'),preview=require('../src/outlook.js');
const J=S.tasks,run=d=>{for(let i=0;i<d;i++)S.tick()},snap=()=>JSON.stringify(S.w);
let w=S.start(),t=S.home();
assert.equal(J.current(),'share');
const first=snap();
preview(S,'assembly');assert.equal(snap(),first);
assert.ok(J.valid(w.journey));assert.ok(!J.valid({since:0,done:{madeup:{day:2}}}));
S.decide(0);assert.equal(J.current(),'pledge');
assert.equal(w.journey.done.share.day,0);
run(18);assert.equal(w.event.plans[0].kind,'depot');
const vote=snap();
S.decide(2);run(55);assert.equal(J.current(),'pledge');
S.load(JSON.parse(vote));S.decide(0);run(45);
assert.equal(S.w.promises[0].ok,false);assert.equal(J.current(),'pledge');
S.load(JSON.parse(vote));S.decide(1);S.policy('share',0);run(30);
assert.equal(J.current(),'spring');assert.equal(S.w.journey.done.depot,undefined);
S.load(JSON.parse(vote));S.decide(0);assert.ok(S.build('store'));S.policy('focus',2);run(12);
let save=snap();assert.equal(J.current(),'pledge');
run(2);let after=snap();
assert.equal(S.w.journey.done.depot.day,32);
assert.equal(S.w.journey.done.pledge.day,32);assert.equal(J.current(),'spring');
S.load(JSON.parse(save));run(2);assert.equal(snap(),after);
let legacy=JSON.parse(snap());delete legacy.journey;S.load(legacy);
assert.equal(J.current(),'spring');assert.equal(S.w.journey.done.share.day,0);
assert.ok(S.w.journey.done.depot);assert.equal(S.w.journey.since,32);
assert.equal(S.society.introduction(1,2),'');assert.ok(S.w.journey.done.pair);
S.w.tribes[1].relation=90;
assert.equal(S.action('ally',1),'');assert.ok(S.w.journey.done.ally);
run(91);assert.equal(S.w.journey.done.pair.day,32);
S.load(JSON.parse(after));t=S.home();t.b.net=1;
t.food=59.99*S.summary().need;J.check();assert.ok(!S.w.journey.done.crop);
t.food=60*S.summary().need;J.check();assert.ok(S.w.journey.done.crop);
w=S.start();w.auto=w.manage=true;
// Construct a field as soon as the gatherers have mastered saving seed.
for(let i=0;i<7200&&J.current()!=='complete';i++){
 S.tick();
 if(i%30===0&&!S.home().b.field&&!S.home().project)S.build('field')
}
assert.equal(J.current(),'complete');
const d=w.journey.done;assert.ok(d.crop.day<d.spring.day);
assert.ok(d.nurse&&d.skill&&d.adult);
assert.ok(d.adult.day>=S.get(d.adult.who).born+18*360);
assert.ok(d.skill.day>=S.get(d.skill.who).born+6*360);
let day=w.day;run(5);assert.equal(w.day,day+5);
console.log('Opening, retry, two pledges, optional tasks, legacy records, autumn/fishing routes and all six chapters passed');
