const S=require('../src/sim.js'),assert=require('node:assert/strict');
const preview=require('../src/outlook.js');
for(const seed of [887131,100,900,111]){
 let expected,w=S.start(seed),t=S.home(),pledges=0,kept=0,changes=0,high=20,voters=new Set(),sites={},events={};
 w.auto=w.manage=true;
 for(let i=0;i<36000&&!w.ended;i++){
  let promise=w.promises[0],leader=t.leader;
  S.tick();
  if(promise!==w.promises[0]){
   let q=w.promises[0];
   pledges++;if(q.ok){kept++;if(S.society.sites[q.kind])sites[q.kind]??=S.year()}voters.add(q.who);events[q.kind]=(events[q.kind]||0)+1
  }
  high=Math.max(high,t.ids.length);if(leader!==t.leader)changes++;
  if(w.day%360===0){
   let stats=S.summary();assert.ok(stats.ps.length===new Set(t.ids).size&&Number.isFinite(stats.days)&&stats.days>=0);
   assert.ok(t.food>=0&&t.wood>=0&&t.stone>=0);
   for(let p of S.folk(t))assert.ok(p.tribe===0&&t.houses[p.h]&&p.death==null)
  }
  if(w.day===360*5){
   const before=JSON.stringify(w),future=preview(S,'assembly');
   assert.ok(before===JSON.stringify(w));S.load(JSON.parse(before));w=S.w;t=S.home();
   assert.ok(w.auto&&w.manage);expected={pop:future.pop,days:future.food,trust:future.trust}
  }
  if(w.day===360*6){
   assert.deepEqual({pop:t.ids.length,days:S.summary().days,trust:Math.round(S.summary().trust)},expected);
  }
 }
 console.log({seed,years:w.day/360,stage:S.stage(t),pop:t.ids.length,births:t.births,deaths:t.deaths,arrivals:t.arrivals,departures:t.departures,high,pledges,kept,changes,proposers:voters.size,care:t.careTotal,foodGiven:Math.floor(t.giftTotal),sites,events});
 assert.equal(t.ids.length,20+t.births-t.deaths+t.arrivals-t.departures);
 assert.ok(pledges>1&&kept>0)
}
