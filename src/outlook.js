'use strict';
// Simulate in a separate snapshot. The controller and original RNG never advance.
function forecastYear(S,route){
 const original=S.w,world=JSON.parse(JSON.stringify(original));
 const t=world.tribes[0],day=world.day,startPop=t.ids.length,baseB=t.births,baseD=t.deaths,baseIn=t.arrivals||0,baseOut=t.departures||0;
 const results={route,day,startPop,range:[],log:[],spans:[],hungry:0,raw:0,spoiled:0,worst:Infinity};
 const names={communal:'共同入仓',private:'各户自留',assembly:'听大家的'};
 results.label=names[route];
 let phase=-1,preGrow=t.b.field,preStore=t.b.store,food=t.giftTotal||0,care=t.careTotal||0;
 function govern(){
  if(route==='assembly')return;
  let e=world.event;
  if(e){
   let pick=-1;
   if(e.k==='first')pick=route==='communal'?1:route==='private'?2:-1;
   if(e.k==='council')pick=e.plans.findIndex(a=>a.kind===(route==='communal'?'depot':'fair'));
   if(pick<0)S.delegate();else S.decide(pick)
  }
  if(world.day===day)S.policy('share',route==='communal'?2:0);
  S.carryOut(false);
 }
 try{
  S.load(world);
  // Use the live council path, including a vote on the very last day of the preview.
  world.auto=world.manage=route==='assembly';
  const before=S.summary(t);results.startTrust=Math.round(before.trust);results.startRations=before.days;
  let lastRow=world.logs[0];
  for(let i=0;i<360&&!world.ended;i++){
   if(phase!==Math.floor(i/90)){
    phase=Math.floor(i/90);
    results.spans.push({start:world.day,items:[]})
   }
   govern();S.tick();let s=S.summary(t);
   results.hungry+=s.starve;results.raw+=t.daily.in;results.spoiled+=t.daily.loss;
   results.worst=Math.min(results.worst,s.days);
   if(i%10===9||world.ended)results.range.push({date:S.date(),p:t.ids.length,d:s.days,trust:Math.round(s.trust)});
   if(world.logs[0]!==lastRow){
    let idx=world.logs.indexOf(lastRow);
    let logs=world.logs.slice(0,idx===-1?8:idx).reverse();
    results.spans[phase].items.push(...logs);
    lastRow=world.logs[0]
   }
   results.spans[phase].days=s.days;
  }
  for(let span of results.spans){
   let priority=l=>l.kind==='promise'&&!l.msg.startsWith('第 ')?10:l.kind==='death'?7:l.kind==='ties'?(l.msg.includes('上次')?9:5):l.kind==='life'?6:l.kind==='build'&&l.msg.includes('建成')?8:l.kind==='event'&&l.msg.includes('支持')?5:l.kind==='world'?5:1;
   let sorted=span.items.slice().sort((a,b)=>priority(b)-priority(a));
   let used=new Set();span.items=sorted.filter(l=>{
    if(used.has(l.kind))return false;used.add(l.kind);return true
   }).slice(0,3).sort((a,b)=>a.day-b.day)
  }
  let s=S.summary(t);
  return {...results,days:world.day-day,ended:world.ended,pop:t.ids.length,births:t.births-baseB,deaths:t.deaths-baseD,
   arrivals:t.arrivals-baseIn,departures:t.departures-baseOut,
   trust:Math.round(s.trust),shares:Math.round(t.giftTotal-food),care:t.careTotal-care,
   food:s.days,privateFood:Math.floor(s.privateFood),publicFood:Math.floor(t.food),farm:t.b.field-preGrow,store:t.b.store-preStore,
   promises:world.promises.filter(q=>q.done>day).map(q=>({name:q.title,ok:q.ok,why:q.why}))}
 }finally{S.load(original)}
}
if(typeof module!=='undefined'&&module.exports)module.exports=forecastYear;
