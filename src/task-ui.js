// The same next step is shown on the map and in the task list.
const journey=S.tasks;
function buildStep(t,k){
 const b=S.builds[k],pr=t.project,[wood,stone]=S.cost(t,k);
 if(pr?.k===k){
  let pct=fl(pr.work*100/b[4]);
  return {a:'watchBuild',label:'观看施工 · 1×',hint:`已完成 ${pct}%。推进时间，让愿意帮忙的人来营建。${t.pol.focus===2?'已倡议营造。':'在「政令」里倡议营造，可鼓励更多人参加。'}`}
 }
 if(pr)return {a:'build:'+k,label:'查看已有工程',hint:`正在修建${S.builds[pr.k][0]}，完工或停建后才能再动工。`};
 if(!S.knows(t,b[6]))return {a:'tech',label:'查看技艺',hint:`先靠${S.tech[b[6]][1]}掌握「${S.tech[b[6]][0]}」。`};
 let need=[t.wood<wood?'木材 '+Math.ceil(wood-t.wood):'',t.stone<stone?'石料 '+Math.ceil(stone-t.stone):''].filter(Boolean);
 return {a:'build:'+k,label:'修建'+b[0],hint:need.length?'还缺'+need.join('、')+'。可以倡议营造，鼓励大家备料。':`需要 ${wood} 木材、${stone} 石料和 ${b[4]} 工日。材料已备齐，点「动工」就能开工。`}
}
function contractStep(t,q){
 let site=C.sites[q.kind],[a,label,hint]=aids[q.kind];
 if(site)return buildStep(t,site);
 if(q.kind==='fair'&&t.pol.share===0)return {a:'network',label:'检查各家存粮',hint:'已改为各户自留。每隔十天清点一次，缺粮的家庭可以向公仓求助。'};
 return {a,label,hint}
}
function chapterInfo(t,s){
 const key=journey.current(),index=journey.chapters.findIndex(c=>c[0]===key);
 let [,short,title,goal]=journey.chapters[index]||['','传承','火种已经传下去','六章都已完成。你还可以继续治理，看看他们会怎样养育下一代。'];
 let step={a:'book',label:'翻看史册',hint:'回顾这些年在河谷出生、长大和离开的人。'},extra,progress='';
 if(key==='share'){
  step={a:'event',label:'分猎物',hint:'先听听猎手和各家的意见。多留在公仓，能照应病弱的人。多分给各家，勤快的家庭会有更多余粮。'};
  extra=['voices','看谁支持哪一边']
 }else if(key==='pledge'){
  const q=state.promise,e=state.event;
  if(q){
   step=contractStep(t,q);extra=['promise','查看约定'];
   progress=`${S.get(q.who).name} · ${q.title}　剩 ${q.end-state.day} 天　${C.progress(q).label}`;
   if(t.project&&t.project.k===C.sites[q.kind])extra=['runTo','推进到结果']
  }else if(e){
   step={a:'event',label:e.plans?'听两家的提议':'参与议事',hint:e.plans?e.body:'先处理「'+e.title+'」。下一次两家提出请求时，挑一件你能办到的事。'};
   extra=['voices','看大家的立场']
  }else{
   let d=Math.max(1,(state.nextPetition||state.day+90)-state.day),a=C.readiness(t),n=Math.min(d,90);
   progress=`${a.n-a.ready} 户私粮不足两天 · 公仓还能供全村吃 ${fl(t.food/(s.need||1))} 天`;
   step={a:'journeyRun:'+n,label:'推进 '+n+' 天',hint:(!state.promiseCount?'看看分粮后谁家吃紧。':'还有机会。下一次听到两家的提议时，可以重新许诺。')+`约 ${d} 天后各家会围火商量。`};
   extra=['network','看看各家的粮袋']
  }
 }else if(key==='spring'){
  let d=360-state.day%360;
  progress=`距开春 ${d} 天 · ${s.starve} 人挨饿 · 余粮 ${s.days} 天`;
  step=s.starve||s.days<10?{a:'policy',label:'调整口粮',hint:'倡议备粮，按需发放。公粮不足时，也可以找邻部换粮。'}:
   !t.b.store?buildStep(t,'store'):{a:'nature',label:'查过冬储备',hint:'粮食暂时够了，留意入冬后的木柴和草药消耗。'};
  extra=['journeyRun:'+(90-state.day%90),'推进到下季']
 }else if(key==='crop'){
  progress=`河滩田 ${t.b.field} 块 · 在田作物 ${fmt(t.crop)} 份 · 公粮 ${fl(t.food/(s.need||1))} 天`;
  step=t.b.field?{a:'policy',label:'倡议备粮',hint:'春夏照看田地，入秋后等族人收割。青穗抢收不算秋收。'}:buildStep(t,'field');
  extra=t.b.net?['nature','查看公粮']:['build:net','走捕鱼路线']
 }else if(key==='skill'||key==='adult'){
  const child=journey.children(t)[0];
  progress=child?`${child.name} · ${S.families.ageText(child)} · 最高技艺 ${fl(journey.ability(child))} 点`:`${s.gest} 人有孕 · ${S.beds(t)} 个床位 · ${t.ids.length} 位族人`;
  step=child?{a:'person:'+child.id,label:'看看'+child.name,hint:key==='skill'?'孩子满六岁后可以学艺。倡议休养，鼓励长者传授经验。':'留好口粮、木柴和床位，照看生病的孩子。可在档案中关注他的成长。'}:
   {a:'people:1',label:'看看各家',hint:'安顿好住所和口粮。伴侣会按年龄、身体和家庭状况决定何时添丁。'};
  extra=['journeyRun:'+(360-state.day%360),'推进到明春']
 }
 if(state.ended)return {key,index,short,title:'青溪的最后一夜',goal:'火种已经熄灭，以下保留这一局的足迹。',a:'book',label:'查看史册',hint:'看看族人们的经历。'};
 return {key,index,short,title,goal,progress,extra,...step}
}
function taskSidebar(t,s){
 let z=chapterInfo(t,s),q=state.promise,e=state.event,r=state.promises[0];
 let title=z.title,hint=z.progress||z.hint,a=z.a,label=z.label,tag=z.index<0?'主线完成':`主线 ${z.index+1}/6 · ${z.short}`;
 if(state.ended)tag='本局回顾';
 else if(e){
  if(e.k!=='first'){title=e.title;tag=`待议 · 剩 ${e.deadline-state.day} 天`;label='参与议事'}
  a='event';hint=e.k==='first'?'十对夫妻，一份猎物。你定下分粮的规矩，看看哪家能攒下口粮，哪家得向邻居求助。':e.body
 }else if(q){
  tag=`${z.key==='pledge'?'主线 · 守约':'约定'} · 剩 ${q.end-state.day} 天`;
  title=q.title;hint=C.progress(q).label+'。'+contractStep(t,q).hint;a='promise';label='查看约定'
 }else if(state.notice&&r){
  title=r.title;tag=r.ok?'约定已兑现':'没能兑现';hint=r.why;a='promise';label='查看结果'
 }else if(z.key==='pledge'){title=state.promiseCount?'再听一次提议':'分粮之后，谁家缺粮？';hint=z.progress+'。'+z.hint}
 return `<div class="spread questTag"><b>${tag}</b><button class="row" data-a="tasks">任务列表 ${svg('next',13)}</button></div><h3>${title}</h3><p>${hint}</p>${btn(a,label+svg('arrow',16),true,false,'wide')}${t.project&&!e&&!playing&&a!=='watchBuild'?btn('watchBuild','观看施工 · 1×',false,false,'wide watch'):''}`
}
function taskList(t){
 let s=S.summary(t),z=chapterInfo(t,s),done=state.journey.done,q=state.promise,e=state.event,side=[],alerts=[];
 const task=(a,k,text,image)=>choice(a,k,text,false,pixel(image));
 if(!state.ended){
  if(state.notice&&state.promises[0])alerts.push(task('promise',(state.promises[0].ok?'已践诺':'已失约')+' · '+state.promises[0].title,'看看这次结果怎样影响了提议人对你的信任。','book'));
  if(e&&z.a!=='event')alerts.push(task('event','待议 · '+e.title,`还剩 ${e.deadline-state.day} 天。${e.body}`,'flame'));
  if(q&&z.key!=='pledge')alerts.push(task('promise','约定 · '+q.title,`${C.progress(q).label}，剩 ${q.end-state.day} 天。${contractStep(t,q).hint}`,'flag'));
  if(!done.depot&&q?.kind!=='depot'&&z.a!=='build:store'&&!(t.project?.k==='store'&&z.a==='watchBuild')){
   let b=buildStep(t,'store');
   side.push(task(b.a,'建一座高脚粮仓','防潮防鼠，减少坏粮。'+b.hint,'food'))
  }
  let groups=[...C.group(t).values()].filter(g=>g.adults.length).sort((a,b)=>a.days-b.days);
  if(!done.pair&&groups.length>=2){
   let a=groups[0];
   side.push(task('introduce:'+a.h,'给'+a.rep.name+'家找个伴',`这家人有 ${a.days.toFixed(1)} 天私粮。花 12 份公粮，请两家结伴照应 90 天。`,'network'))
  }
  let baby=s.ps.find(p=>S.age(p)<3);
  if(!done.nurse&&(baby||s.gest))side.push(task(baby?'network:'+baby.h:'people:3','帮新手父母搭把手',`${baby?baby.name+'还不满三岁':'快有孩子出生了'}。促成邻里结伴，等一次邻居专门照看幼儿。`,'people'));
  if(!done.ally&&done.pledge&&state.tribes.some(u=>u.id&&u.ids.length))side.push(task('world','在河谷结个盟','通过送礼或交易增进关系，尝试结盟以便饥荒时相互支援。','world'));
  if(!done.hall&&q?.kind!=='hall'&&S.knows(t,'word'))side.push(task('build:hall','盖起议事长屋',buildStep(t,'hall').hint,'build'))
 }
 const entries=Object.entries(done).sort((a,b)=>b[1].day-a[1].day);
 const road=journey.chapters.map(([k,short,title,goal],i)=>`<div class="${done[k]?'achieved':z.key===k?'active':''}" title="${goal}"><b>${done[k]?'✓':i+1}</b>${short}</div>`).join('');
 const chapter=`<div class="questMain tile"><div class="spread"><b>主线 · 把火种交给下一代</b><small>${entries.filter(([k])=>!journey.sides[k]).length} / 6 章</small></div>
 <div class="road">${road}</div><h2>${z.title}</h2><p>${z.goal}</p>${z.progress?`<p class="condition">${z.progress}</p>`:''}<p>${z.hint}</p>
 <div class="flex gap">${btn(z.a,z.label+svg('arrow',16),true)}${z.extra?btn(...z.extra):''}${q&&z.key==='pledge'&&z.extra?.[0]!=='promise'?btn('promise','查看约定'):''}${t.project&&z.a==='watchBuild'?btn('policy:focus','倡议营造'):''}</div></div>`;
 return `${chapter}${alerts.length?`<div class="stack gap">${alerts.join('')}</div>`:''}
 ${side.length?`<div class="spread gap"><h3>支线</h3><small>量力而行 · 不限时</small></div><div class="grid2">${side.join('')}</div>`:''}
 <div class="spread gap"><h3>已完成 · ${entries.length}</h3><button class="link row" data-a="promise">议事与约定记录 ${svg('next',13)}</button></div>
 ${state.journey.since?`<p>自 ${S.date(state.journey.since)} 起记录。接手时已有的成果按当日登记，旧记录能确认日期的沿用原日期。</p>`:''}
 ${entries.map(([k,v])=>`<div class="questDone"><small>${S.date(v.day)}</small><div class="grow"><b>${journey.sides[k]||journey.chapters.find(c=>c[0]===k)[2]}</b><p>${v.detail}</p></div>${v.who&&S.get(v.who)?personLink(S.get(v.who)):''}</div>`).join('')||'<p>完成第一场议事后，这里会记下你的选择。</p>'}
 <details class="gap"><summary>查看全部主线目标</summary>${journey.chapters.map(([k,short,title,goal],i)=>`<p class="gap"><em>${i+1} · ${title}</em>　${goal}</p>`).join('')}</details>`
}
