'use strict';
// Household exchanges, deliberation and public promises. No UI code or ambient RNG.
function createCommunity({world,home,get,folk,age,demand,beds,summary,clamp,memo,log,season,year,knows,builds,canBuild,onPair}){
 const sites={depot:'store',hut:'hut',field:'field',hall:'hall',well:'well'};
 const living=p=>p&&p.death==null;
 const today=()=>world().day;
 const inVillage=p=>living(p)&&p.tribe===0;
 const record=(t,row)=>{if(t.id)return;contribute(t,row.a,row.b,row.kind);t.exchanges.unshift({day:today(),...row});if(t.exchanges.length>100)t.exchanges.pop()};
 // Draws for weather and household encounters are independent of event/individual draws.
 function chance(salt,day=today()){
  let a=(world().initial+Math.imul(day+73,1103515245)+Math.imul(salt+17,1597334677))>>>0;
  a=Math.imul(a^(a>>>16),0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);
  return ((a^(a>>>16))>>>0)/4294967296
 }
 function upgrade(t){
  t.links??={};t.exchanges??=[];t.pairs??=[];t.goodwill??=0;t.adopted??={};t.goodwillDay??=today();
  t.giftTotal??=0;t.careTotal??=0;
  for(let h of Object.values(t.houses)){h.work??=0;h.received??=0;h.short??=0}
 }
 function init(){
  let w=world();for(let t of w.tribes)upgrade(t);
  w.promises??=[];w.promise??=null;w.promiseCount??=0;w.lastPetition??=-300;
  w.reviews??=[];w.notice??=false;w.cycle??=0;
  w.nextPetition??=w.day+18;
  if(w.event?.k==='first')w.nextPetition=null;
  if(w.event&&!w.event.poll)w.event.poll=ballot(w.event)
 }
 function group(t,ps=folk(t)){
  let by=new Map();
  for(let p of ps){
   let a=by.get(p.h);
   if(!a){a={h:p.h,f:t.houses[p.h],ps:[],need:0,care:0,dependents:0,adults:[],kith:new Set(),rep:p};by.set(p.h,a)}
   let years=age(p);a.ps.push(p);a.need+=demand(p);
   if(years>=16){a.adults.push(p);if(age(a.rep)<16||p.prestige>a.rep.prestige)a.rep=p}
   if(years<5||p.sick||p.health<60||p.gest)a.dependents++;
   if(years>=16)a.care+=p.care;
   a.kith.add(p.id);for(let i of p.parents)a.kith.add(i)
  }
  for(let a of by.values()){a.days=a.f.food/a.need;a.care/=a.adults.length||1}
  return by
 }
 function kin(a,b){for(let id of a.kith)if(b.kith.has(id))return true;return false}
 const key=(a,b)=>Math.min(a,b)+'h'+Math.max(a,b);
 function link(t,a,b){return t.links[key(a,b)]}
 function ties(t,a,b){
  let l=link(t,a,b);
  if(!l)return {score:0,send:0,got:0,care:0,help:0,day:-1};
  let forward=l.a===a;
  return {score:Math.round(l.score*Math.pow(.5,(today()-l.day)/360)),send:forward?l.ab:l.ba,got:forward?l.ba:l.ab,care:forward?l.ca:l.cb,help:forward?l.cb:l.ca,day:l.day}
 }
 function connect(t,a,b,gift=0,care=0,amount=6){
  let k=key(a,b),l=t.links[k]??={a,b,ab:0,ba:0,ca:0,cb:0,day:today(),score:0};
  l.score=clamp(l.score*Math.pow(.5,(today()-l.day)/360)+amount,0,100);
  l.day=today();l[l.a===a?'ab':'ba']+=gift;l[l.a===a?'ca':'cb']+=care;
  return l
 }
 function paired(t,a,b){return t.pairs.some(p=>p.end>today()&&((p.a===a&&p.b===b)||(p.b===a&&p.a===b)))}
 function remember(p,q,n){
  if(p.friend===q.id)p.bond=Math.min(100,p.bond+n);
  else if(!p.friend||p.bond<20||!living(get(p.friend))||p.tribe!==get(p.friend).tribe){p.friend=q.id;p.bond=20+n}
 }
 function introduction(a,b,preview=false){
  let t=home(),groups=group(t),g=groups.get(a),u=groups.get(b);
  if(!g||!u||a===b||!g.adults.length||!u.adults.length)return '需要两户有成年人的家庭';
  if(t.pairs.some(p=>p.end>today()&&[p.a,p.b].some(h=>h===a||h===b)))return '已有结伴的邻居';
  if(t.food<12)return '公粮不足 12 份';
  if(preview)return '';
  t.food-=12;t.pairs.push({a,b,end:today()+90});
  let p=g.rep,q=u.rep;
  connect(t,a,b,0,0,12);remember(p,q,8);remember(q,p,8);
  memo(p,'和'+q.name+'家约定，接下来九十天彼此照应。');memo(q,'和'+p.name+'家约定，接下来九十天彼此照应。');
  record(t,{from:p.id,to:q.id,a,b,kind:'pair'});onPair?.();
  log(p.name+'家与'+q.name+'家围火结伴，约好九十天内互相搭手。','ties',p.id);return ''
 }
 // Allocate actual care work. A person spends this working day caring for one recipient.
 function careDay(t,ps){
  let workers=[],patients=[];
  for(let p of ps){
   p.caredBy=0;p.caringFor=0;p.relieved=0;
   if(p.job==='care')workers.push(p);
   else if(p.sick||age(p)<4||p.health<46||p.gest&&p.gest-today()<20)patients.push(p)
  }
  for(let p of workers){
   let best,high=-Infinity;
   for(let q of patients){
    if(q.caredBy)continue;
    let family=p.h===q.h,close=!family&&paired(t,p.h,q.h),relation=family?0:link(t,p.h,q.h)?.score||0;
    let kinship=p.parents.includes(q.id)||q.parents.includes(p.id)||p.parents.some(id=>q.parents.includes(id))||q.parents.some(id=>get(id).parents.includes(p.id));
    let v=(kinship?.85:0)+(q.sick?2:0)+(age(q)<2?.8:0)+(100-q.health)/70+(family?2.1:close?1.85:0)+relation/120+(q.friend===p.id?.85:0)+chance(p.id*53+q.id)*.55;
    if(v>high){best=q;high=v}
   }
   if(!best){p.why='在营地备药、烧水，帮忙照顾病弱';continue}
   let q=best;p.caringFor=q.id;q.caredBy=p.id;p.why='今天留下照料'+q.name;
   if(p.h===q.h)continue;
   let l=connect(t,p.h,q.h,0,1,4);t.careTotal++;p.prestige+=.08;
   let parent=[...q.parents,q.guardian].map(get).find(a=>living(a)&&a.h===q.h)||q;
   remember(parent,p,3);
   // Relief goes to an actual caregiver, freeing energy for the following day.
   if(parent!==q){parent.energy=Math.min(100,parent.energy+2);parent.relieved=p.id}
   if(today()-(l.lastCare??-100)>12){
    l.lastCare=today();record(t,{from:p.id,to:q.id,a:p.h,b:q.h,kind:'care'});
    if(!q.lastTended||today()-q.lastTended>60){
     q.lastTended=today();memo(parent,p.name+'放下自己的活，来照料'+(parent===q?'我':q.name)+'。');memo(p,'帮邻居照看了'+q.name+'。');
     if(!t.id&&today()-(t.careNews??-30)>28){log(p.name+'替邻家照看'+q.name+'，让家里人腾出手。','ties',p.id);t.careNews=today()}
    }
   }
  }
 }
 function exchanges(t,ps){
  let groups=group(t,ps);
  let homes=[...groups.values()];
  t.pairs=t.pairs.filter(z=>z.end>today()&&groups.has(z.a)&&groups.has(z.b));
  if(today()%90===0){
   for(let [k,l] of Object.entries(t.links))if(!groups.has(l.a)||!groups.has(l.b)||today()-l.day>1440)delete t.links[k]
  }
  for(let a of homes)if(a.adults.length&&a.days>1.35){
   let p=a.adults.reduce((u,v)=>u.care>v.care?u:v),best,why,high=0;
   for(let b of homes){
    if(a.h===b.h||b.days>=1.4||a.days-b.days<.9)continue;
    let l=ties(t,a.h,b.h),pair=paired(t,a.h,b.h),related=kin(a,b);
    let favor=l.got+l.help*1.5-l.send-l.care*1.5;
    let distress=b.f.short>0||b.ps.some(q=>q.sick||q.full<75);
    let score=(1.4-b.days)*.35+(distress?.65:0)+(pair?1.35:0)+(related?.42:0)+(favor>0?.52:0)+l.score/200+chance(a.h*773+b.h)*.66;
    if(score>high){high=score;best=b;why=pair?'结伴照应':favor>0?'回报旧情':related?'接济亲人':distress?'帮人渡过难处':'分些余粮'}
   }
   let b=best;
   if(!b||chance(p.id*101)>clamp(.12+.43*p.care+(high-.9)*.5+Math.min(.28,(a.days-1.35)*.09)-p.will*.19))continue;
   let food=Math.min((a.days-1.15)*a.need,(1.65-b.days)*b.need,1.2+p.care*2.6);
   if(food<.35)continue;
   a.f.food-=food;b.f.food+=food;a.days=a.f.food/a.need;b.days=b.f.food/b.need;
   let q=b.rep;
   t.giftTotal+=food;let l=connect(t,a.h,b.h,food,0,7);remember(p,q,3);remember(q,p,7);p.prestige+=.15;
   record(t,{from:p.id,to:q.id,a:a.h,b:b.h,kind:'food',food,why});
   if(today()-(l.lastFood??-100)>40){
    l.lastFood=today();let note=food.toFixed(1)+' 份口粮';
    memo(p,'给'+q.name+'家送了 '+note+'，'+why+'。');memo(q,p.name+'送来了 '+note+'。');
    if(!t.id&&today()-(t.foodNews??-30)>17){log(p.name+'给'+q.name+'家送去 '+note+'。'+(why==='回报旧情'?'上次是对方先伸了手。':''),'ties',q.id);t.foodNews=today()}
   }
  }
 }
 function emergencyGift(t,p,q,food){
  if(p.h===q.h)return;
  connect(t,q.h,p.h,food,0,2);t.giftTotal+=food;
  if(!p.lastGift||today()-p.lastGift>80)record(t,{from:q.id,to:p.id,a:q.h,b:p.h,kind:'food',food,why:'救急'})
 }
 function grant(h,preview=false){
  let t=home(),a=t.houses[h],p=folk(t).find(q=>q.h===h);
  if(!a||!p)return '这户已迁走';
  if(t.food<8)return '公粮不足';
  if(today()-(a.lastGrant??-30)<15)return '十五天内已领过';
  if(preview)return '';
  let unfair=a.food>group(t).get(h).need*3;
  t.food-=8;a.food+=8;a.lastGrant=today();
  for(let q of folk(t)){
   if(q.h===h)q.trust=Math.min(100,q.trust+4);
   else if(unfair)q.trust=Math.max(0,q.trust-2)
  }
  memo(p,'部落给家里拨了八份口粮。');
  log('从公仓给'+p.name+'家拨了 8 份口粮。'+(unfair?'他们已有三天余粮，有人觉得偏心。':''),'ties',p.id);
  return ''
 }


 // Each voter weighs the proposal against their household's circumstances.
 function preference(e,p,g){
  let t=home(),k=e.k,days=g.days,needs=g.dependents,own=p.will+.36*p.drive,care=p.care+(needs?.25:0),bold=p.bold;
  let risk=days<1?.24:0,opinion,reason;
  let foodVoice=own-care+(days>3?.25:-risk);
  if(k==='first'){
   opinion=foodVoice>.47?2:foodVoice<-.22?1:0;
   reason=['交出一部分，家里也留一罐。哪天没打到猎物，也有个退路。','有人打猎，有人生火。没带回猎物的人也该吃饱。','今天的猎物是我们追来的，家里总得有点自己的积蓄。'][opinion]
  }else if(k==='council'){
   let score=e.plans.map(a=>{
    let points=0;
    switch(a.kind){
     case 'fair': points=.58+own*.72+(days<1.5?.5:0)+g.f.work/200;break;
     case 'hall': points=.62+care*.6+(.35*own)+(age(p)>=35?.38:0)+(p.trust<62?.26:0);break;
     case 'well': points=.72+care*.6+p.skill.heal*.005+needs*.32+(g.ps.some(q=>q.sick)?.65:0);break;
     case 'depot': points=.92+care*.86+p.skill.craft*.005+(days>2?.23:0);break;
     case 'hut': points=.75+care*.48+needs*.38+p.skill.craft*.004;break;
     case 'fire': points=.57+.65*(1-bold)+needs*.24+p.drive*.42;break;
     case 'grove': points=.63+care*.48+(p.skill.wild/125)+.36*(1-p.drive);break;
     case 'care': points=.48+care*.72+needs*.38+p.skill.heal*.004;break;
     case 'field': points=.62+p.drive*.52+p.skill.grow*.007+bold*.47;break;
     case 'store': points=.57+care*.58+(days<2?.5:0)+p.drive*.36;break;
     case 'aid': points=.5+care*.75+needs*.25+(p.full<80?.65:0);break;
     case 'link': points=.42+care*.77+needs*.28+bold*.4;break
    }
    return points+(a.who===p.id?2:0)+chance(p.id*29+a.kind.length)*.42
   });
   score.push(.42+(100-p.trust)/76+p.will*.52+Math.max(0,-t.goodwill)*.025);
   opinion=score.indexOf(Math.max(...score));
   reason=opinion===2?'人手有限，先别把谁都没把握的事说死。':e.plans[opinion].voice
  }else{
   switch(k){
    case 'aid':opinion=g.ps.some(q=>q.id===e.who)||care>.68?0:risk||care>.42?1:2;break;
    case 'stash':opinion=g.ps.some(q=>q.id===e.who)?0:own>.93?2:care>.6?1:0;break;
    case 'visitor':opinion=care+bold*.6>(t.food<t.ids.length*20?1.6:t.ids.length>=beds(t)-1?1.36:1.12)?0:care>.38?1:2;break;
    case 'contest':opinion=p.trust<62||p.will>.52?0:1;break;
    case 'wood':opinion=bold+.47*p.drive>1||p.full<78?1:0;break;
    case 'feast':opinion=p.mood<65||care>.65&&t.food>t.ids.length*15?0:1;break;
    case 'envoy':opinion=t.wood>t.ids.length*4||care>.69?0:1;break;
    case 'ill':opinion=needs||care>.5?0:1;break;
    case 'lean':opinion=p.drive+p.bold>.74||p.full<85?0:1;break;
    case 'teach':case 'learn':opinion=p.drive+bold>.7||needs?0:1;break;
    case 'crowd':opinion=needs||p.care>.57?0:1;break;
    case 'justice':opinion=p.will>.42||p.trust<67?0:1;break;
    default:opinion=p.drive>.35||t.food>650?0:1
   }
   reason=needs?'家里有人需要照顾，得给他们留条后路。':risk?'我们家连明天的余粮都没攒下。':p.care>.55?'我担心的是那些腾不出手的家庭。':p.drive>.65?'趁现在还能干活，得给以后做打算。':'我们得先顾好自己的日子。'
  }
  if(k==='council'&&opinion<2&&p.id!==e.plans[opinion].who){
   let stat=days<1?'家里存粮不到一天':'家里还有 '+days.toFixed(1)+' 天口粮';
   reason=stat+(needs?'，另有 '+needs+' 人需要照顾。':'，眼下有 '+g.adults.length+' 人可以做活。')
  }
  return {id:p.id,i:opinion,reason}
 }
 function ballot(e){
  let t=home(),votes=[],counts=e.choices.map(()=>0),groups=group(t),rule=t.pol.rule;
  for(let g of groups.values())for(let p of g.adults){
   let result=preference(e,p,g);
   votes.push(result);counts[result.i]++
  }
  let tally=e.choices.map(()=>0);
  for(let v of votes)tally[v.i]+=rule===2&&v.id===t.leader?votes.length+1:rule===0&&age(get(v.id))>=40?3:1;
  return {votes,counts,tally,rule,leader:t.leader}
 }
 function popular(e){
  let t=home(),poll=e.poll||ballot(e);
  return e.choices.map((a,i)=>i).filter(i=>{let [,,r,n]=e.choices[i];return !r||t[r]>=n})
   .sort((a,b)=>poll.tally[b]-poll.tally[a]||poll.counts[b]-poll.counts[a]||a-b)[0]??0
 }
 function react(e,i){
  let w=world(),poll=e.poll||ballot(e),n=poll.votes.length;
  let support=poll.counts[i];
  for(let v of poll.votes){
   let p=get(v.id);if(!inVillage(p))continue;
   let diff=v.i===i?2:-(1+3*p.will)*(support<n*.35?1.65:1);
   p.trust=clamp(p.trust+diff,0,100);
   if(v.i!==i&&support<n*.35&&p.will>.7)memo(p,'我支持「'+e.choices[v.i][0]+'」，议事时却选了「'+e.choices[i][0]+'」。')
  }
  let row={day:w.day,title:e.title,choice:e.choices[i][0],support,n,who:e.who};
  if(e.k==='first'){w.nextPetition=w.day+18;row.share=home().pol.share;row.startTotal=Math.floor(home().food)}
  if(e.k==='council'){
   w.lastPetition=w.day;w.nextPetition=w.day+225;
   if(i<2)begin(e.plans[i],poll.votes.filter(v=>v.i===i).map(v=>v.id));
  }
  w.reviews.unshift(row);w.reviews.length=Math.min(60,w.reviews.length);
  return row
 }
 function proposals(){
  let t=home(),s=summary(t),groups=[...group(t,s.ps).values()].filter(g=>g.adults.length);
  if(groups.length<2)return [];
  let w=world(),opening=w.promiseCount===0&&w.day<80;
  let plans=[],prev=w.promises[0]?.kind;
  function add(kind,title,voice,desc,priority,score,target,period=60){
   let value=priority+chance(300+plans.length)*.45-(kind===prev?2:0);
   plans.push({kind,title,voice,desc,value,score,target,period})
  }
  let short=groups.filter(g=>g.days<2).length,goodNeed=s.need;
  let plannedStock=Math.min(70,Math.max(24,Math.floor(t.food/goodNeed)+12));
  if(!t.b.store)add('depot','盖起高脚粮仓','下雨的时候，地上的粮袋最先受潮。把粮食垫高吧。','45 天内建成高脚粮仓，需 38 木、14 石和 55 工日。',opening?8:2.5,g=>g.f.work+g.care*10,1,45);
  if(short||opening)add('fair','每户留两天口粮','我想给家里留点底。总不能每顿饭都等着公仓开门。','接下来 40 天，每 10 天清点一次。至少 3 次有八成家庭各存够两天口粮。',opening?7:1+short/groups.length,g=>-g.days+g.rep.will,3,40);
  if(t.ids.length>=beds(t)-2)add('hut','给挤住的人盖长屋','再添几张床，孩子夜里就不必跟大伙挤在一起了。','60 天内新建一座长屋，增加 8 个床位。',t.ids.length>beds(t)?4:2,g=>g.ps.length+g.dependents,t.b.hut+1);
  if(t.ids.length>=40&&!t.b.hall&&knows(t,'word')){
   add('hall','盖一座议事长屋','如今有 '+t.ids.length+' 口人了，挤在火堆边，坐在后头的人连话都听不清。','90 天内建成议事长屋，需 85 木、58 石和 150 工日。长者可以在这里传授手艺，各家也有地方商量事情。',s.trust<60?4.1:3.1,g=>g.rep.prestige/80+age(g.rep)/55+g.rep.will,1,90)
  }
  if(!t.b.well&&knows(t,'tool')&&s.sick&&(t.ids.length>=24||s.sick>=2)){
   add('well','挖一口石井','这几天有人病了。咱们能不能把喝水的地方和洗兽皮的河滩分开？','75 天内建成石井，需 22 木、58 石和 100 工日。能减少染病，也能在干旱时保护庄稼。',s.sick>1?4.1:2.65,g=>g.ps.filter(p=>p.sick).length*3+g.dependents+g.rep.skill.heal/100,1,75)
  }
  if(s.sick>0||s.children>1)add('care','轮流搭把手','谁家忙得喘不过气了，邻居能不能也来搭把手？','60 天内让两户以上的家庭得到邻里照料或食物援助，累计 6 次。',s.sick>1?3.2:1.65,g=>g.dependents+g.rep.care,6);
  if(t.land.forest<78||t.land.game<61){
   let wood=t.land.forest<78,now=wood?t.land.forest:t.land.game,what=wood?'林木':'兽群';
   let target=Math.min(95,Math.ceil(now+7));
   add('grove',wood?'让幼树长起来':'给鹿群留条生路','越往山里走，越难找到'+(wood?'合适的树。':'鹿的踪迹。'),'75 天内使'+what+'丰度从 '+Math.floor(now)+'% 回升到 '+target+'%。',now<40?3.7:2,g=>g.rep.skill.wild+g.care*15,target,75);
   plans.at(-1).land=wood?'forest':'game'
  }
  let woodTarget=Math.ceil(s.need*(season()===3?4:6));
  if(t.wood<woodTarget)add('fire','留足取暖的柴','屋子还能挤一挤，可炉火怎么也不能熄。','60 天内让木材储量达到 '+woodTarget+' 份。',t.wood<goodNeed*2?4.3:2.6,g=>g.dependents+g.rep.drive,woodTarget);
  if(knows(t,'seed')&&t.b.field<8)add('field','再开一片田','趁人手还够，我们把河滩那片地也种上。','60 天内再开垦一片河滩田，需 34 木、12 石和 70 工日。',t.b.field?1:2.4,g=>g.rep.drive+g.rep.skill.grow/60,t.b.field+1);
  if(t.food<goodNeed*58)add('store','为荒年存粮','只有家家都能取用的粮，才能护住没收成的那家人。','60 天内让公仓的食物够全村吃 '+plannedStock+' 天，私粮不计在内。',s.days<25?4:1.7,g=>g.rep.care-g.days*.04,plannedStock);
  if(s.starve)add('aid','先让大家吃饱','我们家已经几天没好好吃过饭了。','45 天内连续 12 天无人饱腹低于 65%。',5,g=>100-Math.min(...g.ps.map(p=>p.full)),12,45);
  add('link','让生疏的两家结伴','见过几次面不算相熟，得真有过来往才行。','60 天内新促成一对邻居结伴，并至少发生一次跨户送粮或照料。',.9,g=>g.rep.care,1);
  if(plans.length<2)add('hut','多盖一座长屋','等下一家人迁来，至少有个遮雨的地方。','60 天内新建一座长屋，增加 8 个床位。',.8,g=>g.ps.length,t.b.hut+1);
  let result=plans.sort((a,b)=>b.value-a.value).slice(0,2),used=[];
  for(let z of result){
   let g=groups.filter(g=>!used.includes(g.h)).sort((a,b)=>z.score(b)-z.score(a))[0];
   z.who=g.rep.id;used.push(g.h);delete z.score;delete z.value
  }
  return result
 }
 function petition(){
  let w=world(),t=home(),plans=proposals();
  if(plans.length<2){w.nextPetition=today()+100;return false}
  let a=plans[0],b=plans[1],initial=w.day<80&&!w.promiseCount;
  let gs=[...group(t).values()],low=gs.filter(g=>g.days<2).length;
  let body=(initial?'分猎物的约定实行了十八天。':'')+'公粮能吃 '+Math.floor(t.food/summary().need)+' 天，'+(low?'却有 '+low+' 户的私粮不够两天。':'各家也都有余粮。')+get(a.who).name+'和'+get(b.who).name+'想先做不同的事。';
  if(!initial)body=get(a.who).name+'提议「'+a.title+'」，'+get(b.who).name+'却有不同打算。族人想知道你会把哪件事放在前面。';
  let e={k:'council',title:initial?'分完猎物以后':'两家的提议',who:a.who,body,plans,deadline:today()+18,choices:[...plans.map(z=>[z.title,z.desc]),['这次不许诺','先照常生活，不承担期限，也没有兑现后的号召力。']]};
  w.event=e;e.poll=ballot(e);w.lastEvent=e.k;w.promiseCount++;
  log('议事 · '+e.title+'。','event',e.who);return true
 }
 function snapshot(id){
  let p=get(id);if(!inVillage(p))return null;
  let g=group(home()).get(p.h);
  return {id,house:p.h,days:+g.days.toFixed(1),trust:Math.round(p.trust)}
 }
 function begin(plan,backers){
  let w=world(),t=home(),q={...plan,backers,start:w.day,end:w.day+plan.period,hits:0,checks:[],run:0,homes:[],total:0,newPairs:[],baseline:0};
  w.promise=q;q.baseline=measure(q);q.before=snapshot(q.who);
  for(let id of backers){let p=get(id);if(inVillage(p))p.pledgeUntil=q.end}
  if(q.before)memo(get(q.who),'部落答应了我的提议「'+q.title+'」。');
  log('立约 · '+q.title+'，限期 '+q.period+' 天。','promise',q.who)
 }
 function contribute(t,a,b,kind){
  let q=world().promise;if(t.id||!q)return;
  if(q.kind==='care'&&kind!=='pair'){q.total++;if(!q.homes.includes(b))q.homes.push(b)}
  if(q.kind==='link'){
   let pairKey=key(a,b);
   if(kind==='pair')q.newPairs.push(pairKey);
   else if(q.newPairs.includes(pairKey))q.hits++
  }
 }
 function readiness(t=home()){
  let groups=[...group(t).values()],ready=groups.filter(g=>g.days>=2).length;
  return {n:groups.length,ready,required:Math.ceil(.8*groups.length)}
 }
 function measure(q,t=home()){
  if(sites[q.kind])return t.b[sites[q.kind]];
  switch(q.kind){
   case 'fair':case 'link':return q.hits;
   case 'store':return Math.floor(t.food/(summary(t).need||1));
   case 'grove':return Math.floor(t.land[q.land]);
   case 'fire':return Math.floor(t.wood);
   case 'aid':return q.run;
   case 'care':return q.total;
   default:return 0
  }
 }
 function progress(q=world().promise){
  if(!q)return null;
  let actual=q.actual??measure(q),value=actual,target=q.target,label='',ratio=clamp(actual/target);
  let t=home(),site=sites[q.kind];
  if(site){
   value=actual>=q.target?1:0;target=1;
   ratio=value===0&&t.project?.k===site?t.project.work/builds[site][4]:value;
   label=value?'已建成':t.project?.k===site?'已完成 '+Math.floor(ratio*100)+'%':'等候动工'
  }else if(q.kind==='fair'){
   let a=readiness(t);
   label='清点达标 '+q.hits+' / 3 次 · 目前 '+a.ready+' / '+a.n+' 户够吃'
  }else if(q.kind==='care'){
   ratio=Math.min(ratio,q.homes.length/2);
   label='已帮 '+q.homes.length+' 户 · '+actual+' / 6 次'
  }else if(q.kind==='link')label=q.hits?'已有往来':q.newPairs.length?'已结伴，等待互助':'尚未结伴';
  else label=actual+' / '+target+({aid:' 天',grove:'%',store:' 天',fire:' 份'}[q.kind]||'');
  return {label,ratio:clamp(ratio),actual}
 }
 function settle(q,ok,why){
  let w=world(),t=home();
  q.actual=measure(q,t);q.done=today();q.ok=ok;q.why=why;
  t.goodwill=clamp(t.goodwill+(ok?7:-11),-30,24);t.goodwillDay=today();
  for(let p of folk(t)){
   let supported=q.backers.includes(p.id);p.pledgeUntil=0;
   let delta=supported?(ok?9:-14):(ok?3:-4);
   p.trust=clamp(p.trust+delta,0,100);
   if(p.id===q.who||p.id===t.leader||supported)memo(p,'「'+q.title+'」的约定'+(ok?'兑现了。':'没能兑现。'))
  }
  q.after=snapshot(q.who);
  if(t.leader)get(t.leader).prestige=clamp(get(t.leader).prestige+(ok?7:-12),0,110);
  w.promises.unshift(q);w.promises.length=Math.min(w.promises.length,32);
  w.notice=true;w.promise=null;
  log((ok?'践诺':'失约')+' · '+q.title+'。'+why,'promise',q.who)
 }
 function publicDay(){
  let w=world(),q=w.promise,t=home();
  if(q){
   if(q.kind==='fair'&&(today()-q.start)%10===0){
    let {ready,n,required}=readiness(t),good=ready>=required;
    q.checks.push({ready,n,day:today(),good});
    if(good)q.hits++;
    log('第 '+q.checks.length+' 次清点，'+n+' 户里有 '+ready+' 户存够了两天口粮。'+(good?'达标。':'未达标。'),'promise',q.who)
   }
   if(q.kind==='aid')q.run=folk(t).some(p=>p.full<65)?0:q.run+1;
   let ok=measure(q)>=q.target&&(q.kind!=='care'||q.homes.length>=2);
   if(ok||today()>=q.end){
    let why=q.kind==='fair'?q.checks.length+' 次清点中有 '+q.hits+' 次达标。':q.kind==='care'?'有 '+q.homes.length+' 户得到过帮助，共 '+q.total+' 次。':q.kind==='link'?(q.hits?'新结伴的两户第一次搭了手。':'未见新结伴家庭之间的互助。'):progress(q).label+'。';
    settle(q,ok,why)
   }
  }
  if(!w.event&&!w.promise&&w.nextPetition!=null&&today()>=w.nextPetition&&today()-w.lastPetition>=90&&today()-(w.reviews[0]?.day??-90)>12)petition()
 }
 function incentive(t,p){
  let q=world().promise;if(t.id||!q||!p.pledgeUntil||p.pledgeUntil!==q.end)return '';
  return q.kind
 }
 // The climate path is the same for different decisions on the same world seed.
 function forecast(day=today()){
  let y=Math.floor(day/360),offset=y*360,pattern=y===0?0:Math.floor(chance(988,y)*4);
  let [name,start,end,detail]=[
   ['连日大雨',97,126,'采猎更慢，露天存粮容易发霉。高脚粮仓可挡住大部分损耗。'],
   ['伏旱',122,165,'浅滩和林下收成减少，石井与引水渠能保护庄稼。'],
   ['早霜',252,284,'猎物难寻，取暖提前消耗木材。'],
   ['温和年景',75,110,'林果丰收，适合安排一部分人手去营建。']
  ][pattern];
  let left=start+offset-day;
  return {pattern,name,start:start+offset,end:end+offset,detail,left,active:left<=0&&day<=end+offset}
 }
 function weatherDay(){
  let w=world(),z=forecast();
  if(z.left===30)log('长者观天，约三十天后或有'+z.name+'。'+z.detail,'season');
  if(z.left===0)log(z.name+'开始。'+z.detail,'season');
  if(w.day===z.end+1)log(z.name+'结束了。','season');
  if(w.day%6===0||z.left===0||w.day===z.end+1){
   let s=season(),r=chance(701);
   w.weather=z.active?[2,3,5,0][z.pattern]:s===3?(r<.28?4:r<.44?5:r<.65?1:0):r<(s===1?.19:.055)?3:r<.39?2:r<.63?1:0;
   w.temp=[16,28,14,1][s]+[1,-2,-4,6,-5,-11][w.weather]+Math.floor(chance(702)*6)-3;
   if(z.active&&z.pattern===2)w.temp=Math.min(w.temp,-1)
  }
  w.spell=z.active?z.pattern:-1
 }
 return {sites,upgrade,init,group,ties,kin,paired,introduction,careDay,exchanges,emergencyGift,grant,ballot,popular,react,contribute,publicDay,progress,readiness,incentive,forecast,weatherDay}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createCommunity;
