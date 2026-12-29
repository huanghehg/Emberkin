'use strict';
const Sim=(()=>{
const seasons=['春','夏','秋','冬'], weather=['晴朗','多云','降雨','干旱','降雪','寒潮'],
resources={food:'食物',wood:'木材',stone:'石料',herb:'草药'},
jobs={gather:'采集',hunt:'狩猎',fish:'捕鱼',wood:'伐木',stone:'采石',herb:'采药',farm:'耕作',build:'营建',care:'照料',teach:'传授',rest:'休息',infant:'婴儿',play:'玩耍',learn:'学艺'},
skills={wild:'采猎',craft:'匠作',heal:'医护',grow:'农耕'},
jobSkill={gather:'wild',hunt:'wild',fish:'wild',wood:'craft',stone:'craft',herb:'heal',farm:'grow',build:'craft',care:'heal'},
policies={
 share:['收获分配',['各户自留','三成交公，余粮归家。擅长采猎的家庭积累更多，体弱者更难糊口。'],['公私兼顾','约七成交公，家里留下一份。缺粮时先吃自家存粮。'],['共同粮仓','收获全部入仓，优先照顾饥饿者。重视自家的猎手可能私藏。']],
 ration:['公共口粮',['节省','每人至多领八成，靠家中余粮补足，适合短期渡过灾荒。'],['按需','补足每个人当天的需求，孩子的份量随年龄增长。'],['加餐','多发一成公粮，劳动后恢复得更快。']],
 focus:['劳动倡议',['备粮','鼓励族人采猎和耕作，山林和鱼群消耗更快。'],['均衡','族人根据手艺、偏好和家中急需来安排劳动。'],['营造','鼓励备料与建设。食物告急时，仍有人会先去找吃的。'],['休养','鼓励照料、休息和传授手艺，减少劳损和疾病。']],
 wild:['山林约定',['放开采伐','取材更快，猎物、林木和渔获更容易枯竭。'],['轮流采猎','按各地的丰度安排采猎，保留繁衍的空间。'],['封山育林','少伐树，少捕猎，加快山林与兽群恢复。']],
 rule:['议事方式',['长者主持','推举有经验的长者。重视传统，有利手艺传承。'],['众人推举','每年按声望与互助推举首领。威望高时更易赢得信任。'],['首领集权','营建效率提高，重视自主的族人更难信任首领。']]
};
const builds={
 hut:['长屋','增加 8 人的遮风避寒之处。',30,8,38],
 store:['高脚粮仓','防潮防鼠，减少食物腐坏，扩大安全储量。',38,14,55,1],
 herb:['草药棚','储备药草，提高患病者的康复速度。',28,12,50,1],
 field:['河滩田','开垦 6 人可耕种的田地。春夏播种，秋季分批收获。',34,12,70,8,'seed'],
 net:['捕鱼台','增加渔获，减轻浅滩的捕捞压力。',32,6,45,1,'net'],
 shop:['石器工坊','提高伐木、采石与营建效率。',46,36,85,1,'tool'],
 well:['石井','减少疾病传播和干旱对耕作的影响。',22,58,100,1,'tool'],
 hall:['议事长屋','改善公共信任，促进手艺传承与邻部交往。',85,58,150,1,'word'],
 ditch:['引水渠','灌溉所有田地，提高收成并抵御旱灾。',65,95,170,1,'farm'],
 wall:['木栅围墙','抵御敌对部落的劫掠，减少粮食和木材损失。',100,28,125,1,'tool']
};
const tech={
 net:['编网','捕鱼','解锁捕鱼台，捕鱼更加高效。',190],seed:['留种','采集','解锁河滩田，可在秋季收粮。',340],tool:['磨石','伐木和采石','解锁石器工坊、石井和围墙。',480],cure:['辨药','采药与照料','药草更有效，降低病亡风险。',600],word:['口传','长者传授','解锁议事长屋，孩子学艺更快。',520],farm:['灌溉','耕作','解锁引水渠，改善农田产量。',850]
};
const tribeNames=['青溪','赤岭','松石','白鹿','星谷','岩泉','望川','林野','苍林','雪峰','流沙','栖云'];
const names='鹿遥 禾音 岩松 阿沅 砾石 南枝 逐风 小满 苍梧 木棉 烟岚 白芷 乌川 月桂 石泉 青禾 松野 阿梨 云舟 星萤'.split(' ');
const first='青白石云小阿星木河林松夏南秋北霜静飞晨夕野赤明寒雨高安长山川乌溪风远望雪千春东平天金丹初柳双苍水炎岚冬新火宁', last='川兰泽安竹树明鹰燕杉云叶露林海芽松花山星原羽生泉阳果玉岚鹿溪雨葵舟霜梅灵柳歌禾岩月弦风晴野雪桑桃栗桐泉石光蓝雁宁芒夏河霞清榆枝冬草禾茵雪峰';
const colors=['#de7649','#6daeb3','#d7af4b','#93b873','#af8aba','#bc5850','#5589b1','#d98492','#db9e63','#73bdaa'];
let w;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)),rnd=()=>((w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0)/4294967296),int=n=>Math.floor(rnd()*n),pick=a=>a[int(a.length)];
const year=(d=w.day)=>Math.floor(d/360)+1, season=(d=w.day)=>Math.floor(d%360/90), date=(d=w.day)=>year(d)+'年'+seasons[season(d)]+' '+(d%90+1)+'日';
const age=p=>Math.floor(((p.death??w.day)-p.born)/360);
const home=()=>w.tribes[0], get=id=>w.people[id], folk=t=>t.ids.map(get),mean=(people,key)=>people.reduce((s,p)=>s+p[key],0)/(people.length||1);
const beds=t=>t.shelter+t.b.hut*8, stage=t=>t.b.hall&&t.b.field&&t.ids.length>=40?'河谷联盟':t.b.field?'农耕聚落':t.b.store||t.b.well?'定居村落':'采猎部落';
const tasks=(typeof createTasks==='function'?createTasks:require('./tasks.js'))({world:()=>w,home,get,folk,age,summary,skills});
const families=(typeof createFamilies==='function'?createFamilies:require('./families.js'))({world:()=>w,get,age,folk,beds,summary,clamp});
const demand=families.need;
const society=(typeof createCommunity==='function'?createCommunity:require('./community.js'))({
 world:()=>w,home,get,folk,age,demand,beds,summary,clamp,memo,log,season,year,knows,builds,canBuild,onPair:tasks.check
});
function log(msg,kind='event',who=0){w.logs.unshift({day:w.day,msg,kind,who});if(w.logs.length>500)w.logs.pop()}
function memo(p,msg){p.mem.unshift([w.day,msg]);if(p.mem.length>14)p.mem.pop()}
function newClan(t,food=0){let id=++w.fid;t.houses[id]={id,food,work:0,received:0,short:0};return id}
function uniqueName(t){
 let n;for(let i=0;i<24;i++){n=pick(first)+pick(last);if(!t.ids.some(id=>get(id).name===n))break}return n
}
function person(t,h,sex,years,name,parents=[]){
 let id=++w.pid;
 let p={id,name:name||uniqueName(t),tribe:t.id,h,sex,born:w.day-Math.round(years*360),parents,spouse:0,friend:0,bond:0,mem:[],color:int(colors.length),hair:int(4),skin:int(3),
 health:82+int(18),trust:59+int(25),energy:68+int(32),full:95+int(6),mood:66+int(19),
 sick:0,grief:0,gest:0,father:0,cool:0,job:'gather',why:'和家人在河谷扎营',skill:{wild:0,craft:0,heal:0,grow:0},give:0,take:0,prestige:5+rnd()*8,will:rnd(),care:rnd(),drive:rnd(),bold:rnd(),lastShare:0};
 if(years>0)for(let k in p.skill)p.skill[k]=k==='grow'?0:8+int(30);
 if(parents.length){
  for(let k of ['drive','care','bold','will'])p[k]=clamp((get(parents[0])[k]+get(parents[1])[k])/2+(rnd()-.5)*.65);
  p.skin=get(pick(parents)).skin;p.job='infant';p.why='依偎在家人身旁';p.health=84
 }
 w.people[id]=p;t.ids.push(id);return p
}
// For a new valley, fill the six essential skills from the actual founders.
// Other households choose by aptitude, temperament and a little chance.
function openingTrades(t){
 const people=folk(t),jobs=['hunt','gather','fish','wood','stone','herb'];
 const unassigned=new Set(people);
 function assign(p,k){
  p.job=k;p.skill[jobSkill[k]]+=18;unassigned.delete(p)
 }
 const choices=people.flatMap(p=>jobs.map(k=>{
  const pref={hunt:p.bold,gather:1-p.bold,fish:1-Math.abs(p.bold-.5),wood:p.drive,stone:p.will,herb:p.care};
  return {p,k,value:p.skill[jobSkill[k]]+pref[k]*15+rnd()*20}
 })).sort((a,b)=>b.value-a.value);
 for(let k of jobs){
  let best=choices.find(o=>o.k===k&&unassigned.has(o.p));
  assign(best.p,k)
 }
 for(let {p,k} of choices)if(unassigned.has(p))assign(p,k)
}
function tribe(id,n){
 let t={id,name:tribeNames[id],ids:[],houses:{},food:n*48,wood:64,stone:32,herb:14,shelter:n*2+2,
 b:Object.fromEntries(Object.keys(builds).map(k=>[k,0])),know:Object.fromEntries(Object.keys(tech).map(k=>[k,0])),
 pol:{share:1,ration:1,focus:1,wild:1,rule:1},land:{forest:95,game:91,fish:92,fruit:90},crop:0,
 leader:0,project:null,relation:id?12+int(25):0,contact:0,trade:0,ally:false,feud:0,harvest:0,
 daily:{in:0,out:0,loss:0},births:0,deaths:0,arrivals:0,departures:0,flowSince:0,prior:0,party:0,shock:0,unrest:0,lastVote:0};
 w.tribes.push(t);society.upgrade(t);
 if(id){t.pol.share=int(3);t.pol.rule=int(3);t.pol.wild=int(3)}
 const varied=!id&&w.varied;
 for(let i=0;i<n;i++){
  let h=newClan(t,3+int(6)),a=person(t,h,0,20+int(16)+rnd(),!id&&!varied?names[2*i]:null),b=person(t,h,1,19+int(14)+rnd(),!id&&!varied?names[2*i+1]:null);
  a.spouse=b.id;b.spouse=a.id;
  for(let p of [a,b]){
   if(!varied){
    p.job=['hunt','gather','fish','wood','stone','herb','gather','wood','fish','gather'][(p.id-1)%10];
    p.skill[jobSkill[p.job]]+=18
   }
   memo(p,'与'+get(p.spouse).name+'在'+t.name+'成家。')
  }
 }
 if(varied)openingTrades(t);
 elect(t,false);return t
}
function start(seed=887131,varied=seed!==887131){
 w={v:1,seed:seed>>>0,initial:seed>>>0,day:0,pid:0,fid:0,people:{},tribes:[],logs:[],years:[],pinned:[],event:null,nextEvent:0,weather:0,temp:17,wet:0,lastRelief:-99,lastFeast:-99,raid:0,auto:false,manage:false,ended:false};
 if(varied)w.varied=true;
 tribe(0,10);tribe(1,9);tribe(2,12);tribe(3,8);
 log('十对夫妻在河湾升起第一堆火，推举'+get(home().leader).name+'主持议事。','home',home().leader);
 event('first');society.init();annal();tasks.init();return w
}
function summary(t=home()){
 let ps=folk(t),need=ps.reduce((s,p)=>s+demand(p),0),privateFood=Object.values(t.houses).reduce((s,h)=>s+h.food,0);
 return {ps,need,privateFood,days:Math.floor((t.food+privateFood)/(need||1)),health:mean(ps,'health'),trust:mean(ps,'trust'),mood:mean(ps,'mood'),full:mean(ps,'full'),children:ps.filter(p=>age(p)<16).length,sick:ps.filter(p=>p.sick).length,gest:ps.filter(p=>p.gest).length,starve:ps.filter(p=>p.full<65).length}
}
function annal(){
 let t=home(),s=summary(t);w.years.push({year:year(),pop:t.ids.length,food:Math.floor(t.food+s.privateFood),trust:Math.round(s.trust),births:t.births,deaths:t.deaths,stage:stage(t)});
 if(w.years.length>400)w.years.shift()
}
function elect(t,show=true){
 let prior=t.leader,score=-1;t.leader=0;
 for(let id of t.ids){let p=get(id),a=age(p);if(a<16)continue;
  let x=t.pol.rule===0?a:t.pol.rule===1?p.prestige+p.care*28+p.trust/6:p.will*30+p.prestige+(prior===id?25:0);
  if(x>score){score=x;t.leader=id}}
 if(show&&prior!==t.leader&&t.leader){let p=get(t.leader);memo(p,'被推举为部落首领。');if(!t.id)log(p.name+'接过火把，成为新首领。','home',p.id)}
}
function knows(t,k){return !k||t.know[k]>=tech[k][3]}
function learn(t,k,n){
 if(knows(t,k))return;
 t.know[k]=Math.min(t.know[k]+n,tech[k][3]);
 if(!t.id&&knows(t,k))log('掌握「'+tech[k][0]+'」！'+tech[k][2],'tech')
}
function cost(t,k){let b=builds[k],f=k==='hut'?1+t.b.hut*.025:1;return [Math.ceil(b[2]*f),Math.ceil(b[3]*f)]}
function canBuild(t,k){
 let b=builds[k],[wood,stone]=cost(t,k);
 return t.project?'已有工程':t.b[k]>=(b[5]||Infinity)?'已建成':!knows(t,b[6])?'需'+tech[b[6]][0]:t.wood<wood||t.stone<stone?'材料不足':''
}
function build(k,t=home()){
 if(canBuild(t,k))return false;
 let [wood,stone]=cost(t,k);t.wood-=wood;t.stone-=stone;t.project={k,work:0,wood,stone};
 if(!t.id)log('备好材料，动工修建'+builds[k][0]+'。','build');return true
}
function cancel(){let t=home();if(!t.project)return;let {wood,stone,k}=t.project;t.wood+=wood*.75;t.stone+=stone*.75;t.project=null;log('停建'+builds[k][0]+'，收回了七成半材料。','build')}
function boost(t,k,n){for(let id of t.ids){let p=get(id);p[k]=clamp(p[k]+n,0,100)}}
function policy(k,v,t=home()){
 if(t.pol[k]===v)return;
 let prior=t.pol[k];t.pol[k]=v;if(k==='rule')elect(t);
 if(k==='share'||k==='rule'){
  let ps=folk(t).filter(p=>age(p)>=16);
  for(let p of ps){
   let reaction=x=>k==='share'?(x-1)*(p.care-p.will):x===2?-p.will*.65:x===0?(age(p)-32)/65:.2;
   let support=reaction(v)-reaction(prior);
   p.trust=clamp(p.trust+support*9,0,100)
  }
  if(!t.id&&k==='share'&&v!==1&&ps.length){
   let p=ps.sort((a,b)=>v===2?(a.care-a.will)-(b.care-b.will):(b.care-b.will)-(a.care-a.will))[0];
   let line=v===2?'我出了这么多力，总得给家里留点。':'哪家要是有人病倒了，靠什么过日子？';
   memo(p,'分粮约定改变，心里有些不安。');log(p.name+'说「'+line+'」','life',p.id)
  }
 }
 if(!t.id)log('更改'+policies[k][0]+'，实行「'+policies[k][v+1][0]+'」。','home')
}
function findFamily(p){return [p.id,...p.parents,...p.parents.flatMap(i=>get(i)?.parents||[])]}
function compatible(p,q){
 if(!q||p.h===q.h||p.sex===q.sex||p.spouse||q.spouse||p.grief>0||q.grief>0||Math.abs(age(p)-age(q))>19||age(p)<18||age(q)<18||p.gest||q.gest)return false;
 let a=findFamily(p);return !findFamily(q).some(i=>a.includes(i))
}
function marry(t,p,q){
 let h=newClan(t);
 for(let r of [p,q]){
  let old=t.houses[r.h],n=t.ids.reduce((s,i)=>s+(get(i).h===r.h),0);
  let group=families.dependents(t,r),amount=old.food*group.length/n;
  old.food-=amount;t.houses[h].food+=amount;
  for(let q of group)q.h=h
  r.spouse=r===p?q.id:p.id;r.mood=95;memo(r,'与'+get(r.spouse).name+'组成了新家庭。')
 }
 cleanHouses(t);if(!t.id)log(p.name+'与'+q.name+'在篝火边结为伴侣。','life',p.id)
}
function cleanHouses(t){let hs=new Set(t.ids.map(i=>get(i).h));for(let k in t.houses)if(!hs.has(+k)){t.food+=t.houses[k].food;delete t.houses[k]}}
function transfer(t,u,ps){
 if(!ps.length)return;
 let h=newClan(u);
 t.departures+=ps.length;u.arrivals+=ps.length;
 for(let p of ps){
  let f=t.houses[p.h],n=t.ids.reduce((s,id)=>s+(get(id).h===p.h),0);
  u.houses[h].food+=f.food/n;f.food-=f.food/n;
  t.ids.splice(t.ids.indexOf(p.id),1);u.ids.push(p.id);p.tribe=u.id;p.h=h;p.moved=w.day;p.trust=65;p.grief=18;p.friend=0;p.bond=0;
  memo(p,'离开'+t.name+'，在'+u.name+'重新安家。')
 }
 cleanHouses(t);if(!t.ids.includes(t.leader))elect(t);if(!u.leader)elect(u)
}
function die(t,p,why){
 p.death=w.day;p.cause=why;memo(p,'因'+why+'离世。');t.deaths++;
 if(p.spouse){let q=get(p.spouse);q.spouse=0;q.cool=Math.max(q.cool,w.day+180);memo(q,'失去了伴侣'+p.name+'。');p.former=q.id;p.spouse=0}
 for(let id of t.ids){let q=get(id);if(q.h===p.h||q.friend===p.id||q.parents.includes(p.id)){q.grief=100;q.mood=Math.max(0,q.mood-30);if(q.friend===p.id){q.friend=0;q.bond=0}}}
 t.ids.splice(t.ids.indexOf(p.id),1);
 if(!t.id||w.pinned.includes(p.id))log(p.name+'因'+why+'离世，'+(age(p)>=2?'享年':'生于'+date(p.born)+'，')+families.ageText(p)+'。','death',p.id);
 if(t.leader===p.id)elect(t);
 cleanHouses(t)
}
function birth(t,p){
 let f=get(p.father),baby=person(t,p.h,int(2),0,null,[p.id,f.id]);t.births++;p.gest=0;
 p.why='刚刚生下了'+baby.name;p.lastBirth=w.day;p.youngest=baby.id;p.cool=w.day+360+int(180);p.health=Math.max(1,p.health-7);p.energy=20;
 memo(baby,'在'+t.name+'出生。');memo(p,'迎来孩子'+baby.name+'。');if(f.death==null)memo(f,'迎来孩子'+baby.name+'。');
 if(!t.id)log(p.name+'的孩子'+baby.name+'出生了。','life',baby.id)
}
function adoption(t,ps){
 let adults=ps.filter(p=>age(p)>=16),homes=new Set(adults.map(q=>q.h));
 if(!adults.length)return;
 for(let p of ps)if(!homes.has(p.h)){
  let kin=adults.filter(q=>q.parents.some(i=>p.parents.includes(i))||p.parents.some(i=>get(i).parents.includes(q.id)));
  let parent=(kin.length?kin:adults).reduce((a,b)=>a.care>b.care?a:b);
  let old=p.h;
  t.houses[parent.h].food+=t.houses[old].food;t.houses[old].food=0;
  for(let q of ps)if(q.h===old){
   q.h=parent.h;q.guardian=parent.id;memo(q,'被'+parent.name+'接回家照料。');memo(parent,'接纳失去照顾的'+q.name+'。');
   if(!t.id)log(parent.name+'把'+q.name+'接回家中照料。','life',q.id)
  }
 }
 cleanHouses(t)
}
function social(t,ps,days){
 adoption(t,ps);
 let singles=ps.filter(p=>!p.spouse&&age(p)>=18&&!p.gest);
 for(let p of ps){
  let a=age(p),q=pick(ps);
  if(q&&p.h!==q.h&&a>5){
   if(!p.friend||get(p.friend).tribe!==p.tribe||get(p.friend).death!=null||rnd()<.04){p.friend=q.id;p.bond=10}
   else {p.bond=Math.min(100,p.bond+3+int(7));if(p.bond>=60&&p.bond<69&&!p.mem.some(m=>m[1].includes(get(p.friend).name+'成为挚友')))memo(p,'与'+get(p.friend).name+'成为挚友。')}
  }
  if(!p.spouse&&a>=18&&!p.gest&&rnd()<.34){
   let match=singles.filter(r=>compatible(p,r));
   if(match.length)marry(t,p,match.sort((x,y)=>(x.id===p.friend?-30:Math.abs(age(x)-a))-(y.id===p.friend?-30:Math.abs(age(y)-a)))[0])
  }
  if(p.sex&&p.spouse&&!p.gest&&a>=18&&a<45&&p.cool<=w.day){
   let q=get(p.spouse),plan=families.outlook(t,p,days);
   if(rnd()<plan.chance){
    p.gest=w.day+265+int(14);p.father=q.id;
    memo(p,'与'+q.name+'一起等待孩子出生。');memo(q,'与'+p.name+'一起等待孩子出生。');
    if(!t.id)log(p.name+'有了身孕，她和'+q.name+'约三个季节后将迎来孩子。','life',p.id)
   }
  }
  if(p.health<65||p.trust<35)p.prestige*=.98
 }
}
function relocate(t){
 if(!t.id&&t.ids.length>6&&w.day%90===0){
  let ps=folk(t);
  let unhappy=ps.filter(p=>(p.trust<38||p.full<35)&&age(p)>=18&&p.will>.3);
  t.unrest=unhappy.length>ps.length*.18?t.unrest+1:Math.max(0,t.unrest-1);
  if(unhappy.length&&rnd()<.86){
   let p=pick(unhappy),group=ps.filter(q=>q.h===p.h),u=host(t,group);
   if(t.unrest>=2&&w.tribes.length<tribeNames.length&&t.wood>=10&&t.stone>=3){
    t.wood-=10;t.stone-=3;
    u=tribe(w.tribes.length,0);u.wood=10;u.stone=3;u.herb=0;u.know={...t.know};u.relation=-18;u.shelter=4;
    let hs=[...new Set([p.h,...unhappy.map(a=>a.h)])].slice(0,Math.max(1,Math.floor(Object.keys(t.houses).length/3)));
    for(let h of hs)transfer(t,u,ps.filter(q=>q.h===h));
    t.unrest=0;log('分裂！'+p.name+'等人另立了'+u.name+'部落。','world',p.id)
   }else if(u&&group.length<t.ids.length){transfer(t,u,group);log(p.name+'一家失去信心，投奔了'+u.name+'。','world',p.id)}
  }
 }
}
// Only move once per day. Evaluate food, kin and space after the whole family moves in.
function host(t,group){
 let best,high=-Infinity;
 for(let u of w.tribes){
  if(t===u||!u.ids.length||(t.id?Math.min(t.relation,u.id?u.relation:100):u.relation)<-15)continue;
  let site=families.destination(u,group);
  if(site.days<25+25*(u.scarcity||0)||site.room<0)continue;
  if(site.score>high){best=u;high=site.score}
 }
 return best
}
// Families can leave a hungry camp before illness and undernutrition become fatal.
function seekRefuge(t){
 const winter=season()===3,untilSpring=360-w.day%360;
 if(t.food>=t.ids.length*(winter?untilSpring*.5+4:4))return;
 const s=summary(t),urgent=t.food<s.need*3;
 // Households with dependents can leave before running out of winter provisions.
 if(!urgent&&(!winter||w.day%12||s.days>=untilSpring*.5))return;
 const candidates=[...society.group(t,s.ps).values()].filter(g=>{
  if(!g.adults.length||g.ps.length===t.ids.length||g.ps.some(p=>p.moved===w.day))return false;
  return urgent?g.days<1.5&&g.ps.some(p=>p.full<76||p.will>.75&&p.trust<75):
   g.dependents&&g.days<untilSpring*.18&&!g.ps.some(p=>p.moved!=null&&w.day-p.moved<90)
 });
 for(const g of candidates.sort((a,b)=>b.rep.bold-a.rep.bold)){
  const u=host(t,g.ps);
  if(!u)continue;
  if(!urgent&&families.destination(u,g.ps).days<s.days+20)continue;
  if(rnd()>.48+.35*g.rep.bold)return;
  transfer(t,u,g.ps);
  if(!t.id||!u.id)log(g.rep.name+'一家'+(urgent?'在'+t.name+'缺粮':'担心存粮撑不过冬天')+'，动身迁往'+u.name+'。','world',g.rep.id);
  return
 }
}
function earlyHarvest(t=home(),preview=false,auto=false){
 let s=season();
 if(!t.b.field||!t.crop||s!==1)return '夏季田里有庄稼时可抢收';
 let need=folk(t).reduce((a,p)=>a+demand(p),0);
 let rate=clamp(.29+(w.day%90)/205,.29,.74);
 let cut=Math.floor(Math.min(Math.max(0,(t.crop-(t.green||0))*.5),need*(auto?2.4:5)/rate));
 if(!cut)return '留下一半庄稼等秋收，不能再抢收了';
 let gained=cut*rate;
 if(preview)return {cut,gained:Math.floor(gained),rate:Math.round(rate*100)};
 t.food+=gained;t.crop-=cut;t.green=(t.green||0)+cut;
 t.daily.in+=gained;
 if(!t.id)log((auto?'公粮见底，几户人家自行':'部落组织')+'抢收青穗，得到 '+Math.floor(gained)+' 份食物，耗去 '+cut+' 份预期秋粮。','build');
 return ''
}
function stepTribe(t){
 if(!t.ids.length)return;
 if(w.day-t.goodwillDay>=30){t.goodwill*=.86;t.goodwillDay=w.day}
 let s=season(),winter=s===3,rain=w.weather===2,dry=w.weather===3,cold=w.weather>=4,
 ps=folk(t),n=ps.length,need=0,sick=0,young=0,privateFood=0,land=t.land,b=t.b,pol=t.pol;
 for(let h of Object.values(t.houses)){privateFood+=h.food;h.work*=.956;h.received*=.956;h.short=Math.max(0,h.short-1);h.need=0;h.toddlers=0}
 for(let p of ps){
  const h=t.houses[p.h],ration=demand(p);
  need+=ration;h.need+=ration;
  if(p.sick)sick++;
  if(age(p)<4)young++;
  if(age(p)<3)h.toddlers++
 }
 let days=(t.food+privateFood)/need,crowd=Math.max(0,n/beds(t)-1),leader=get(t.leader),legit=leader?clamp(leader.prestige/60):0;
 families.rememberSeason(t,days);
 if(t.id&&w.day%15===0){
  t.pol.focus=days<35?0:t.project?2:1;
  if(!t.project)for(let k of [n+2>beds(t)?'hut':'store','store','net','well','field','herb','shop','hall','ditch','wall'])if(build(k,t))break
 }
 let foodBias=clamp(3.6-days*.045,.44,3.6)*(pol.focus===0?2.2:1)*(winter?1.82:1),
 take=[1.21,1,.68][pol.wild],farmers=0,care=0,teachers=0,work=0,woodUse=need*(winter?.184:cold?.19:s===0?.075:.04)*(1+crowd*.38),chill=(winter||cold)&&t.wood<woodUse,
 daily={in:0,out:0,loss:0},grown=0;
 t.wood=Math.max(0,t.wood-woodUse);
 let plants=[.96,1.16,1.42,.31][s]*(w.spell===0?.58:w.spell===3?1.26:dry?.56:rain?1.08:1), game=[1,1.06,1.18,.73][s]*(w.spell===0?.65:w.spell===2?.55:1),water=[1.12,1.04,.94,.51][s]*(w.spell===0?.48:dry?.64:1),
 tool=b.shop?1.32:knows(t,'tool')?1.09:1,grain=w.day%360;
 for(let p of ps){
  let a=age(p),h=t.houses[p.h],job,why,compliance=clamp(.12+p.trust*.006+p.care*.35-p.will*.17+legit*.08+t.goodwill*.007),follow=rnd()<compliance,
  exert=clamp(p.health/142+.39,.23,1)*clamp(p.energy/95+.41,.45,1)*(a<16?.5:a>=62?.7:1)*(p.gest?.82:1)*(.88+p.drive*.22);
  p.give=0;p.take=0;p.keep=0;p.helped=0;
  if(a<1){job='infant';why='在家中吃奶和睡觉'}
  else if(a<6){job='play';why=a<2?'依偎在家人身旁':'在营地追逐蝴蝶'}
  else if(p.health<17||p.energy<19||p.sick&&rnd()<.58||p.gest&&p.gest-w.day<16){job='rest';why=p.sick?'发热，需要静养':p.gest?'在家等待临盆':'身体疲惫，需要休息'}
  else if(families.recovering(p)){job='rest';why='分娩后留在家中休养'}
  else if(a<14){job='learn';why='跟随长辈学习手艺'}
  else{
   let mission=society.incentive(t,p);
   let fa=foodBias*(.6+p.skill.wild/65)*(h.food<1?1.35:1)*(follow?1:pol.focus===0?.54:1)*(p.full<78?2:1),
   craft=(.7+p.skill.craft/70)*(follow&&pol.focus===2?2.65:1),relax=pol.focus===3&&follow?2.2:1;
   let wa=fa*plants*(land.fruit/100+.05)*(1.6-p.bold),
   wb=fa*game*(land.game/100+.05)*(.51+p.bold)*take,
   wc=fa*water*(land.fish/100+.05)*(.78+b.net*.32),
   wd=b.field&&farmers<6*b.field&&grain<254&&(s===2?t.crop>0:t.crop<b.field*2240)?(s===2?3:1.45)*(.6+p.skill.grow/90)*(days<10&&s!==2?.59:1):0,
   we=craft*(t.wood<need*4?1.82:t.wood<need*13?.65:.03)*take*(.3+land.forest/120),
   wf=craft*(t.stone<70?.64:t.stone<160?.28:.006),
   wg=(.4+p.skill.heal/50)*(t.herb<need?.95:t.herb<120?.055:.003)*(winter?.28:1),
   wh=(t.project?1.9:0)*craft*(follow?1:.21),
   wi=(sick+young*.42)/n*6*(.25+p.care)*relax,
   wj=a>=32?.20*relax*(pol.rule===0?1.6:1):0,
   wk=(p.energy<45?1.85:.34)*relax*(1.35-p.drive);
   // Repeated days of combining work and childcare make staying with the children more attractive.
   if(h.toddlers)wi+=h.toddlers*(.35+p.care)*(1+(h.strain||0))*relax;
   if(society.sites[mission]){wh*=1.9;we*=1.44;wf*=1.44}
   if(mission==='care'||mission==='link')wi*=2.8;
   if(mission==='grove'){we*=.5;wb*=.65}
   if(mission==='fire')we*=2.9;
   if(['store','aid','fair'].includes(mission)){wa*=1.4;wb*=1.4;wc*=1.4}
   let roll=rnd()*(wa+wb+wc+wd+we+wf+wg+wh+wi+wj+wk);
   job=(roll-=wa)<0?'gather':(roll-=wb)<0?'hunt':(roll-=wc)<0?'fish':(roll-=wd)<0?'farm':(roll-=we)<0?'wood':(roll-=wf)<0?'stone':(roll-=wg)<0?'herb':(roll-=wh)<0?'build':(roll-=wi)<0?'care':(roll-=wj)<0?'teach':'rest';
   why=job==='care'?'照顾年幼或生病的族人':job==='teach'?'把经验讲给孩子们听':job==='rest'?'给自己放半天假':job==='farm'?(s===2?'赶在霜冻前收割':'照看河滩的幼苗'):job==='build'?'一起修建'+builds[t.project.k][0]:['wood','stone','herb'].includes(job)?(t.wood<need*4&&job==='wood'?'营火缺柴，需要补充':'为部落储备'+resources[job]):days<20?'存粮不够，得先找吃的':h.food<1?'家里的食物见底了':follow&&pol.focus===0?'响应部落的备粮倡议':job==='hunt'?'到林边寻找兽群的踪迹':job==='fish'?'沿浅滩寻找鱼群':'在林下寻找野果和块根'
  }
  p.job=job;p.why=why;
  let skill=jobSkill[job],eff=exert*(skill?.81+p.skill[skill]/129:1)*(.76+rnd()*.48),made=0;
  if(skill)p.skill[skill]=Math.min(100,p.skill[skill]+.19*(1-p.skill[skill]/105));
  if(job==='rest'||job==='play'||job==='infant'){p.energy+=24;p.health+=.18}
  else if(job==='learn'){let k=pick(['wild','heal','craft','grow']);p.skill[k]=Math.min(55,p.skill[k]+(knows(t,'word')?.32:.18));p.energy+=8}
  else if(job==='gather'){made=eff*2.15*plants*(.25+land.fruit*.009);land.fruit-=made*.044;learn(t,'seed',1)}
  else if(job==='hunt'){
   made=rnd()<.28+land.game*.004?eff*4.65*game*take*(.22+land.game*.009):0;
   land.game-=made*.051;if(rnd()<.002){p.health-=13;memo(p,'狩猎时受了伤。')}
  }else if(job==='fish'){made=eff*2.22*water*(.2+land.fish*.009)*(b.net?1.42:knows(t,'net')?1.12:1);land.fish-=made*(b.net?.036:.048);learn(t,'net',1)}
  else if(job==='wood'){let wood=eff*1.5*tool*take*(.15+land.forest*.009);t.wood+=wood;land.forest-=wood*.077;learn(t,'tool',1)}
  else if(job==='stone'){t.stone+=eff*.78*tool;learn(t,'tool',1)}
  else if(job==='herb'){t.herb+=eff*(winter?.08:.38);learn(t,'cure',1)}
  else if(job==='farm'){
   farmers++;learn(t,'farm',1);
   if(s===2){made=Math.min(t.crop,eff*10);t.crop-=made;t.harvest+=made}
   else grown+=eff*4.25*(dry&&!b.ditch?(b.well?.78:.35):1)*(b.ditch?1.45:1)
  }else if(job==='build'){work+=eff*tool*(pol.rule===2?1.24:1)}
  else if(job==='care'){care+=eff;learn(t,'cure',1);p.prestige+=.055}
  else if(job==='teach'){teachers++;learn(t,'word',b.hall?2:1);p.prestige+=.04}
  if(made>0){
   let share=[.30,.70,1][pol.share],hide=!follow&&p.will>.4&&pol.share!==0;
   if(hide){share-=.28;if(w.day-p.lastShare>90){memo(p,'担心家人挨饿，私下多留了一些收获。');p.lastShare=w.day}}
   p.give=made*share;h.work+=p.give;p.keep=made-p.give;t.food+=p.give;h.food+=made-p.give;p.prestige+=p.give*.009;daily.in+=made
  }
  p.energy=clamp(p.energy-(job==='hunt'||job==='build'?4.4:2.5)+(.5+p.full/100),0,100);
  p.prestige=Math.min(110,p.prestige*.99936);
 }
 society.careDay(t,ps);
 families.childcare(t,ps);
 for(let k in land){
  let regen=k==='forest'?.61:k==='fruit'?plants*1.15:k==='game'?(.69*land.forest/100+.13):.79;
  land[k]=clamp(land[k]+regen*[.86,1,1.24][pol.wild]*(1.2-land[k]/142),0,100)
 }
 t.crop=Math.min(b.field*2240,t.crop+grown);
 if(grain===269&&b.field){if(!t.id)log('秋收结束，田地共收获 '+Math.floor(t.harvest)+' 份食物。','build');t.crop=0;t.harvest=0;t.green=0}
 if(t.project&&(t.project.work+=work)>=builds[t.project.k][4]){
  let k=t.project.k;b[k]++;t.project=null;boost(t,'mood',4);if(!t.id)log(builds[k][0]+'建成。'+builds[k][1],'build')
 }
 if(s===1&&t.crop>1&&t.food<need*2.5){t.daily=daily;earlyHarvest(t,false,true)}
 let loss=t.food*(b.store?.0016:.0062)+(w.spell===0?t.food*(b.store?.001:.016):0)+Math.max(0,t.food-(b.store?2100+b.field*1450:320)-need*18)*.027;t.food-=loss;daily.loss=loss;
 for(let k in t.houses){let h=t.houses[k];let spoil=h.food*(w.spell===0?.018:.006);h.food-=spoil;daily.loss+=spoil}
 if(t.food<need*1.3||pol.share===2)ps.sort((a,b)=>(a.full-a.care*12)-(b.full-b.care*12));
 let shareCare=clamp(care/(sick+young*.35+1)),exposure=(.00064+(sick/n)*.048)*(b.well?.60:1)*(1+crowd*.68)*(winter?1.45:1)*(1-shareCare*.4),dead=[];
 for(let p of ps){
  let a=age(p),h=t.houses[p.h],eat=demand(p);
  let reserve=t.food>need*4&&pol.ration!==0?h.need*[1.25,.45,0][pol.share]:0;
  let own=Math.min(Math.max(0,h.food-reserve),eat),from=Math.min(t.food,Math.max(0,eat*[.8,1,1.1][pol.ration]-own));
  h.received+=from;
  h.food-=own;t.food-=from;
  if(own+from<eat&&p.friend&&p.bond>35){
   let q=get(p.friend),f=q?.tribe===t.id?t.houses[q.h]:null;
   if(f&&q.h!==p.h&&q.death==null&&f.food>3&&q.care>.35){let gift=eat-own-from;f.food-=gift;own+=gift;q.prestige+=.08;p.helped=q.id;society.emergencyGift(t,p,q,gift);
    if(!p.lastGift||w.day-p.lastGift>80){
     p.lastGift=w.day;p.bond=Math.min(100,p.bond+8);
     memo(p,'断粮时，'+q.name+'从家里拿来了口粮。');memo(q,'拿出余粮帮助了'+p.name+'。');
     if(!t.id&&w.day-(t.lastGift||-99)>14){log(q.name+'拿出自家的余粮，帮'+p.name+'填饱了肚子。','life',q.id);t.lastGift=w.day}
    }
   }
  }
  let fallback=0;
  if(a>=6&&p.full<62&&own+from<eat){
   fallback=Math.min(eat-own-from,eat*(.09+p.skill.wild/290+p.drive*.13)*(winter?.75:1));
   daily.in+=fallback;daily.out+=fallback
  }
  let ratio=(own+from+fallback)/eat;p.take=from;daily.out+=own+from;
  p.full=clamp(p.full+(ratio>=.995?2.4:(ratio-.97)*12),0,100);
  if(p.full<68)h.short=7;
  let medicine=false;
  if(p.sick){
   if(t.herb>=.22){medicine=true;t.herb-=.22}
   p.sick-=1+(medicine?.75:0)+shareCare*.35+(p.caredBy?.75:0)+b.herb*.45;
   p.health-=medicine?(knows(t,'cure')?.72:1.24):2.7;
   if(p.sick<=0){p.sick=0;memo(p,'病后恢复，重新走出了屋子。')}
  }else if(rnd()<exposure*(a<5||a>58?1.7:1)){
   p.sick=15+int(12);memo(p,'病倒了，需要草药和休养。')
  }
  if(p.job==='learn'&&teachers>0){let k=pick(['wild','heal','craft','grow']);p.skill[k]=Math.min(75,p.skill[k]+.17)}
  if(p.grief>0)p.grief--;
  p.health=clamp(p.health+(p.full>62&&!p.sick?.15+shareCare*.13:0)-(p.full<50?(55-p.full)*(.026+.026*p.drive+.014*p.bold+(a<5||a>64?.014:0)):0)-(chill?.48:0)+(p.caredBy?.21:0)-(winter?Math.min(.44,crowd*.24):0)-(cold?.075:0)+(ratio>1?.11:0),0,100);
  let happiness=clamp(3+.36*p.full+.32*p.health+(p.spouse?7:0)+p.bond*.048+(t.party>w.day?16:0)-(p.grief?23:0)-(p.sick?20:0)-crowd*14+(ratio>1?5:0),0,100);
  p.mood=clamp(p.mood*.955+happiness*.045,0,100);
  let target=5+t.goodwill*.54+p.mood*.75+legit*9+(b.hall?5:0)+(pol.rule===1?5:pol.rule===2?-15*p.will:0)+(pol.share===2?(p.care-p.will)*25:pol.share===0?(p.will-p.care)*15:0)-(chill?18:0)-(p.full<60?18:0)-(t.shock>w.day?23:0);
  p.trust=clamp(p.trust*.987+target*.013,0,100);
  let hazard=(a<1?.000168:a<5?.000047:a<45?.000011:.000034*Math.exp((a-45)/10))*(p.sick?7:1)*(1+(100-p.health)/60)*(knows(t,'cure')?.85:1);
  if(p.health<=0||rnd()<hazard)dead.push([p,p.full<40?'饥饿':p.sick?'病痛':chill?'严寒':a>=55?'衰老':p.job==='hunt'?'狩猎意外':'意外']);
  else if(p.gest&&p.gest<=w.day)birth(t,p);
 }
 for(let [p,why] of dead)die(t,p,why);
 if(!t.ids.length){if(t.id)log(t.name+'部落最后一堆火熄灭了。','world');return}
 if(dead.length&&w.day%30!==0)adoption(t,folk(t));
 if(w.day%30===0)social(t,folk(t),days);
 if(w.day%5===0)society.exchanges(t,folk(t));
 if(w.day%360===0||!t.leader&&w.day%30===0)elect(t);
 t.stone=Math.min(500+t.ids.length*2,t.stone);t.herb*=.998;t.daily=daily
}
function event(k){
 let t=home(),s=summary(t),u=pick(w.tribes.filter(a=>a.id&&a.ids.length)),v=s.ps.find(p=>p.job==='hunt')||s.ps[0],chief=get(t.leader)||v;
 if(!k){
  let pool=['teach','feast','contest','wood','storage','justice'];
  if(u){pool.push('visitor','visitor');if(u.herb>=8)pool.push('envoy')}
  if(s.sick)pool.push('ill','ill');if(s.days<17)pool.push('lean','lean');if(s.ps.length>beds(t))pool.push('crowd');
  if(t.land.game<60)pool.push('wood');if(s.ps.some(p=>age(p)>=6&&age(p)<16))pool.push('learn');
  k=pick(pool.filter(i=>i!==w.lastEvent))
 }
 let poor=s.ps.slice().sort((a,b)=>a.full-b.full||t.houses[a.h].food-t.houses[b.h].food)[0],
 hoarder=s.ps.filter(p=>p.lastShare&&w.day-p.lastShare<60&&age(p)>=16).sort((a,b)=>b.will-a.will)[0],
 needAid=poor&&poor.full<67&&t.food>8;
 if(k!=='first'&&needAid&&w.lastEvent!=='aid')k='aid';
 else if(k!=='first'&&hoarder&&w.lastEvent!=='stash'&&(t.pol.share===2||k==='justice'))k='stash';
 const guest=k==='visitor'&&u?families.petition(u,t):null;
 if(k==='visitor'&&!guest)k=s.ps.some(p=>age(p)>=6&&age(p)<16)?'learn':'wood';
 let cards={
 aid:['空了的陶罐',poor.name+'最近常常吃不饱，家里剩下 '+Math.floor(t.houses[poor.h].food)+' 份粮。有人请求从公共储备里拨一份给这家人。',['拨一袋口粮','从公仓拨 8 份给这户，家人对部落的信任提高。','food',8],['恢复按需分配','取消节粮，落实按需供给，所有家庭都能受益。'],['坚持现有办法','不动用库存，这户会对部落更失望。']],
 stash:['多留的一份',(hoarder?.name||'猎手')+'悄悄多留了一些食物，被同伴看见了。大家围在火边，等首领裁决。',['公开宽免','这户重拾信心，其他家庭的信任 −2。'],['收回余粮','取走这家一半的私粮，其他族人信任 +2，这家人会记住此事。'],['重议分粮','改为各户自留，今后只交三成。']],
 first:['第一份猎物',v.name+'扛回猎物。十户人家围着篝火，有人提议把收获都交给部落，也有人想先养活家人。今后怎么分？',['公私兼顾','约七成交给部落，余下归各家。'],['全部入仓','照顾弱者，但有人会私藏收获。'],['多留给家人','只收三成，家庭间的差距会拉大。']],
 feast:['河岸的夜宴','有人提议拿出存粮，让各家来火边唱歌。',['围火聚餐','花费 38 食物，30 天内心情改善。','food',38],['只讲旧事','节省口粮，口传经验 +20。']],
 contest:['谁来拿火把',chief.name+'的决定遭到质疑，几个猎人要求重新推举带头人。',['交给大家','改为众人推举，信任 +5。'],['维持原议','维持制度，首领声望 +10，信任 −4。']],
 visitor:['山口的来客',guest&&u.name+'的'+guest.name+'一家 '+guest.size+' 口，'+guest.why+'，希望在这里安家。',['分出一块地','接纳一家人，消耗 24 食物。','food',24],['送些草药','赠出 3 草药，两部关系 +10。','herb',3],['婉拒请求','留住物资，关系 −4。']],
 envoy:['河对岸的信使',u?.name+'的使者带来一包草药，想借用我们的木材修补屋顶。',['换取药材','给出 24 木材，换入 8 草药，关系 +8。','wood',24],['让他们回去','关系 −3。']],
 ill:['火堆旁的咳声','最近已有 '+s.sick+' 人染病。有人主张立刻分药，也有人想等病情加重再用。',['集中照料','用 4 草药缩短病程，信任 +3。','herb',4],['改变劳动安排','倡议休养，直至你再次调整。']],
 lean:['见底的陶罐','各家的食物合计只够约 '+s.days+' 天，族人想知道接下来怎么办。',['动员寻找食物','改为备粮，恢复按需分配。'],['缩减口粮','实行节省配给，留意饥饿人数。']],
 teach:['石屑里的秘密',v.name+'想召集有经验的人，试试新的打磨方法。',['腾出时间','消耗 16 食物，磨石经验 +70，成技后改学口传。','food',16],['照常劳作','保留口粮，心情 −2。']],
 wood:['追到密林深处','猎手在河谷发现了一群带着幼崽的鹿。应该继续追猎吗？',['放它们走','兽群恢复 12，族人信任 +2。'],['带肉回家','入库 45 食物，兽群减少 18。']],
 storage:['泥墙漏雨','几个储粮陶罐进了水。修补棚顶需要一批好木头。',['加盖棚顶','花费 12 木材，信任 +2。','wood',12],['抢救干粮','损失当前公粮的 6%。']],
 justice:['不见的口粮','有人说邻居多拿了食物，可谁也拿不出证据。几家人吵到了火堆前。',['召集各家核对','用 10 食物款待大家，信任 +6。','food',10],['让首领裁定','首领声望 +8，信任 −3。']],
 crowd:['挤在屋檐下','人比床位多。夜里越来越冷，长者建议搭一处简易棚屋。',['先搭棚子','消耗 16 木材，增加 3 个床位。','wood',16],['留着木材','心情 −4，可自行修建长屋。']],
 learn:['孩子的第一把石刀','年轻人想跟随老猎手出门，熟悉附近的山路。',['组织学艺','花费 12 食物，少年采猎技能 +8。','food',12],['留在营地','口传经验 +18。']]
 };
 let [title,body,...choices]=cards[k];
 w.event={k,title,body,choices,u:u?.id,who:k==='aid'?poor.id:k==='stash'?hoarder.id:k==='contest'?chief.id:k==='first'||k==='teach'?v.id:0,deadline:w.day+(k==='first'?30:40)};if(guest)w.event.guest=guest.h;w.event.poll=society.ballot(w.event);w.lastEvent=k;
 if(k!=='first')log('议事 · '+title+'，等待你的意见。','event')
}
function decide(i,delegated=false){
 let e=w.event;if(!e||!e.choices[i])return false;
 let [label,desc,r,n]=e.choices[i],t=home(),u=w.tribes[e.u],p=get(t.leader);
 if(r&&t[r]<n)return false;
 if(r)t[r]-=n;
 let mood=n=>boost(t,'mood',n),trust=n=>boost(t,'trust',n),rel=n=>{if(u)u.relation=clamp(u.relation+n,-100,100)};
 switch(e.k){
 case 'aid':case 'stash':{
  let q=get(e.who),f=q&&q.tribe===0&&q.death==null?t.houses[q.h]:null;
  if(!f){if(r)t[r]+=n;break}
  let aid=e.k==='aid';
  if(aid&&i===0)f.food+=n;
  if(aid&&i===1)policy('ration',1);
  if(!aid&&i===1){let amount=f.food*.5;t.food+=amount;f.food-=amount}
  if(!aid&&i===2)policy('share',0);
  for(let m of folk(t)){
   let diff=m.h===q.h?(aid?[14,4,-12]:[11,-19,4])[i]:aid?0:[-2,2,0][i];
   m.trust=clamp(m.trust+diff,0,100)
  }
  memo(q,'关于自家的口粮，部落决定「'+label+'」。');break
 }
 case 'first':policy('share',[1,2,0][i]);break;
 case 'contest':if(!i)policy('rule',1);else if(p)p.prestige+=10;trust(i?-4:5);break;
 case 'feast':if(!i)t.party=w.day+30;else learn(t,'word',20);break;
 case 'envoy':if(!i){let sent=Math.min(8,u.herb);u.herb-=sent;t.herb+=sent;u.wood+=n}rel(i?-3:8);break;
 case 'visitor':{
  if(i===1&&u)u.herb+=n;
  if(i){rel(i===1?10:-4);break}
  // Saves from the original version did not keep the petitioner's household.
  const h=e.guest??get(u?.ids[0])?.h,ps=u?folk(u).filter(q=>q.h===h):[];
  if(!ps.length||!ps.some(q=>age(q)>=16)){t.food+=n;break}
  transfer(u,t,ps);log(ps[0].name+'一家 '+ps.length+' 人迁入了河谷。','world',ps[0].id);break
 }
 case 'ill':if(!i){for(let p of folk(t))p.sick=Math.max(0,p.sick-12);trust(3)}else policy('focus',3);break;
 case 'lean':policy('ration',i?0:1);if(!i)policy('focus',0);break;
 case 'teach':if(!i)learn(t,knows(t,'tool')?'word':'tool',70);else mood(-2);break;
 case 'wood':t.land.game=clamp(t.land.game+(i?-18:12),0,100);if(i)t.food+=45;else trust(2);break;
 case 'storage':if(!i)trust(2);else t.food*=.94;break;
 case 'justice':trust(i?-3:6);if(i&&p)p.prestige+=8;break;
 case 'crowd':if(!i)t.shelter+=3;else mood(-4);break;
 case 'learn':if(!i){for(let q of folk(t))if(age(q)>=6&&age(q)<16)q.skill.wild=Math.min(100,q.skill.wild+8)}else learn(t,'word',18);break
 }
 let result=society.react(e,i);
 if(e.k==='first')tasks.recordChoice();
 log((delegated?'族人商议':'议定')+'「'+e.title+'」 · '+label+'，'+result.support+' 人支持。','event');w.event=null;w.nextEvent=w.day+76+int(75);return true
}
function delegate(){
 let e=w.event;if(!e)return;
 let i=society.popular(e);
 for(let n=0;n<e.choices.length;n++)if(decide((i+n)%e.choices.length,true))return
}
function action(k,id,check=false){
 let t=home(),u=w.tribes[id],err='',msg='';
 if(k==='feast'||k==='relief'){
  let cost=k==='feast'?Math.ceil(t.ids.length*1.5):5,delay=k==='feast'?90-w.day+w.lastFeast:15-w.day+w.lastRelief;
  if(delay>0)return delay+' 天后可用';
  if(k==='feast'&&t.food<cost)return '食物不足';
  if(k==='relief'&&(t.herb<cost||!folk(t).some(p=>p.health<80||p.sick)))return t.herb<cost?'草药不足':'无人需要救治';
  if(check)return '';
  if(k==='feast'){t.food-=cost;t.party=w.day+40;boost(t,'trust',6);boost(t,'mood',8);w.lastFeast=w.day;log('各家在火边分享食物，四十天内心情改善。','home')}
  else {t.herb-=cost;w.lastRelief=w.day;for(let p of folk(t))if(p.health<80||p.sick){p.health=Math.min(100,p.health+15);p.sick=Math.max(0,p.sick-10)}log('分发草药，伤病者得到了照料。','home')}
  return ''
 }
 if(!u||!u.ids.length)return '已消亡';
 if(u.contact>w.day)return (u.contact-w.day)+' 天后可用';
 let trade=k==='buy'||k==='sell'||k==='timber',give=k==='gift';
 if(k==='buy'&&(u.food<60||t.wood<28))err='对方缺粮或木材不足';
 if(k==='timber'&&(u.wood<32+u.ids.length*2||t.food<72))err='邻部要留够柴，交换需 72 份公粮';
 if(k==='buy'&&u.food<60+u.ids.length*6)err='邻部自己的余粮也不足';
 if(k==='sell'&&(u.stone<20||t.food<55))err='对方缺石或粮食不足';
 if(trade&&u.relation<-10)err='关系紧张';
 if(give&&t.food<30)err='食物不足';
 if(k==='ally'&&u.relation<50)err='需要关系 50';
 if(k==='ally'&&u.ally)err='已结盟';
 if(k==='share'&&(!u.ally||!Object.keys(tech).some(k=>!knows(t,k)&&u.know[k]>t.know[k])))err=u.ally?'目前没有可学的新经验':'需要结盟';
 if(k==='raid'&&folk(t).filter(p=>age(p)>=16&&p.health>40).length<6)err='人手太少';
 if(err||check)return err;
 u.contact=w.day+(give?45:trade?28:90);
 if(k==='buy'){t.wood-=28;u.wood+=28;t.food+=60;u.food-=60;msg='换回 60 食物'}
 if(k==='timber'){t.food-=72;u.food+=72;t.wood+=32;u.wood-=32;msg='换回 32 木材'}
 if(k==='sell'){t.food-=55;u.food+=55;t.stone+=20;u.stone-=20;msg='换回 20 石料'}
 if(trade)u.relation+=5;
 if(give){t.food-=30;u.food+=30;u.relation+=16+t.b.hall*4;msg='送去食物，双方关系改善'}
 if(k==='ally'){u.ally=true;tasks.check();msg='约定在饥荒时互相支援'}
 if(k==='share'){let key=Object.keys(tech).find(k=>!knows(t,k)&&u.know[k]>t.know[k]);learn(t,key,Math.min(130,u.know[key]-t.know[key]));msg='交流了「'+tech[key][0]+'」经验'}
 if(k==='raid'){
  u.ally=false;u.relation-=70;boost(t,'trust',-7);
  let strength=a=>folk(a).reduce((n,p)=>n+(age(p)>=16?p.health/100:0),0);
  if(rnd()<strength(t)/(strength(t)+strength(u)*(1+u.b.wall))){let x=Math.min(110,u.food*.45);u.food-=x;t.food+=x;msg='抢到 '+Math.floor(x)+' 食物，关系破裂'}
  else {for(let p of folk(t))if(age(p)>=16&&rnd()<.32)p.health=Math.max(5,p.health-35);msg='突袭失败，队伍狼狈返回'}
 }
 u.relation=clamp(u.relation,-100,100);log(u.name+' · '+msg+'。','world');return ''
}
function neighbors(){
 let t=home();
 for(let u of w.tribes.slice(1)){
  if(!u.ids.length)continue;
  if(u.ally&&u.food>u.ids.length*22&&t.food<t.ids.length*9){let gift=Math.min(u.food*.1,65);t.food+=gift;u.food-=gift;log(u.name+'送来 '+Math.floor(gift)+' 份救济粮。','world')}
  if(u.ally&&t.food>Math.max(40,t.ids.length*22)&&u.food<u.ids.length*9){t.food-=40;u.food+=40;log('依照盟约，给'+u.name+'送去 40 份粮。','world')}
  if(u.relation<-25&&rnd()<.24){let x=Math.min(80,t.food*.18)*(t.b.wall?.18:1),y=Math.min(t.wood,16)*(t.b.wall?.18:1);t.food-=x;t.wood-=y;u.food+=x;u.wood+=y;t.shock=w.day+45;log(u.name+'趁夜袭营，损失 '+Math.ceil(x)+' 食物和 '+Math.ceil(y)+' 木材。','world')}
  if(w.day%90===0&&!u.ally)u.relation=clamp(u.relation+int(9)-4,-100,100);
  if(w.day%180===0&&rnd()<.7){
   let a=folk(t).filter(q=>!q.spouse&&age(q)>=18&&age(q)<42),b=folk(u).filter(q=>!q.spouse&&age(q)>=18&&age(q)<42);
   if(a.length&&b.length&&u.relation>=10){
    let p=pick(a),q=b.find(q=>compatible(p,q));
    if(q){
     const homeGroup=families.dependents(t,p),awayGroup=families.dependents(u,q);
     if([...homeGroup,...awayGroup].some(k=>k.moved===w.day))continue;
     const here=families.destination(t,awayGroup),there=families.destination(u,homeGroup);
     if(!there.viable&&!here.viable)continue;
     const leave=!here.viable||there.viable&&there.score>here.score,site=leave?there:here;
     const dest=leave?u:t,group=leave?homeGroup:awayGroup;
     transfer(leave?t:u,dest,group);marry(dest,p,q);
     const msg=p.name+'和'+q.name+'在'+dest.name+'安家，'+(site.kin?'附近有亲人能搭把手。':site.room>=0?'搬过去后有住处和口粮。':'粮食够吃，暂时要挤一挤。');
     if(leave)log(msg,'world',p.id);else log(msg,'world',q.id)
    }
   }
  }
 }
}
// A second mandate allows families to act on their vote, including when no player is present.
// Try a blocked building again later. Once a custom has changed, player changes take precedence.
function carryOut(mayChangeShares=true){
 let q=w.promise,t=home();if(!q)return;
 const site=society.sites[q.kind];
 if(site&&!t.project&&t.b[site]<q.target)build(site);
 if(q.assigned)return;
 q.assigned=true;
 if(q.kind==='fire')policy('focus',2);
 if(q.kind==='store'||q.kind==='aid'){policy('focus',0);policy('ration',1)}
 if(q.kind==='care')policy('focus',3);
 if(q.kind==='fair'&&mayChangeShares)policy('share',0);
 if(q.kind==='grove')policy('wild',2);
 if(q.kind==='link'||q.kind==='care'){
  let gs=[...society.group(t).values()].filter(g=>g.adults.length&&!t.pairs.some(z=>z.end>w.day&&(z.a===g.h||z.b===g.h))).sort((a,b)=>a.days-b.days);
  if(gs.length>1)society.introduction(gs[0].h,gs[gs.length-1].h)
 }
}
function tick(){
 if(w.ended)return;
 if(w.auto&&w.event)delegate();
 if(w.manage&&w.promise)carryOut();
 w.day++;
 society.weatherDay();
 for(let t of w.tribes)stepTribe(t);
 // A person who crossed the valley must not work, eat or undergo a second birth check that day.
 if(w.day%90===0)relocate(home());
 if(w.day%6===0)for(let t of w.tribes)if(t.ids.length>6)seekRefuge(t);
 if(!home().ids.length){w.ended=true;log('最后一堆火熄灭了。','death');return}
 if(w.day%30===0)neighbors();
 if(w.day%90===0){let s=summary();log(seasons[season()]+'季到来。'+s.ps.length+' 位族人，余粮可用约 '+s.days+' 天。','season')}
 if(w.day%360===0)annal();
 if(w.event&&['visitor','envoy'].includes(w.event.k)){
  let u=w.tribes[w.event.u];
  if(!u?.ids.length||w.event.k==='envoy'&&u.herb<8||w.event.guest&&!folk(u).some(p=>p.h===w.event.guest&&age(p)>=16)){log('邻部的情况有变，这次请求作罢。','world');w.event=null;w.nextEvent=w.day+25}
 }
 if(w.event&&['aid','stash'].includes(w.event.k)){
  let q=get(w.event.who);
  if(q.death!=null||q.tribe!==0){w.event=null;w.nextEvent=w.day+60}
 }
 society.publicDay();
 if(!w.event&&!w.promise&&w.day>=w.nextEvent)event();
 if(w.event&&(w.auto||w.day>=w.event.deadline))delegate();
 tasks.check()
}
return {start,carryOut,earlyHarvest,get w(){return w},load(state){w=state;society.init();families.restore();tasks.init()},tasks,families,society,tick,home,get,folk,age,demand,date,season,year,summary,colors,resources,skills,jobs,policies,builds,tech,knows,cost,beds,stage,weather,seasons,build,canBuild,cancel,policy,decide,delegate,action,clamp};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Sim;
