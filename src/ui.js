'use strict';
const S=Sim,$=s=>document.querySelector(s),round=Math.round,fl=Math.floor,abs=Math.abs;
const icons={
 close:'M5 5l14 14M19 5L5 19',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 reset:'M3 9V4h5 M16 4h5v5 M21 15v5h-5 M8 20H3v-5 M9 12h6M12 9v6',
 menu:'M4 6h16M4 12h16M4 18h16',save:'M4 3h13l4 4v14H3V3z M7 3v6h9V3 M7 21v-8h10v8',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9 9a3 3 0 1 1 4 3q-1 .6-1 2 M12 17v.2',
 sound:'M3 9h4l5-5v16l-5-5H3z M15 8q4 4 0 8 M18 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6l-6 6',
 arrow:'M4 12h15M14 6l6 6-6 6',play:'M6 4l13 8-13 8z',pause:'M7 5h3v14H7zM14 5h3v14h-3z',step:'M4 5l11 7-11 7zM19 5v14',
 heart:'M12 20C3 14 1 10 4 6Q8 2 12 7Q16 2 20 6C23 10 21 14 12 20Z',
 mood:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 14q4 5 8 0M9 9v1m6-1v1',
 trust:'M12 3l8 3v6q0 6-8 9-8-3-8-9V6zM8 12l3 3 5-6',star:'M12 3l3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2'
};
const svg=(k,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="${['play','pause','step'].includes(k)?'currentColor':'none'}" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const icon=(k,a,title)=>`<button class="ico" data-a="${a}" title="${title}" aria-label="${title}">${svg(k,20)}</button>`;
const pixelCache={};
function pixel(k){
 if(!pixelCache[k]){
 let cv=document.createElement('canvas');cv.width=cv.height=24;let ctx=cv.getContext('2d');Art.target(ctx);
 let {r,oval,sprite}=Art;
 const pal={x:'#4b2d23',d:'#753922',r:'#c44b2a',o:'#f18132',y:'#ffbc47',w:'#ffebac',b:'#9c6034',s:'#d89649',l:'#c3e269',g:'#71b443',h:'#3a7742',t:'#6cc5b8',a:'#f4f9d2',c:'#a5b8bb',m:'#697980',n:'#414552',f:'#e8c289',v:'#eb6950'};
 if(k==='flame'){Art.flame(12,23,0,1.8);r(15,0,2,3,'#ffd14f');r(4,4,2,2,'#ff903e')}
 if(k==='food')sprite(2,3,['     w    w      ','     sw  sw  wy y',' w   sw sw  wy wy',' yw   yyso sw yy ',' syy   yos yy ys ','  syyo syoy yy   ','    ddddddddd    ','   dwwffffwwwd   ',' dbbsbbbbbbbbsd  ','  dsfbssssssbd   ','  dbsbbbbbbfsd   ','  dsfsssssbsbd   ','   dbbbfbfbdd    ','   dsfsbsbsbd    ','    dbbbbbbd     ','     dddddd      '],pal,1.17);
 if(k==='wood'){Art.logpile(11,16);r(2,18,13,1,'#ebbf75');r(4,19,13,1,'#b2672f');r(2,17,5,4,'#d8a055');r(3,18,3,2,'#744523');r(4,18,1,1,'#f5d691')}
 if(k==='stone'){Art.stone(10,13,8);Art.stone(16,17,6);Art.stone(5,18,4)}
 if(k==='herb')sprite(2,1,['           lll   ','          lllgg  ','         lggggh  ',' lll    lgaggh   ',' lglgl  lgggh    ','  ggllg lghh     ','  hgggh gh  llll ','    hhgggl lgggg ','       gglglggh  ','  lll   gghhh    ',' lglggl gh       ','  hhhggggh       ','    vvvyvvr      ','    rvyyvvr      ','     rrvvr       ','      gh         ','      gh         '],pal,1.2);
 if(k==='people'){let p={skin:1,color:2,hair:1};Art.person(6,20,p);Art.person(18,20,{...p,sex:1,color:0,hair:2,skin:0});Art.person(12,22,{...p,color:1,hair:0})}
 if(k==='network')sprite(1,2,['   vv     vv   ','  vyyv   vyyv  ','   vv     vv   ','  bssb   bttb  ',' bswwsyyytwwtb ','  wsryywyyrtw  ','   rrywwwyrr   ','   rrvwwwvrr   ','    rrvvvrr    ','     rrvrr     ','      rrr      ','       r       '],pal,1.46);
 if(k==='build')sprite(2,1,['     mm  nn    ','   mcacmnbn    ','  mcaaccsbx    ','  cmcccsbnmn   ','   mmmsbxmmcn  ','    nsbx  mccn ','    sbx    mcm ','   sbx      mn ','  sbx          ',' sbx           ','sbx            ','bx             '],pal,1.54);
 if(k==='policy')sprite(2,2,['   bbbbbbbsbb ','  bwffwwwwwffb','  bfwfffffffb ','  bwfbbbbwfbb ','  bwffffffwfb ','  bwbbbbbbffb ','  bwffffwwffb ','  bwbbbfrrvfb ','  bwfffvyrvrb ',' bsssssrrrvsb ',' bwffffrrfrrb ','  bbbbbrrbrb  '],pal,1.5);
 if(k==='tech')sprite(2,1,['      yyyy    ','    yywwwwyy  ','   ywyywwyoy  ','   ywyyyyyoy  ','   yyywwyyoy  ','    yyyyyoy   ','     yyyoy    ','   sbbbbbbbs  ','    ccccccc   ','   cmmcccmmc  ','   nnnnnnnnn  ','     oo oo    '],pal,1.43);
 if(k==='world')sprite(0,1,['  s      gg    ','  syy    lhg   ','  sryyy  lh  l ','  srrvy  llllh ','  sbrr g ghhh  ','  s   lggh  h  ','  s w llgh ww  ','  s yyy bswwff ','  syyoysbbfsbfb',' yyoobsbbbbbbbb','sbbbbsbbddbbxbx','bbxdxxddxxdxxxx',' gllglglglgggh '],pal,1.46);
 if(k==='book')sprite(1,3,['  sssss  sssss  ',' swwwwwsswwwwws ',' sfwwwwsfwwwwfs ',' sfwffwsfwffwfs ',' sfwwwwsfwwwwfs ',' sffbfwsfwffbfs ',' sfwwwwsfwwwwfs ',' sfwfwwsfwwfwfs ',' sfffffsffffffs ',' ssssssbsssssss ',' bbbbbbbbbbbbbb ','      dbd       '],pal,1.42);
 if(k==='flag'||k==='tasks'){ctx.scale(.76,.76);Art.flag(8,31,0)}
 if(k==='sun'||k==='weather'){
 for(let i=0;i<8;i++)r(11+Math.cos(i*.7854)*10,11+Math.sin(i*.7854)*10,2,2,'#ffda60');
 oval(12,12,7,7,'#ec8527');oval(12,11,6,6,'#ffd745');oval(11,10,4,4,'#fff393')
 }
 if(k==='weather'||k==='snow'||k==='rain'){
 for(let [x,y,a] of [[7,14,5],[12,11,6],[17,14,5]]){oval(x,y,a,a-1,'#a9bec6');oval(x,y-1,a-1,a-2,'#edf3df')}
 if(k!=='weather')for(let i=4;i<22;i+=5)r(i,19,2,3,k==='snow'?'white':'#70cefa')
 }
 pixelCache[k]=cv.toDataURL()
 }
 return `<img class="pixel" alt="" src="${pixelCache[k]}">`
}
const faceCache=new Map();
function face(p){
 let k=[p.skin,p.sex,p.color,p.hair,S.age(p)<1?'baby':''].join('');
 if(!faceCache.has(k))faceCache.set(k,Art.portrait(p));
 return `<img class="face" alt="" src="${faceCache.get(k)}">`
}
let state,playing=false,speed=1,screen='',arg=0,trail=[],sound=false,stopDay=0,toastTimer,audioCtx,selected=0;
const legacyKey='xinhuo.river.1',saveKey='xinhuo.river.1.1',backupKey=saveKey+'.manual';
let storageOK=true;
function toast(msg){$('#toast').textContent=msg;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,2600)}
function beep(major=false){
 if(!sound)return;
 try{
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
  let ac=audioCtx,o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='sine';o.frequency.setValueAtTime(major?660:420,t);o.frequency.exponentialRampToValueAtTime(major?330:225,t+.09);g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.001,t+.135);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.14)
 }catch{sound=false}
}
function persist(key=saveKey){
 try{localStorage.setItem(key,JSON.stringify(state));storageOK=true;return true}catch{if(storageOK)toast('浏览器未能保存进度，请用菜单导出存档');storageOK=false;return false}
}
function saved(key){
 try{
  let data=localStorage.getItem(key);
  if(data==null)data=localStorage.getItem(legacyKey+(key===backupKey?'.manual':''));
  return JSON.parse(data)
 }catch{return null}
}
const btn=(a,label,primary=false,disabled=false,extra='')=>`<button class="${primary?'primary':'btn'} ${extra}" data-a="${a}" ${disabled?'disabled':''}>${label}</button>`;
const bar=(label,v,color='#9ac990',symbol='',suffix='%')=>`<div class="bar">${symbol?`<div style="color:${color}">${svg(symbol)}</div>`:''}<span>${label}</span><div class="meter"><b style="width:${S.clamp(v,0,100)}%;background:${color}"></b></div><b>${round(v)}${suffix}</b></div>`;
const tabs=(list,sel,action)=>`<div class="tabs">${list.map((n,i)=>`<button data-a="${action}:${i}" class="${i===sel?'sel':''}">${n}</button>`).join('')}</div>`;
const trio=list=>`<div class="overview">${list.map(([value,label,action])=>`<button data-a="${action||'nature'}"><b>${value}</b><small>${label}</small></button>`).join('')}</div>`;
const choice=(a,title,text,disabled=false,pre='')=>`<button class="choice" data-a="${a}" ${disabled?'disabled':''}>${pre}<div class="grow"><h3>${title}</h3><p>${text}</p></div>${svg('next',16)}</button>`;
const navigation={tasks:'任务',people:'族人',network:'人情',build:'营建',policy:'政令',tech:'技艺',world:'邻部',book:'史册'};
const fmt=n=>Math.max(0,fl(n)).toLocaleString('en-US');
let pressed;
document.addEventListener('pointerdown',ev=>pressed=ev.target.closest('button'));
for(let name of ['pointercancel','pointerup'])document.addEventListener(name,()=>pressed=null);
function set(el,html){let e=$(el);if(pressed&&e.contains(pressed))return;if(e._prev!==html){e.innerHTML=html;e._prev=html}}
function initUI(){
 $('#outlook').innerHTML=pixel('book')+'一年试演'+svg('next',13);
 $('#daily').innerHTML=pixel('flame')+'村落日常'+svg('next',13);
 $('#brand i').outerHTML=pixel('flame');
 $('#zoom').innerHTML=icon('plus','zoom:1','放大')+icon('reset','zoom:0','回到营地')+icon('minus','zoom:-1','缩小');
 $('#dock').innerHTML=Object.entries(navigation).map(([k,n])=>`<button data-a="${k}">${pixel(k)}${n}</button>`).join('');
 $('#showPanel').innerHTML=pixel('flag')+'青溪部落';
 Art.init($('#map'),(k,id)=>{if(k==='fire')openScreen(state.event?'event':'policy');else openScreen(k,id)});
}
function clockView(){
 let d=state.day,w=state.weather,season=S.season(),sun=['sun','weather','rain','sun','snow','snow'][w];
 set('#calendar',`${pixel(sun)}<span>第 ${S.year()} 年 · ${S.seasons[season]} ${d%90+1} 日</span><span class="small">${S.weather[w]} ${state.temp}°</span>`);
 let meter=$('.season b');meter.style.width=(d%90+1)/.9+'%';meter.style.background=['#a7ce72','#f5d86b','#f59953','#a8dcf9'][season];
 set('#speeds',`<button data-a="play" title="空格键">${svg(playing?'pause':'play',15)}${playing?'暂停':'开始'}</button>`+[1,5,30,120].map(k=>`<button data-a="speed:${k}" title="每秒 ${k} 天" class="${speed===k?'sel':''}">${k}×</button>`).join('')+`<button data-a="step" title="推进一天" aria-label="推进一天">${svg('step',14)}</button>`);
}
const logColors={promise:'#ffb755',ties:'#8adaab',death:'#ec9468',life:'#a4d891',event:'#eab866',world:'#76cacb',tech:'#a1b3fe',season:'#98bfa5'};
function entries(logs){
 return `<div class="entries">${logs.map(l=>`<button class="entry" data-a="${l.kind==='promise'?'promise':l.who?'person:'+l.who:screen==='book'?'noop':'book'}"><i class="dot" style="background:${logColors[l.kind]||'#edbf75'}"></i><div><span class="small">${S.date(l.day)}</span><p>${l.msg}</p></div></button>`).join('')}</div>`
}
/*PEOPLE*/
/*QUESTS*/
function overview(t,s){
 let pr=t.project;
 let project=pr?`<button data-a="build" class="wide" style="text-align:left">${bar(S.builds[pr.k][0],pr.work/S.builds[pr.k][4]*100,'#ebba60')}</button>`:'';
 let urgent=s.starve?[s.starve+' 人正在挨饿','policy']:s.days<12?['口粮只剩 '+s.days+' 天','nature']:s.ps.length>S.beds(t)?['住所不足','build:hut']:s.sick?[s.sick+' 人患病','policy']:t.wood<s.need*3?['柴火不多了','policy:focus']:null;
 return `<div class="group"><div class="row"><span class="heroIcon">${pixel('flag')}</span><div class="grow"><div class="title">青溪部落</div><small>${S.stage(t)} · ${t.leader?'首领 '+S.get(t.leader).name:'暂无首领'}</small></div>${icon('close','collapse','收起概况')}</div>
 ${trio([[Object.keys(t.houses).length,'家庭','people:1'],[s.children,'孩童','people:2'],[S.beds(t),'床位','build']])}
 <div class="bars">${bar('健康',s.health,'#92cc81','heart')+bar('心情',s.mood,'#eab85d','mood')+bar('信任',s.trust,'#71c6be','trust')}${project}</div></div>
 <div class="callout">${taskSidebar(t,s)}</div>
 ${!state.ended&&urgent?`<button class="forecast danger" data-a="${urgent[1]}">${pixel('herb')}${urgent[0]}${svg('next',13)}</button>`:''}
 ${formatForecast()?`<button class="forecast" data-a="nature">${pixel('weather')}${formatForecast()}${svg('next',13)}</button>`:''}
 <div class="group"><div class="heading"><h3>部落纪事</h3><button data-a="book" class="row">全部 ${svg('next',13)}</button></div>${entries(state.logs.slice(0,3))}</div>`
}
function refresh(){
 let t=S.home(),s=S.summary();
 set('#tools',icon(sound?'sound':'mute','sound',sound?'关闭提示音':'开启提示音')+icon('help','help','玩法说明')+icon('save','save','保存与读取')+icon('menu','menu','游戏菜单'));
 set('#stats',Object.entries({people:'人口',...S.resources}).map(([k,n],i)=>`<button class="res" data-a="${i?'nature':'people'}" title="${k==='food'?'公粮，合计私粮约可用 '+s.days+' 天':i?'资源与环境':'查看族人'}">${pixel(k)}<span>${n}<b class="${k==='food'&&s.days<12?'danger':''}">${fmt(i?t[k]:s.ps.length)}</b></span></button>`).join(''));
 clockView();set('#side',overview(t,s));$('#pin').title=state.event?.title||'';
 if(playing&&!screen&&state.logs[0]?.day>=state.day-3&&state.day>0&&state.logs[0].kind!=='season'){
  $('#ticker').textContent=state.logs[0].msg;$('#ticker').hidden=false
 }else $('#ticker').hidden=true
}
function personLink(p){
 if(!p)return '未知';
 return `<button class="link" data-a="person:${p.id}">${p.name}${p.death!=null?'（故）':''}</button>`
}
function childCare(p){
 if(p.born===state.day)return '今天刚出生';
 if(p.caredBy)return '今天由 '+personLink(S.get(p.caredBy))+' 专门照看';
 if(p.carriedBy)return '今天由 '+personLink(S.get(p.carriedBy))+' 抽空照看';
 return p.carriedBy==null?'还没有照料记录':'<span class="danger">今天无人照看，健康受损</span>'
}
function familyCare(ps){
 const lines=ps.filter(p=>S.age(p)<3||p.gest).map(p=>p.gest?
  `${personLink(p)} 约 ${p.gest-state.day} 天后临盆`:
  `${personLink(p)} · ${S.families.ageText(p)}　${childCare(p)}`);
 return lines.length?'<p>'+lines.join('<br>')+'</p>':''
}
function familyLife(t,p){
 const lines=[],partner=S.get(p.spouse),baby=S.families.nursing(p);
 if(S.age(p)<3)lines.push(childCare(p));
 if(p.carrying)lines.push('今天还得照看 '+personLink(S.get(p.carrying))+'，消耗了额外体力');
 if(p.gest&&!partner)lines.push('预计还有 '+(p.gest-state.day)+' 天迎来孩子');
 if(partner&&!S.families.recovering(p)&&(p.gest||partner.gest||S.age(p.sex?p:partner)<45)){
  lines.push('与 '+personLink(partner)+' 同住。'+S.families.outlook(t,p).reason)
 }
 if(baby){
  lines.push('正在哺育 '+personLink(baby));
  if(baby.born!==state.day&&baby.caredBy!==p.id&&baby.carriedBy!==p.id)lines.push(childCare(baby))
 }
 if(S.demand(p)>1)lines.push('每天需要 '+S.demand(p).toFixed(2)+' 份口粮');
 return lines.length?'<p class="gap">'+lines.join('。')+'。</p>':''
}
function personRow(p){
 let health=p.health<55?'danger':p.sick?'danger':'',status=p.death!=null?'已故':p.sick?'患病':p.gest?'有孕':p.full<60?'饥饿':S.families.recovering(p)?'产后休养':p.carrying?'带孩子':S.jobs[p.job],star=state.pinned.includes(p.id);
 return `<button class="personRow" data-a="person:${p.id}" data-name="${p.name}">${face(p)}<div class="grow"><b>${star?'★ ':''}${p.name}</b><small>　${S.families.ageText(p)} · ${p.sex?'女':'男'}</small><div class="small ${health}">${p.death!=null?p.cause:'健康 '+round(p.health)+(S.age(p)<6?'　饱腹 '+round(p.full):'　信任 '+round(p.trust))}</div></div><span class="badge">${status}</span></button>`
}
function family(t,h){
 let ps=S.folk(t).filter(p=>p.h===h),f=t.houses[h];if(!f)return '';
 return `<div class="tile"><div class="spread"><b>${ps.map(p=>p.name).slice(0,2).join('、')}家</b><em>私粮 ${f.food.toFixed(1)}</em></div><div class="flex gap">${ps.map(p=>personLink(p)).join(' · ')}${btn('network:'+h,'人情往来')}</div><p class="gap">今日交粮 ${ps.reduce((s,p)=>s+p.give,0).toFixed(1)}　领取公粮 ${ps.reduce((s,p)=>s+p.take,0).toFixed(1)}　${ps.filter(p=>p.full<65).length?'<span class="danger">有人挨饿</span>':'平均饱腹 '+round(S.summary({...t,ids:ps.map(p=>p.id)}).full)+'%'}</p>${familyCare(ps)}</div>`
}
function peopleView(t){
 let tab=+arg,ps=S.folk(t);
 let top=tabs(['全部 '+ps.length,'家庭','孩童','需照顾','关注','逝者','今日分工'],tab,'people');
 if(tab===6){
  let groups=Object.entries(S.jobs).map(([k,v])=>[v,ps.filter(p=>p.job===k)]).filter(([,ps])=>ps.length).sort((a,b)=>b[1].length-a[1].length);
  return top+`<p class="gap">劳动倡议为「${S.policies.focus[t.pol.focus+1][0]}」。族人自主选择工作，点名字可以查看缘由。</p><div class="grid2 gap">${groups.map(([title,list])=>`<div class="tile"><h3>${title} · ${list.length} 人</h3><div class="flex">${list.map(personLink).join(' ')}</div></div>`).join('')}</div>`
 }
 if(tab===1)return top+`<p class="gap">公仓充足时，各家会留一点应急粮。其余私粮先吃，再领公粮。食物都以一名成人一天的口粮为一份。</p><div class="stack gap">${Object.keys(t.houses).sort((a,b)=>t.houses[a].food-t.houses[b].food).map(h=>family(t,+h)).join('')}</div>`;
 if(tab===2||tab===3){
  ps=ps.filter(p=>tab===2?S.age(p)<16:S.age(p)<3||p.sick||p.health<75||p.full<65||p.gest||S.families.recovering(p));
  ps.sort((p,q)=>q.born-p.born);
  if(ps.length)top+='<p class="gap">点名字看家里谁在带孩子。三岁前每天都需要人照看，邻里也可以搭手。</p>'
 }
 if(tab===4)ps=state.pinned.map(S.get).filter(Boolean);
 if(tab===5)ps=Object.values(state.people).filter(p=>p.tribe===0&&p.death!=null).reverse();
 return top+`<input id="query" class="gap wide" placeholder="按名字查找族人" autocomplete="off" maxlength="16"><div class="grid2 gap">${ps.map(personRow).join('')||'<p>目前没有符合条件的人。</p>'}</div><p id="empty" hidden>没找到这个名字。</p>`
}
function profile(id){
 let p=S.get(id);if(!p)return '找不到这位族人。';
 let t=state.tribes[p.tribe],family=t.houses[p.h],dead=p.death!=null,a=S.age(p),pins=state.pinned,traits=[p.care>.65?'乐于照料':p.care<.3?'重视自家':'随和',p.drive>.5?'勤快':'悠闲',p.will>.65?'有主见':'合群',p.bold>.52?'爱冒险':'谨慎'];
 let kids=Object.values(state.people).filter(q=>q.parents.includes(p.id)),relation=(key,arr)=>arr.length?`<div class="flex"><small>${key}　</small> ${arr.map(personLink).join('　')}</div>`:'';
 return `<div class="row">${face(p)}<div class="grow"><h2>${p.name} ${p.id===t.leader?'<span class="badge">首领</span>':''}</h2><small>${t.name}部落 · ${p.sex?'女':'男'} · ${S.families.ageText(p)}${dead?' · 已故':''}</small></div>${btn('pin:'+id,pins.includes(id)?'★ 已关注':'☆ 关注',pins.includes(id))}</div>
 ${!dead&&!t.id?`<div class="spread gap">${btn('follow:'+p.id,'跟着看 '+svg('next',14))}<small>${Art.activity(p.id)?'地图上 · '+Art.activity(p.id):'回到地图看日常'}</small></div>`:''}
 ${a<6?'':`<p class="gap">${traits.join(' · ')}${a>=16?'　声望 '+round(p.prestige):''}</p>`}
 ${dead?`<p>${S.date(p.death)} 因${p.cause}离世</p>`:`<div class="tile gap"><b>${S.jobs[p.job]}　</b>${p.why}。${p.sick?'<em> 正在患病。</em>':''}${familyLife(t,p)}<p>${a<6?`每天需要 ${S.demand(p).toFixed(2)} 份口粮`:`今日交公 ${p.give.toFixed(1)} · 自留 ${(p.keep||0).toFixed(1)} · 领取 ${p.take.toFixed(S.demand(p)>1?2:1)}`} · 家中私粮 ${family?.food.toFixed(1)||0}</p>${p.helped?`<p>今天收到 ${personLink(S.get(p.helped))} 送来的食物。</p>`:''}</div><div class="grid2 gap">${bar('健康',p.health)+bar('饱腹',p.full,'#e7b659')+bar('心情',p.mood,'#e6ac67')+bar('体力',p.energy,'#7fbac3')+(a<6?'':bar('信任',p.trust,'#82c6af')+bar('友谊',p.bond,'#bd9fd6'))}</div>`}
 ${a<6?'':`<hr><h3>手艺</h3><div class="grid2">${Object.entries(p.skill).map(([k,v])=>bar(S.skills[k],v,'#c0c789','','')).join('')}</div>`}
 <hr><div class="spread"><h3>亲友</h3>${!dead&&!t.id?btn('network:'+p.h,'查看家庭往来'):''}</div><div class="stack gap">
 ${relation('父母',p.parents.map(S.get))}${relation('照顾者',[S.get(p.guardian)].filter(Boolean))}${relation(p.former?'生前伴侣':'伴侣',[S.get(p.spouse||p.former)].filter(Boolean))}${relation('孩子',kids)}${relation('朋友',[S.get(p.friend)].filter(Boolean))}${relation('今天照料',[S.get(p.caringFor)].filter(Boolean))}${a>=3?relation('照看我的人',[S.get(p.caredBy)].filter(Boolean)):''}${relation('替我带孩子',[S.get(p.relieved)].filter(Boolean))}${!p.parents.length&&!p.spouse&&!p.friend&&!kids.length&&!p.former?'<p>暂无亲友记录</p>':''}</div>
 <hr><h3>${a<6?'成长记录':'个人记忆'}</h3><div class="stack gap">${p.mem.map(([d,s])=>`<p><small>${S.date(d)}</small>　${s}</p>`).join('')}</div>`
}
function buildView(t){
 let pr=t.project,focus=Object.hasOwn(S.builds,arg)?arg:null;
 return `<div class="spread"><span class="row">${pixel('wood')} ${fmt(t.wood)}　${pixel('stone')} ${fmt(t.stone)}</span><span class="small">床位 ${S.beds(t)} · 人口 ${t.ids.length}</span></div>
 ${pr?`<div class="tile gap"><div class="spread"><b>正在修建${S.builds[pr.k][0]}</b>${btn('cancel','停建并收回 75% 材料')}</div>${bar('进度',pr.work/S.builds[pr.k][4]*100,'#efbf66')}<p class="gap">今日有 ${S.folk(t).filter(p=>p.job==='build').length} 人参与。可在政令中倡议营造。</p><div class="flex gap">${btn('watchBuild','观看施工 · 1×',true)+btn('policy:focus','倡议营造')}</div></div>`:'<p class="gap">选一项工程备料。族人按自己的情况参与，缺粮或生病会拖慢进度。</p>'}
 <div class="grid2 gap">${Object.entries(S.builds).sort(([a],[b])=>Number(b===focus)-Number(a===focus)).map(([k,b])=>{
 let missing=S.canBuild(t,k),[wood,stone]=S.cost(t,k),res=t.b[k]&&b[5]===1?'已建成':missing;
 return `<div class="tile stack${focus===k?' sel':''}"><div class="spread"><b>${b[0]}${t.b[k]?' × '+t.b[k]:''}</b><small>${b[4]} 工日</small></div><p class="grow">${b[1]}</p>${focus===k&&res&&res!=='已建成'&&pr?.k!==k?`<p>${buildStep(t,k).hint}</p>${!pr?btn(res==='材料不足'?'policy:focus':'tech',res==='材料不足'?'去倡议营造':'查看技艺'):''}`:''}<div class="spread"><span class="row">${pixel('wood')}${wood} ${pixel('stone')}${stone}</span>${btn('buildnow:'+k,res||'动工',!res,!!res)}</div></div>`
 }).join('')}</div>`
}
function policyView(t){
 return `<div class="spread"><p>族人可以拒绝倡议，信任和性格会影响他们的选择。</p>${state.event?btn('event','待议',true):''}</div><div class="stack gap">${Object.entries(S.policies).sort(([a],[b])=>Number(b===arg)-Number(a===arg)).map(([k,[label,...opts]])=>`<div class="tile"><h3>${label}</h3>${tabs(opts.map(a=>a[0]),t.pol[k],'law:'+k)}<p style="margin-top:9px">${opts[t.pol[k]][1]}</p></div>`).join('')}</div>
 <h3 class="gap">部落行动</h3><div class="grid2">${[['feast','举办宴会',Math.ceil(t.ids.length*1.5)+' 食物 · 信任 +6，改善心情'],['relief','集中救治','5 草药 · 治疗伤病者']].map(([k,n,desc])=>{
 let err=S.action(k,0,true);return choice('act:'+k+':0',n,desc+(err?' · '+err:''),!!err)
 }).join('')}</div>`
}
function techView(t){
 return `<p>手艺来自实践，族人劳动时积累经验。掌握新技艺后，可以在营建中兴建相应设施。</p>
 <div class="grid2 gap">${Object.entries(S.tech).map(([k,[label,job,desc,need]])=>`<div class="tile"><div class="spread"><b>${label}</b><em>${S.knows(t,k)?'已掌握':fl(t.know[k])+' / '+need}</em></div>${bar(job,t.know[k]*100/need,'#e0bb68')}<p class="gap">${desc}</p></div>`).join('')}</div>
 <hr><h3>聚落发展</h3><p>粮仓或石井让大家定居。第一块田地开启农耕。田地与议事长屋齐备、人口达到 40，便形成河谷联盟。发展到这里，世代仍会延续。</p>${btn('build','查看营建',true,false,'gap')}`
}
function worldView(t){
 let offers=[['buy','28 木换 60 粮'],['sell','55 粮换 20 石'],['timber','72 粮换 32 木'],['gift','赠 30 粮'],['ally','结盟'],['share','学习技艺'],['raid','发动突袭']];
 return `<p>山谷外的居民也在采猎、生育、建设和迁徙。每次往来都需时日，结盟后双方会在缺粮时互助。突袭会导致伤亡风险和报复。</p>
 <div class="stack gap">${state.tribes.slice(1).map(u=>{
 let gone=!u.ids.length;return `<div class="tile"><div class="spread"><h3>${u.name}部落 ${u.ally?'<span class="badge">盟友</span>':''}</h3><b class="${u.relation<0?'danger':'good'}">${gone?'已消亡':'关系 '+(u.relation>0?'+':'')+u.relation}</b></div>
 ${gone?'':`<p>${S.stage(u)}　${u.ids.length} 人　公粮 ${fmt(u.food)}　木材 ${fmt(u.wood)}　首领 ${u.leader?personLink(S.get(u.leader)):'暂无'}</p>
 <small>${u.contact>state.day?'使者将在 '+(u.contact-state.day)+' 天后返回':u.relation< -10?'关系紧张，暂时不能交换物资':u.ally?'盟友可互相援助和传授手艺':'关系达到 50 可以结盟'}</small>
 <div class="flex gap">${offers.map(([k,label])=>{let err=S.action(k,u.id,true);return `<button class="btn ${k==='raid'?'danger':''}" data-a="${k==='raid'?'raid:'+u.id:'act:'+k+':'+u.id}" title="${err}" ${err?'disabled':''}>${label}</button>`}).join('')}</div>`}</div>`
 }).join('')}</div>`
}
function bookView(t){
 let list=state.years.slice(-60),max=Math.max(...list.map(a=>a.pop),t.ids.length,1),key=+arg;
 let rows=state.logs.filter(l=>!key||[[],['life','death'],['home','event','promise'],['tech','build'],['world'],['ties']][key].includes(l.kind));
 return `<div class="spread"><h3>人口变迁</h3>${btn('people','现有 '+t.ids.length+' 人')}</div>
 <div class="grid2 gap"><div class="tile"><b>自然增减　${sign(t.births-t.deaths)}</b><p>出生 ${t.births}　离世 ${t.deaths}</p></div>
 <div class="tile"><b>净迁入　${sign(t.arrivals-t.departures)}</b><p>迁入 ${t.arrivals}　迁出 ${t.departures}</p></div></div>
 ${t.flowSince?`<p>旧存档的迁入与迁出从 ${S.date(t.flowSince)} 开始记录。</p>`:''}<div class="chart">${list.map(a=>`<i title="第 ${a.year} 年初 · ${a.pop} 人 · 信任 ${a.trust}%" style="height:${a.pop/max*100}%"></i>`).join('')}<i title="现在 · ${t.ids.length} 人" style="height:${t.ids.length/max*100}%;background:#eac06f"></i></div><div class="spread small"><span>第 ${list[0].year} 年初</span><span>峰值 ${max} 人</span><span>现在</span></div><hr>${tabs(['全部','人生','议事','营建与技艺','邻部','互助'],key,'book')}<div class="gap">${rows.length?entries(rows):'<p>还没有此类记录。</p>'}</div>`
}
function natureView(t){
 let s=S.summary(t),d=t.daily,early=S.earlyHarvest(t,true),z=C.forecast();
 return `${formatForecast()?`<div class="tile"><b>${formatForecast()}</b><p>${z.detail}</p></div><hr>`:''}<h3>食物能吃多久？</h3>${trio([[fmt(t.food),'公粮'],[fmt(s.privateFood),'各家私粮','people:1'],[s.days+' 天','合计可用']])}
 <p>一份是普通成人一天的口粮。孩子按年龄减量，孕期后半段和哺育期另加口粮。预计全村每天需要 ${s.need.toFixed(1)} 份。估算不计未来产出和腐坏，各家分配也会有差别。</p>
 <div class="tile gap"><div class="spread"><b>今日食物收支</b><em>${d.in>=d.out+d.loss?'+':''}${(d.in-d.out-d.loss).toFixed(1)}</em></div><p>收获 ${d.in.toFixed(1)} · 食用 ${d.out.toFixed(1)} · 腐坏 ${d.loss.toFixed(1)}</p>${t.b.field?`<p>田中待收 ${fmt(t.crop)}　秋收 ${fmt(t.harvest)}</p>`:''}</div>
 ${typeof early!=='string'?`<div class="tile gap"><h3>抢收青穗</h3><p>现在收只能得到成熟收成的 ${early.rate}%。用约 ${early.cut} 份预期秋粮换取 ${early.gained} 份现粮。快断粮时族人也会自行抢收，至少保留一半庄稼。</p>${btn('harvest','提前收粮',true,false,'gap')}</div>`:''}
 <hr><h3>部落储备</h3>${trio([[fmt(t.wood),'木材','build'],[fmt(t.stone),'石料','build'],[fmt(t.herb),'草药','policy']])}<p>冬季每天需约 ${Math.ceil(s.need*.184*(1+Math.max(0,s.ps.length/S.beds(t)-1)*.38))} 木材取暖。草药用于伤病照护，久放会损耗。</p>
 <hr><h3>河谷丰度</h3>${Object.entries({forest:'林木',fruit:'野果',game:'兽群',fish:'鱼群'}).map(([k,n])=>bar(n,t.land[k],t.land[k]<30?'#e58159':'#90c889')).join('')}
 <p class="gap">采集、捕猎与伐木消耗自然资源，兽群也依赖林木恢复。天气与季节影响采猎收成。</p><div class="flex gap">${btn('policy','调整政令',true)+btn('build','营建')+btn('people:1','各户收支')}</div>`
}
function help(){
 return `<div class="stack"><h3>让青溪的火种传下去</h3>
 <p>十对夫妻在河边安家。你管理部落的公共事务，族人会按能力、家境和意愿选择每天的工作。没有限定结局，看看百年后谁还记得第一批开拓者。</p>
 <div class="tile"><h3>第一年可以这样玩</h3><p>点底栏「任务」查看当前主线、支线与行动入口。可以先做支线，六章完成后仍能继续生活。</p>
 <p>① 点篝火上的叹号，商量猎物怎么分。点左上角开始，5× 适合观察第一季。<br>② 十八天后，两户人家会提出不同主张。答应的事要设法落实，逾期会失信。点「人情」查看互助，右上「篝火之约」可查承诺与结果。<br>③ 点地图上的族人查看家庭和手艺。关注后，地图上会显示金色标记。<br>④ 采集积累留种经验，解锁河滩田。留意收成和山林恢复，过度采猎会影响来年。</p></div>
 <h3>怎么观察变化</h3>
 <p>点「村落日常」可轮流近看工地、火堆和劳作。暂停时仍能看到族人收工、送货、换地方，日子和物资保持不变。地图会让一段劳作演完，在「族人 → 今日分工」查看当天的安排。点开族人档案，选「跟着看」让镜头跟随他。上方食物只算公粮，点开可以看各家私粮与当天收支。夏季可选择抢收青穗，用未来收成解燃眉之急。点击房屋查看住户。村庄扩张后，地图会合并显示相邻住户。拖动地图或用滚轮缩放。点部落面板的关闭按钮可以看全景。</p>
 <p>一年 360 天，每季 90 天。1× 为每秒一天。空格键开始或暂停，数字 1 至 4 切换速度，右方向键走一天，Esc 返回。打开详情时，世界会暂时停下。</p>
 <p>一年试演会从当前河谷推演三条路线，你的存档不会改变。平时议事到期后会自动表决。想让村里自己运转，在菜单里同时开启「由族人表决议题」和「由族人落实约定」，再开始时间。你随时可以改回手动。每个部落独立模拟，关系良好时有机会通婚。聚落与技艺的发展目前到早期农耕联盟，之后可以继续世代生活。</p>
 <p>这是简化的虚构社会模型。收支、天候、寿命和人口等参数服务于游戏体验。</p></div>`
}
function saveView(){
 let slot=saved(backupKey);
 return `<div class="stack"><p>当前 · ${S.date()} · ${S.home().ids.length} 人</p>
 <p>${storageOK?'本浏览器会自动保存，重新打开同一个文件即可继续。':'浏览器无法自动存档，请导出文件以保留进度。'} 移动游戏文件或换浏览器前，建议先导出。</p>
 <div class="tile"><div class="spread"><h3>手动备份</h3><span class="small">${slot?S.date(slot.day):'尚无备份'}</span></div><div class="flex gap">${btn(slot?'overwrite':'write','保存备份',true)+btn('restore','读取备份',false,!slot)}</div></div>
 ${choice('export','导出存档','把本局的家族、物资和世界进度保存为文件。')}
 ${choice('import','导入存档','选择此前导出的 JSON 文件，确认后替换当前进度。')}</div>`
}
function menuView(){
 return `<div class="stack">
 <div class="tile stack"><div class="spread"><b>时间与议事</b><span class="small">${S.date()}</span></div>
 <label><input type="checkbox" data-pref="stop" ${state.stop!==false?'checked':''}> 新议事或约定到期时暂停</label>
 <label><input type="checkbox" data-pref="auto" ${state.auto?'checked':''}> 由族人表决议题</label>
 <label><input type="checkbox" data-pref="manage" ${state.manage?'checked':''}> 由族人落实约定</label>
 <small>落实约定时，族人可以动用木石开工、调整政令，或花 12 份公粮促成结伴。两项都开启，可旁观自治。</small>
 <label><input type="checkbox" data-pref="sound" ${sound?'checked':''}> 按钮和事件提示音</label>
 ${btn('skip','快进到下一季',true)}</div>
 ${choice('outlook','一年试演','三条治理路线，天气相同，不改变你的存档')+choice('promise','篝火之约','查看过去的决定与兑现结果')+choice('help','玩法说明','生存、治理与快捷键')+choice('save','保存与读取','手动备份或导出存档')+choice('new','选择开局','重玩、新的河谷，或从第 57 年的危机开始')}
 <small>薪火纪 · Emberkin　1.1　世界编号 ${state.initial}</small></div>`
}
const pageTitles={tasks:'任务列表',outlook:'一年试演',network:'人情往来',introduce:'邀邻结伴',promise:'篝火之约',voices:'各家立场',people:'族人名册',person:'族人档案',house:'居住家庭',build:'营建',policy:'部落政令',tech:'技艺传承',world:'邻部往来',book:'部落史册',nature:'食物与资源',event:'篝火议事',save:'保存与读取',help:'玩法说明',menu:'游戏菜单',new:'重新开局',raid:'确认突袭',restore:'读取备份',overwrite:'替换备份',load:'导入存档',end:'最后的火光'};
let imported=null;
function pageBody(t){
 switch(screen){
 case 'tasks':return taskList(t);
 case 'people':return peopleView(t);
 case 'person':return profile(+arg);
 case 'house':return `<div class="stack">${Object.keys(t.houses).filter((h,i)=>i%10===+arg).map(h=>family(t,+h)).join('')||'<p>这里暂时没有住户。</p>'}</div>`;
 case 'policy':return policyView(t);
 case 'nature':return natureView(t);
 case 'tech':return techView(t);
 case 'book':return bookView(t);
 case 'world':return worldView(t);
 case 'raid':return `<p>突袭${state.tribes[arg].name}会失去 7 点信任，减少 70 点关系并打破盟约。若失败，出战的族人可能受伤。对方还可能在以后报复。</p><div class="flex gap">${btn('back','先等等',true)}${btn('act:raid:'+arg,'发动突袭')}</div>`;
 case 'build':return buildView(t);
 case 'event':return meeting(state.event,t);
 case 'outlook':return outlookView();
 case 'network':return familyMap(t);
 case 'introduce':return meetNeighbor(t,+arg);
 case 'promise':return promiseView();
 case 'voices':return opinions(state.event);
 case 'help':return help();
 case 'save':return saveView();
 case 'menu':return menuView();
 case 'new':return `<p>新开局会替换当前自动进度，保留独立的手动备份。</p><div class="stack gap">${choice('restart:random','新的河谷','重新生成十户人家的名字、年龄、性格、手艺和开局分工。')+choice('restart:same','重玩这个开局','从相同的世界编号开始，试试另一种治理方式。')+choice('scenario','第 57 年 · 柴火将尽','接手百人聚落。木材只剩 5 份，还有 27 人没床位。入冬前，你会先盖长屋还是保住山林？')+btn('back','返回')}</div>`;
 case 'overwrite':return `<p>用当前进度覆盖原来的手动备份？</p><div class="flex gap">${btn('write','确认替换',true)+btn('back','返回')}</div>`;
 case 'load':case 'restore':{
  let w=screen==='load'?imported:saved(backupKey);
  return `<p>将载入 ${S.date(w.day)} 的河谷，部落人口 ${w.tribes[0].ids.length}。当前的自动进度将被替换。</p><div class="flex gap">${btn('replace:'+screen,'确认读取',true)+btn('back','返回')}</div>`
 }
 case 'end':return `<h2>青溪的火堆熄灭了</h2><p class="gap">部落延续了 ${state.day} 天。共有 ${t.births} 人在河谷出生，${t.deaths} 人在这里走完一生。你仍可读史册，看看他们曾经怎样生活。</p><div class="flex gap">${btn('book','查看史册',true)+btn('save','读取旧档')+btn('new','重新开局')}</div>`;
 }
}
function modal(keep=false){
 let dialog=$('#modal'),offset=keep?dialog.querySelector('.mbody')?.scrollTop||0:0;
 dialog.classList.toggle('slim',['menu','save','new','load','restore','overwrite','house','end','raid'].includes(screen));
 dialog.classList.toggle('debate',screen==='event');
 dialog.innerHTML=`<div class="mtop">${trail.length?icon('back','back','返回'):''}${pixel(navigation[screen]?screen:screen==='event'?'flame':screen==='nature'?'food':'flag')}<h2 class="grow" id="modalTitle">${pageTitles[screen]}</h2>${icon('close','close','关闭')}</div><div class="mbody">${pageBody(S.home())}</div>`;
 dialog.setAttribute('aria-labelledby','modalTitle');$('#cover').hidden=false;$('.mbody').scrollTop=offset;
 $('#tip').hidden=true;if(!keep)$('#toast').hidden=true;
 if(screen==='people'&&$('#query')){
  $('#query').oninput=()=>{let text=$('#query').value.trim(),any=false;document.querySelectorAll('.personRow').forEach(el=>{el.hidden=!el.dataset.name.includes(text);if(!el.hidden)any=true});$('#empty').hidden=any||!text}
 }
}
function openScreen(k,id=0){
 if(k==='outlook'&&screen!==k)projections=null;
 if(screen&&screen!==k||screen==='person'&&+arg!==+id)trail.push([screen,arg,$('.mbody').scrollTop,$('#query')?.value||'']);
 if(trail.length>32)trail.shift();
 screen=k;arg=id;if(k==='person')selected=+id;
 modal()
}
function closeScreen(){screen='';trail=[];$('#cover').hidden=true;$('#modal').innerHTML='';$('#tip').hidden=true;refresh()}
function back(){
 if(!trail.length)return closeScreen();
 let [k,id,scroll,query]=trail.pop();screen=k;arg=id;modal();
 if(query&&$('#query')){$('#query').value=query;$('#query').oninput()}$('.mbody').scrollTop=scroll
}
function changed(keep=true){persist();refresh();if(screen)modal(keep)}
function exportFile(){
 let url=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'})),a=document.createElement('a');
 a.href=url;a.download='青溪部落-'+S.date().replace(/ /g,'')+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200)
}
function valid(w){
 if(!w||!S.tasks.valid(w.journey)||w.v!==1||!Number.isSafeInteger(w.day)||w.day<0||!w.people||!Array.isArray(w.tribes)||!w.tribes[0]||!Array.isArray(w.years)||!w.years.length||!Array.isArray(w.logs)||!w.logs.length||!Array.isArray(w.pinned)||w.tribes[0].id!==0)return false;
 if(w.event?.k==='council'&&(!Array.isArray(w.event.plans)||w.event.plans.length!==2||!w.event.plans.every(q=>Object.hasOwn(aids,q.kind)&&w.people[q.who])))return false;
 if(w.promise&&(!Object.hasOwn(aids,w.promise.kind)||!Array.isArray(w.promise.backers)||!w.people[w.promise.who]))return false;
 if(w.event?.poll&&(!Array.isArray(w.event.poll.votes)||!Array.isArray(w.event.poll.counts)||!w.event.poll.votes.every(v=>w.people[v.id])))return false;
 if(w.promises&&(!Array.isArray(w.promises)||!w.promises.every(q=>q&&Object.hasOwn(aids,q.kind)&&w.people[q.who])))return false;
 let raw=JSON.stringify(w);if(/[<>&]|__proto__|constructor|prototype/.test(raw))return false;
 function allowed(a){if(typeof a==='string')return !/["'\\`]/.test(a);if(a&&typeof a==='object')return Object.entries(a).every(([k,v])=>/^[a-z0-9]+$/i.test(k)&&allowed(v));return true}
 return allowed(w)&&w.tribes.every((u,i)=>u.id===i&&u.ids.every(id=>w.people[id]?.tribe===i&&u.houses[w.people[id].h])&&u.b&&u.land&&u.pol&&u.know&&(!u.project||Object.hasOwn(S.builds,u.project.k)))&&Object.values(w.people).every(p=>p.mem&&p.parents&&p.skill&&p.id===+p.id&&p.tribe<w.tribes.length)&&(!w.event||Array.isArray(w.event.choices))
}
function replaceWorld(w,newSeed,varied){
 if(newSeed==null&&!valid(w)){toast('存档格式不正确，原进度没有改变');return}
 if(newSeed!=null)state=S.start(newSeed,varied);else{state=w;S.load(w)}
 playing=false;stopDay=0;watch=null;speed=1;selected=0;acc=0;imported=null;Art.zoom(0);document.body.classList.add('panel');$('#side').scrollTop=0;closeScreen();persist();toast(newSeed!=null?'新的火堆已经点燃':'已读取存档')
}
$('#file').onchange=async ev=>{
 let file=ev.target.files[0];ev.target.value='';if(!file)return;
 try{if(file.size>70000000)throw new Error();let w=JSON.parse(await file.text());if(!valid(w))throw new Error();imported=w;openScreen('load')}catch{toast('无法识别这份存档，原进度没有改变')}
};
function play(on){
 if(state.ended){openScreen('end');return}
 if(watch)finishWatch();else if(stopDay)speed=prevSpeed;playing=on;stopDay=0;acc=0;clockView();if(!playing){persist();refresh()}
}
let prevSpeed=1,watch=null;
function followProgress(days,site){
 if(state.event){openScreen('event');return}
 if(site&&!S.home().project)return;
 const old=watch?.speed??(stopDay?prevSpeed:speed);
 closeScreen();play(true);
 watch={speed:old,chapter:journey.current(),until:state.day+days,site};
 speed=site?1:30;
 if(site)Art.focus('build');
 clockView()
}
function finishWatch(){
 if(!watch)return;
 speed=watch.speed;watch=null;playing=false;stopDay=0;acc=0
}
function advance(days){
 let beforeEvent=state.event,beforePromise=state.promise;
 for(let i=0;i<days;i++){
  S.tick();
  if(state.ended){finishWatch();playing=false;persist();openScreen('end');break}
  if(watch){
   let built=watch.site&&watch.site!==S.home().project,completed=watch.chapter!==journey.current();
   if(state.event||built||completed||beforePromise&&!state.promise||state.day>=watch.until){
    let msg=state.event?'围火议事 · '+state.event.title:built?S.builds[watch.site.k][0]+'建成':completed?'主线推进 · '+chapterInfo(S.home(),S.summary()).title:beforePromise&&!state.promise?'约定有了结果':S.date()+' · 时间已暂停';
    finishWatch();beep(true);document.body.classList.add('panel');$('#side').scrollTop=0;toast(msg);break
   }
  }
  if(beforePromise&&!state.promise&&(!state.auto&&state.stop!==false||stopDay===-1)){
   if(stopDay)speed=prevSpeed;stopDay=0;playing=false;
   beep(true);document.body.classList.add('panel');$('#side').scrollTop=0;toast(state.promises[0].ok?'约定已经兑现':'约定到期，没能兑现');break
  }
  beforePromise=state.promise;
  if(stopDay>0&&state.day>=stopDay){stopDay=0;speed=prevSpeed;playing=false;toast('进入'+S.seasons[S.season()]+'季');break}
  if(state.event&&!beforeEvent&&!state.auto){
   beep(true);document.body.classList.add('panel');
   $('#side').scrollTop=0;if(state.stop!==false){if(stopDay)speed=prevSpeed;stopDay=0;playing=false;toast('有新的篝火议事，时间已暂停');break}
  }
  beforeEvent=state.event
 }
 if(!playing||performance.now()-lastUI>140){refresh();lastUI=performance.now()}if(!playing)persist()
}
function click(action){
 if(!action||action==='noop')return;
 let [a,k,id]=action.split(':'),t=S.home();
 if(state.ended&&['pair','grant','harvest','watchBuild','journeyRun','runTo','pin','act','decide','delegate','buildnow','cancel','law','skip'].includes(a)){toast('部落已消亡，无法继续治理');return}
 if(a!=='sound')beep();
 if(Object.hasOwn(pageTitles,a)){openScreen(a,k||0);return}
 switch(a){
 case 'close':closeScreen();break;
 case 'back':back();break;
 case 'home':document.body.classList.add('panel');$('#side').scrollTop=0;break;
 case 'collapse':document.body.classList.remove('panel');break;
 case 'follow':selected=+k;closeScreen();Art.follow(+k);break;
 case 'daily':if(screen)closeScreen();toast(Art.focus(k)+' · 再点「村落日常」切换地点');break;
 case 'zoom':Art.zoom(+k===0?0:+k>0?1.24:1/1.24);break;
 case 'sound':sound=!sound;beep(true);refresh();break;
 case 'play':play(!playing);break;
 case 'speed':play(true);speed=+k;clockView();break;
 case 'step':if(!state.ended){play(false);advance(1)}else openScreen('end');break;
 case 'journeyRun':followProgress(+k,null);break;
 case 'watchBuild':followProgress(360,t.project);break;
 case 'runTo':closeScreen();play(true);prevSpeed=speed;speed=30;stopDay=-1;clockView();break;
 case 'ack':state.notice=false;persist();closeScreen();break;
 case 'pair':{let why=C.introduction(+k,+id);if(!why){back();arg=+k;changed(false)}toast(why||'两家约好，接下来九十天相互照应');break}
 case 'grant':{let why=C.grant(+k);changed();toast(why||state.logs[0].msg);break}
 case 'harvest':{let why=S.earlyHarvest();changed();toast(why||state.logs[0].msg);break}
 case 'skip':closeScreen();play(true);prevSpeed=speed;speed=120;stopDay=state.day+90-state.day%90;clockView();break;
 case 'decide':case 'delegate':
  if(watch)finishWatch();
  if(a==='delegate')S.delegate();else if(!S.decide(+k))return;state.notice=false;
  closeScreen();persist();toast(state.logs[0].msg);break;
 case 'pin':{let list=state.pinned,i=list.indexOf(+k);if(i===-1)list.push(+k);else list.splice(i,1);changed();break}
 case 'buildnow':if(S.build(k)){closeScreen();persist();Art.focus('build');toast(S.builds[k][0]+'已备料，推进时间让族人来帮忙')}break;
 case 'cancel':if(watch?.site)finishWatch();S.cancel();changed();break;
 case 'law':S.policy(k,+id);changed();toast(S.policies[k][0]+' · '+S.policies[k][+id+1][0]);break;
 case 'act':{let err=S.action(k,+id);if(screen==='raid')back();changed();toast(err||state.logs[0].msg);break}
 case 'write':if(persist(backupKey)){if(screen==='overwrite')back();modal();toast('已保存独立备份')}else toast('浏览器未能写入，请导出存档');break;
 case 'export':exportFile();break;
 case 'import':$('#file').click();break;
 case 'replace':replaceWorld(k==='load'?imported:saved(backupKey));break;
 case 'scenario':replaceWorld(JSON.parse($('#valley').textContent));break;
 case 'restart':replaceWorld(null,k==='same'?state.initial:Math.floor(Math.random()*4294967296),k==='same'?!!state.varied:true);break
 }
}
document.addEventListener('click',ev=>{
 if(ev.target===$('#cover')){closeScreen();return}
 let b=ev.target.closest('[data-a]');if(b&&!b.disabled)click(b.dataset.a)
});
document.addEventListener('change',ev=>{
 if(ev.target.hasAttribute('data-house')){arg=+ev.target.value;modal();return}
 let k=ev.target.dataset.pref;if(!k)return;
 if(k==='sound'){sound=ev.target.checked;beep(true)}else state[k]=ev.target.checked;
 persist();refresh()
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){if(screen)back();else openScreen('menu');return}
 if(ev.metaKey||ev.ctrlKey||ev.altKey||screen)return;
 if(ev.code==='Space'){ev.preventDefault();if(!ev.repeat)play(!playing)}
 if(ev.code==='ArrowRight')click('step');
 if(['1','2','3','4'].includes(ev.key))click('speed:'+([1,5,30,120][+ev.key-1]))
});
let last=0,acc=0,lastDraw=0,saveTime=0,lastUI=0,phase=.5;
function frame(now){
 let elapsed=Math.min(300,now-last);last=now;
 if(!screen&&playing&&!document.hidden){
  acc+=elapsed*speed/1000;
  if(acc>=1){let n=fl(acc);acc-=n;advance(n)}
  if(now-saveTime>5000){saveTime=now;persist()}
 }
 if(!screen&&now-lastDraw>32&&!document.hidden){
  lastDraw=now;
  phase=playing&&speed===1&&!watch?.site?((state.day%24+acc)/24+.26):.5;
  Art.draw(now,phase,selected,playing)
 }
 requestAnimationFrame(frame)
}
window.addEventListener('pagehide',()=>persist());
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();last=performance.now()});
let existing=saved(saveKey);try{if(!valid(existing))existing=null}catch{existing=null}
if(existing){state=existing;S.load(state)}else state=S.start();
initUI();refresh();Art.draw(0,.5,0);requestAnimationFrame(frame);
