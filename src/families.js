'use strict';
// The values below are game parameters, in days of a 360-day year.
// Observing a household must never consume a random draw or change a save.
function createFamilies({world,get,age,folk,beds,summary,clamp}){
 const today=()=>world().day;
 const living=p=>p&&p.death==null;
 const infant=p=>living(p)&&today()-p.born<720;
 function ageText(p){
  const days=(p.death??today())-p.born;
  return days<30?days===0?'出生当天':days+' 天':days<720?Math.floor(days/30)+' 个月':age(p)+' 岁'
 }
 function nursing(p){
  const child=get(p.youngest);
  return infant(child)&&child.h===p.h&&child.tribe===p.tribe?child:null
 }
 function recovering(p){return p.lastBirth!=null&&today()-p.lastBirth<30}
 function need(p){
  const a=age(p);
  if(a<16)return a<3?.35:a<12?.62:.85;
  // The child's base ration already covers their own food. Only add the adult's extra cost.
  return 1+(p.gest&&p.gest-today()<=180?.16:0)+(p.youngest&&nursing(p)?.18:0)
 }
 function restore(){
  for(const t of world().tribes)if(t.arrivals==null){
   t.arrivals=0;t.departures=0;t.flowSince=today()
  }
  // Old saves have a postpartum cooldown and a family tree but no birth date on the parent.
  for(const child of Object.values(world().people)){
   const p=get(child.parents[0]);
   if(p?.sex&&child.born>(p.lastBirth??-Infinity)){
    p.lastBirth=child.born;p.youngest=child.id
   }
  }
 }
 // A village remembers thin reserves even after the next harvest.
 function rememberSeason(t,days){
  t.scarcity=Math.max((t.scarcity||0)*.996,clamp(1-days/24))
 }
 function outlook(t,p,days=summary(t).days){
  const other=get(p.spouse);
  const stop=reason=>({chance:0,reason});
  if(!living(p)||!living(other)||other.spouse!==p.id||other.h!==p.h||other.tribe!==t.id||p.tribe!==t.id)return stop('尚未与伴侣共同生活');
  const mother=p.sex?p:other,father=p.sex?other:p,a=age(mother),b=age(father);
  if(mother.gest)return stop('预计还有 '+(mother.gest-today())+' 天迎来孩子');
  if(a<18||b<18||a>=45||mother.sex===father.sex)return stop('暂不考虑添丁');
  const h=t.houses[mother.h],baby=nursing(mother);
  if(mother.cool>today())return stop(recovering(mother)?'孩子刚出生，先留出时间休养':baby?'先照顾年幼的孩子，暂缓添丁':'暂缓添丁');
  if(mother.grief||father.grief)return stop('家里刚有变故，先彼此照应');
  if(Math.min(mother.health,father.health)<52||mother.sick||father.sick)return stop('先等家里人养好身体');
  if(Math.min(mother.full,father.full)<78)return stop('先让家人吃饱');
  const space=t.ids.length/Math.max(1,beds(t)),rest=Math.min(mother.energy,father.energy);
  const scarcity=t.scarcity||0;
  const food=clamp(.16+days/58,.1,1.16)*(h.short?.42:1)*(1-.8*scarcity);
  const forage=(t.land.fruit+t.land.game+t.land.fish)/3;
  const yieldFactor=clamp((forage-34)/42,.26,1);
  const room=clamp(1.5-.6*space,.16,1.12);
  const years=(a<30?1:a<35?.70:a<40?.38:.11)*clamp(1-Math.max(0,b-38)*.022,.25,1);
  const mood=.2+(mother.mood+father.mood)/200;
  const affinity=.9+.12*(mother.care+father.care);
  const spacing=baby?.04+.28*(today()-baby.born)/720:1;
  const children=t.ids.reduce((n,id)=>{const q=get(id);return n+(q.h===mother.h&&age(q)<8?1:0)},0);
  const dependents=1/(1+children*.34);
  const load=h.strain||0,help=h.help||0;
  const care=clamp(1-.53*load+.2*help,.28,1.15);
  const energy=clamp(.45+rest/66,.45,1);
  const chance=.05*years*food*room*mood*affinity*spacing*care*energy*dependents*yieldFactor;
  const reason=h.short||days<16?'口粮不稳，先顾眼前':baby?'还在哺育幼儿，添丁会慢一些':
    load>.5||children>=2?'还要分心照看年幼的孩子':scarcity>.38?'前些日子存粮吃紧，家里还有顾虑':
    yieldFactor<.65?'附近猎物和野果渐少，先顾家里生计':space>1?'家里住得挤，倾向缓一缓':
    rest<26?'最近太累，先歇一歇':help>.2?'有人搭手带孩子，家里从容些':'两人生活安稳，有机会迎来孩子';
  return {chance,reason}
 }
 // A full day of care is allocated by the existing mutual-aid system.
 // Otherwise one adult combines work and childcare, paying with energy.
 function childcare(t,ps){
  for(const h of Object.values(t.houses)){
   h.strain=(h.strain||0)*.96;h.help=(h.help||0)*.96
  }
  let homes;
  for(const p of ps){p.carriedBy=0;p.carrying=0}
  for(const child of ps){
   if(age(child)>=3)continue;
   const h=t.houses[child.h],worker=get(child.caredBy);
   if(worker){
    if(!child.parents.includes(worker.id))h.help+=.04;
    continue
   }
   if(!homes){
    homes=new Map();
    for(const p of ps)if(age(p)>=16&&!p.sick&&p.health>=45&&p.job!=='care'){
     if(!homes.has(p.h))homes.set(p.h,[]);
     homes.get(p.h).push(p)
    }
   }
   let who,high=-Infinity;
   for(const p of homes.get(child.h)||[]){
    if(p.carrying||recovering(p)||p.gest&&p.gest-today()<16)continue;
    const parent=child.parents.includes(p.id)||child.guardian===p.id;
    const score=p.energy/100+p.care*.5+(parent?.35:0);
    if(score>high){who=p;high=score}
   }
   h.strain+=.04;
   if(who){
    child.carriedBy=who.id;who.carrying=child.id;
    who.energy=Math.max(0,who.energy-(age(child)<1?2.4:1.2))
   }else{
    child.energy=Math.max(0,child.energy-8);
    child.health=Math.max(0,child.health-.45)
   }
  }
 }
 // Evaluate a possible move with the prospective residents included.
 function destination(t,movers){
  const s=summary(t),extra=movers.reduce((v,p)=>v+(p.tribe===t.id?0:need(p)),0);
  const days=t.food/(s.need+extra||1),room=beds(t)-t.ids.length-movers.filter(p=>p.tribe!==t.id).length;
  const kin=movers.some(p=>p.parents.some(id=>living(get(id))&&get(id).tribe===t.id)||s.ps.some(q=>q.parents.includes(p.id)));
  return {room,days,kin,viable:days>=10&&room>=-2,score:Math.min(50,days)/10-(t.scarcity||0)*3+clamp(room,-6,5)*.55+(kin?1.6:0)}
 }
 // Give the council one actual household with a reason to move.
 function petition(from,to){
  if(from.relation< -15||from.ids.length<2||to.food<24)return;
  const groups=new Map();
  for(const p of folk(from)){
   if(!groups.has(p.h))groups.set(p.h,[]);
   groups.get(p.h).push(p)
  }
  const source=summary(from);
  for(const ps of groups.values()){
   const adult=ps.find(p=>age(p)>=18);
   if(!adult||ps.length===source.ps.length||ps.some(p=>p.moved!=null&&today()-p.moved<90))continue;
   const site=destination(to,ps);
   if(site.days<25||site.room<0)continue;
   let why=site.kin?'想和亲人住得近些':from.ids.length>beds(from)?'在原来的营地挤不下了':
    from.houses[adult.h].short||source.days<18?'近来常为口粮发愁':'';
   if(why)return {h:adult.h,name:adult.name,size:ps.length,why}
  }
 }
 function dependents(t,p){
  const household=folk(t).filter(q=>q.h===p.h);
  const lastAdult=!household.some(q=>q!==p&&age(q)>=16);
  return household.filter(q=>q===p||age(q)<16&&(lastAdult||q.parents.includes(p.id)||q.guardian===p.id))
 }
 return {need,ageText,restore,rememberSeason,nursing,recovering,outlook,childcare,destination,petition,dependents}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createFamilies;
