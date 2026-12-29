'use strict';
// Goals observe decisions and the daily simulation. They never draw random numbers,
// schedule events, distribute supplies or pause the world.
function createTasks({world,home,get,folk,age,summary,skills}){
 const chapters=[
  ['share','分粮','分好第一份猎物','让十户人家定下第一条分粮规矩。'],
  ['pledge','守约','兑现一次约定','听两家的提议，答应一件事并在期限内办到。'],
  ['spring','过冬','带着余粮迎春','春天第一天，全村无人挨饿，公私余粮合计够吃 10 天。'],
  ['crop','生计','养活下一代','收获第一批秋粮，或建捕鱼台并攒够 60 天公粮。'],
  ['skill','学艺','让手艺传下去','聚落里有一位满 6 岁的后辈掌握一门达到 20 点的手艺。'],
  ['adult','成人','把火种交给下一代','青溪有一位年满 18 岁的后辈，可以自己成家。']
 ];
 const sides={depot:'建一座高脚粮仓',pair:'让两户人家结伴',nurse:'帮新手父母搭把手',ally:'在河谷结个盟',hall:'盖起议事长屋'};
 const keys=[...chapters.map(c=>c[0]),...Object.keys(sides)];
 function mark(key,detail,who=0,day=world().day){
  const j=world().journey;
  if(!j.done[key])j.done[key]={day,detail,who}
 }
 function current(){
  const done=world().journey.done;
  return chapters.find(([key])=>!done[key])?.[0]||'complete'
 }
 function recordChoice(){
  const w=world(),v=w.reviews[0];
  if(!w.journey.done.share&&v&&v.title==='第一份猎物')mark('share','十户人家决定「'+v.choice+'」。',v.who,v.day)
 }
 const ability=p=>Math.max(...Object.values(p.skill));
 function children(t=home()){
  return folk(t).filter(p=>p.parents.length).sort((a,b)=>a.born-b.born)
 }
 function kin(t,done){
  if(done.skill&&done.adult)return;
  for(const id of t.ids){
   const p=get(id);
   if(!p.parents.length||age(p)<6)continue;
   if(!done.skill&&ability(p)>=20){
    const key=Object.keys(skills).find(k=>p.skill[k]===ability(p));
    mark('skill',p.name+'的'+skills[key]+'手艺达到 '+Math.floor(p.skill[key])+' 点。',id)
   }
   if(!done.adult&&age(p)>=18)mark('adult',p.name+'已满 18 岁。村里有了能独立成家的下一代。',id);
   if(done.skill&&done.adult)break
  }
 }
 function check(restoring=false){
  const w=world(),t=home(),done=w.journey.done;
  if(w.ended||!t.ids.length||Object.keys(done).length===keys.length)return;
  if(!done.pledge){
   const q=restoring?w.promises.slice().reverse().find(q=>q.ok):w.promises[0];
   if(q?.ok)mark('pledge','兑现了'+get(q.who).name+'提出的「'+q.title+'」。',q.who,q.done)
  }
  if(!done.spring&&w.day>0&&w.day%360===0){
   const s=summary(t);
   if(!s.starve&&s.days>=10)mark('spring',t.ids.length+' 人迎来春天，无人挨饿，余粮够吃 '+s.days+' 天。')
  }
  if(!done.crop&&t.harvest>0&&w.day%360>=180)mark('crop','族人从河滩田收回了第一批秋粮。');
  if(!done.crop&&t.b.net&&t.food>=summary(t).need*60)
   mark('crop','捕鱼台旁的粮篓装满了，公粮够全村吃 60 天。');
  if(!done.depot&&t.b.store)mark('depot','高脚粮仓建成，公粮受潮和腐坏的损失减少。');
  if(!done.hall&&t.b.hall)mark('hall','议事长屋建成，长者有了传授手艺的地方。');
  if(!done.pair){
   const pair=t.pairs.find(z=>z.end>w.day);
   if(pair){
    const a=t.ids.find(i=>get(i).h===pair.a),b=t.ids.find(i=>get(i).h===pair.b);
    if(a&&b)mark('pair',get(a).name+'家与'+get(b).name+'家结伴，约定相互照应。',a)
   }
  }
  if(!done.ally){
   const ally=w.tribes.find(u=>u.id&&u.ally);
   if(ally)mark('ally','和'+ally.name+'结成盟友，两地会在缺粮时相互支援。')
  }
  if(!done.nurse)for(const id of t.ids){
   const child=get(id),helper=get(child.caredBy);
   if(helper&&age(child)<3&&helper.h!==child.h){
    mark('nurse',helper.name+'放下自己的活，帮邻家照看了'+child.name+'。',child.id);break
   }
  }
  if(w.day>=2160)kin(t,done)
 }
 function init(){
  const w=world();
  if(w.journey)return;
  w.journey={since:w.day,done:{}};
  if(w.event?.k!=='first'){
   const v=w.reviews.find(r=>r.title==='第一份猎物');
   if(v)mark('share','十户人家决定「'+v.choice+'」。',v.who,v.day);
   else mark('share','接手聚落时，族人已经有了分粮规则。');
   const report=w.logs.find(l=>l.kind==='build'&&/^秋收结束，田地共收获 [1-9]/.test(l.msg));
   if(report)mark('crop',report.msg,0,report.day)
  }
  check(true)
 }
 function valid(j){
  if(j===undefined)return true;
  return !!j&&Number.isSafeInteger(j.since)&&j.since>=0&&!!j.done&&typeof j.done==='object'&&!Array.isArray(j.done)&&
   Object.entries(j.done).every(([k,v])=>keys.includes(k)&&v&&typeof v.detail==='string'&&Number.isSafeInteger(v.day)&&Number.isSafeInteger(v.who))
 }
 return {chapters,sides,init,check,recordChoice,current,ability,children,valid}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createTasks;
