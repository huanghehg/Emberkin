'use strict';
const C=S.society;
const sign=n=>(n>0?'+':'')+round(n);
function formatForecast(){
 const z=C.forecast();
 if(z.active)return `<span>${z.name} · 余 ${z.end-state.day+1} 天</span>`;
 if(z.left>0&&z.left<=30)return `<span>约 ${z.left} 天后 · ${z.name}</span>`;
 return ''
}
function rules(e){
 const p=e.poll;
 return ['四十岁起长者的意见按三人计','每位年满十六岁的族人一票','首领的意见优先'][p.rule]
}
function meeting(e,t){
 if(!e)return '<p>暂时没有待议的事情。</p>';
 let poll=e.poll||C.ballot(e),winner=C.popular(e),n=poll.votes.length;
 let who=e.who&&S.get(e.who),plans=e.plans;
 let choices=e.choices.map(([title,desc,k,cost],i)=>{
  let no=k&&t[k]<cost,plan=plans?.[i],voters=poll.votes.filter(a=>a.i===i),ratio=voters.length/(n||1);
  let speaker=plan?S.get(plan.who):voters.length?S.get(voters[0].id):null;
  return `<div class="proposal ${no?'unavailable':''}">
  ${plan?`<button class="speaker row" data-a="person:${plan.who}">${face(speaker)}<span><b>${speaker.name}</b>　${plan.voice}</span></button>`:''}
  <button class="pick" data-a="decide:${i}" ${no?'disabled':''}>
   <div class="spread"><h3>${title}</h3><span class="votes">${winner===i?'◆ ':''}${voters.length} 人支持</span></div>
   <p>${desc}${no?'　物资不足':''}</p>
   <div class="meter"><b style="width:${ratio*100}%;background:${i===winner?'#efb958':'#83b6a2'}"></b></div>
  </button></div>`
 }).join('');
 return `<div class="gather"><div class="spread"><h2>${e.title}</h2><small>还剩 ${e.deadline-state.day} 天</small></div>
 <p>${e.body}</p>${!plans&&who?`<button class="row link spokesperson" data-a="person:${who.id}">${face(who)}<b>${who.name} · ${S.jobs[who.job]}</b>${svg('next',14)}</button>`:''}
 <div class="spread consult"><small>${n} 人表态 · ${rules(e)}</small><button class="link" data-a="voices">查看立场 ${svg('next',13)}</button></div>
 <div class="stack">${choices}</div>
 <div class="spread gap"><small>◆ 到期按议事规矩选择可行方案</small>${btn('delegate','听大家的')}</div></div>`
}
function opinions(e){
 let poll=e.poll,rule=rules(e);
 return `<h2>${e.title}</h2><p class="gap">${rule}。这是提议当天的意见。首领仍可以采纳少数人的主张，忽视多数意见会消耗信任。</p>
 ${e.choices.map(([label],i)=>{
 let votes=poll.votes.filter(v=>v.i===i);
 if(!votes.length)return '';
 return `<hr><div class="spread"><h3>${label}</h3><b>${votes.length} 人</b></div>
 <div class="grid2 gap">${votes.map(v=>{let p=S.get(v.id);return `<button class="row choice" data-a="person:${v.id}">${face(p)}<div class="grow"><b>${p.name} ${v.id===poll.leader?' · 首领':''}</b><p>${v.reason}</p></div></button>`}).join('')}</div>`
 }).join('')}`
}
const aids={
 hall:['build','修建议事长屋','为长屋留出木石，备料开工。入冬前需要给取暖留些柴火。'],
 well:['build','修建石井','备好石料开工。病人可先在政令中集中救治。'],
 depot:['build','修建粮仓','备好材料后，愿意帮忙的人会自己过来。'],hut:['build','营建长屋','工程需要木材和石料，已有工程时需先完工或停建。'],fire:['policy','安排营造','倡议营造能鼓励伐木。也可以用食物换邻部的木材。'],grove:['policy','调整采猎','封山育林或把人手分到农田，能让山林慢慢恢复。'],field:['build','开垦农田','备好木石，立刻动工。过了夏天才建成的田地，要来年才能播种。'],store:['policy','动员备粮','试着增加上交份额，或通过邻部交易补充公粮。'],aid:['policy','保障口粮','按需发放，先查清是公仓见底还是个别家庭挨饿。'],fair:['policy','调整分配','改为各户自留，或在人情里拨粮给短缺家庭。每次清点时至少八成家庭需要存够两天口粮。'],link:['network','促成结伴','在人情里让余粮充足的家庭与困难户结伴，有余力时他们才会帮忙。'],care:['network','查看互助','让有余力的邻居与病弱家庭结伴，也可在政令中倡议休养。每对家庭的连续照料每十三天记一次。']};
function sidebarStory(t){
 let q=state.promise,r=state.promises[0];
 if(state.event||state.ended)return '';
 if(q){
  let prog=C.progress(q);
  return `<div class="spread"><b class="tagline">篝火之约</b><small>剩 ${q.end-state.day} 天</small></div>
  <h3>${q.title}</h3><p>${prog.label}</p><div class="meter gap"><b style="width:${prog.ratio*100}%"></b></div>
  ${btn('promise','查看约定 '+svg('arrow',17),true,false,'wide')}`
 }
 if(r&&state.notice){
  return `<div class="spread"><b class="${r.ok?'good':'danger'}">${r.ok?'兑现了约定':'没能兑现'}</b><small>${S.date(r.done)}</small></div><h3>${r.title}</h3><p>${r.why}</p>${btn('promise','查看结果 '+svg('arrow',17),true,false,'wide')}`
 }
 if(state.nextPetition&&state.day<80&&state.nextPetition>state.day&&state.promiseCount===0){
  let a=C.readiness(),d=state.nextPetition-state.day;
  return `<div class="spread"><b class="tagline">分粮之后</b><small>${d} 天后碰面</small></div><h3>${a.n-a.ready} 户私粮不足两天</h3><p>公仓还能供全村吃 ${Math.floor(t.food/S.summary().need)} 天。各家打算围火谈谈这次分粮的结果。</p>${btn('network','看看各家 '+svg('arrow',17),true,false,'wide')}`
 }
 return ''
}
function witness(q){
 let p=S.get(q.who),a=q.before,b=q.after;
 if(!a||!b)return '';
 return `<button class="row report gap wide" data-a="person:${p.id}">${face(p)}<span class="grow"><b>${p.name} · 从立约到结果揭晓</b><br>${q.kind==='fair'&&a.house===b.house?'家中存粮 '+a.days+' 天 → '+b.days+' 天　':''}个人信任 ${a.trust}% → ${b.trust}%</span>${svg('next',16)}</button>`
}
function belowReserve(t){
 let low=[...C.group(t).values()].filter(g=>g.days<2).sort((a,b)=>a.days-b.days);
 if(!low.length)return '<p class="good gap">目前家家都留够了两天口粮。</p>';
 return `<div class="flex gap"><small>存粮最少的几户</small>${low.slice(0,3).map(g=>btn('network:'+g.h,g.rep.name+'家 · '+g.days.toFixed(1)+' 天')).join('')}</div>`
}
function promiseView(){
 let t=S.home(),q=state.promise,latest=state.promises[0],prog=q&&C.progress(q);
 let content=q?`<div class="tile contract">
 <div class="spread"><h2>${q.title}</h2><b>还有 ${q.end-state.day} 天</b></div>
 <p class="gap">${personLink(S.get(q.who))} 提议，${q.backers.length} 人赞同。${q.desc}</p>
 ${bar('进度',100*prog.ratio,'#e8ba66')}<p>${prog.label}</p>
 ${q.kind==='fair'?`<div class="checks">${[1,2,3,4].map(i=>{let l=q.checks[i-1];return `<div class="${l?(l.good?'good':'danger'):''}">${S.date(q.start+i*10)}<br><b>${l?l.ready+' / '+l.n+' 户':'待清点'}</b></div>`}).join('')}</div>${belowReserve(t)}`:''}
 <hr><p>${state.manage?'族人已获授权，可以自行落实约定。':''}${aids[q.kind][2]}</p><div class="flex gap">${btn(aids[q.kind][0],aids[q.kind][1],true)}${aids[q.kind][0]!=='network'?btn('network','人情往来'):btn('policy','查看政令')}${btn('runTo','推进到结果')}</div>
 </div>`:latest?`<div class="tile contract"><span class="${latest.ok?'good':'danger'}">${latest.ok?'践诺':'失约'} · ${S.date(latest.done)}</span><h2>${latest.title}</h2>
 <p class="gap">${personLink(S.get(latest.who))} 当初提议，${latest.backers.length} 人支持。${latest.why}</p>${witness(latest)}
 <p>${latest.ok?'仍在部落的支持者信任增加 9 点，其他人增加 3 点。':'仍在部落的支持者信任减少 14 点，其他人减少 4 点。'}首领声望 ${latest.ok?'+7':'−12'}。</p>
 ${state.notice?btn('ack','回到河谷',true,false,'gap'):''}</div>`:'<p>新的提案会来自各家的实际处境。接受后，在约定期限内组织大家一起完成。</p>';
 return `<div class="spread"><h3>公共信用</h3><em>${sign(t.goodwill)} 点</em></div><p>每次践诺增加 7 点，失约减少 11 点，范围为 −30 至 24。信用影响族人响应倡议的意愿，随时间淡去。</p><div class="gap">${content}</div>
 ${state.promises.length?`<hr><h3>过去的约定</h3><div class="stack gap">${state.promises.slice(0,12).map(z=>`<div class="spread"><span><small>${S.date(z.done)}</small>　${z.title}</span><span class="${z.ok?'good':'danger'}">${z.ok?'已兑现':'未兑现'}</span></div>`).join('')}</div>`:''}
 <hr><h3>议事记录</h3><div class="stack gap">${state.reviews.slice(0,24).map(z=>`<div class="spread"><div><b>${z.choice}</b><p>${S.date(z.day)} · ${z.title}</p></div><small>${z.support} / ${z.n} 人支持</small></div>`).join('')||'<p>第一次议事还没结束。</p>'}</div>`
}

function familyMap(t){
 let groups=C.group(t),all=[...groups.values()];
 if(!all.length)return '<p>村里已经没有住户了。</p>';
 let list=all.slice().sort((a,b)=>a.days-b.days);
 let a=groups.get(+arg)||groups.get(t.exchanges[0]?.b)||list[0],h=a.h;
 let contacts=all.filter(b=>b.h!==h).map(b=>({b,...C.ties(t,h,b.h),kin:C.kin(a,b),partner:C.paired(t,h,b.h)}));
 contacts.sort((x,y)=>+y.partner-+x.partner||y.score-x.score||+y.kin-+x.kin||Math.abs(y.b.days-a.days)-Math.abs(x.b.days-a.days));
 let slots=[[19,20],[81,20],[13,51],[87,51],[23,82],[77,82]],lines='',buttons='';
 const node=(g,x,y,css,context)=>`<button class="homeNode ${css}" style="left:${x}%;top:${y}%" data-a="${css==='here'?'person:'+g.rep.id:'network:'+g.h}">${face(g.rep)}<b>${g.rep.name}家</b><span>${context}</span></button>`;
 for(let [i,{b,score,send,got,care,help,partner,kin}] of contacts.slice(0,6).entries()){
  let [x,y]=slots[i],real=send+got+care+help>0,stroke=partner?'#ffd270':real?'#8fd5ae':kin?'#90b8d8':'#556e64';
  lines+=`<line x1="50" y1="50" x2="${x}" y2="${y}" stroke="${stroke}" stroke-width="${.42+score/170}" ${!real&&!partner?'stroke-dasharray="1.6 1.2"':''}/>`;
  let text=partner?'结伴':real?send+care>0&&got+help>0?'互有往来':got+help>0?'帮助过我':'我帮过他':kin?'亲人':'未往来';
  buttons+=node(b,x,y,partner?'bonded':real?'known':'',text)
 }
 let partner=t.pairs.find(p=>p.end>state.day&&(p.a===h||p.b===h)),mate=partner&&groups.get(partner.a===h?partner.b:partner.a);
 let err=C.grant(h,true);
 let logs=t.exchanges.filter(l=>l.a===h||l.b===h);
 let n=contacts.filter(v=>v.help+v.care+v.send+v.got>0).length;
 return `<div class="spread"><select class="houseSelect" data-house aria-label="切换观察家庭">${list.map(b=>`<option value="${b.h}" ${h===b.h?'selected':''}>${b.rep.name}家 · ${b.days.toFixed(1)} 天粮</option>`).join('')}</select>${btn('promise','篝火之约')}</div>
 <div class="mapSplit gap"><div class="network">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><circle cx="50" cy="50" r="36" stroke="#41574a" stroke-width=".25" fill="none"/>${lines}</svg>
 ${node(a,50,51,'here',n+' 户往来')}${buttons}</div>
 <div class="tile familyInfo"><h2>${a.rep.name}家</h2>
 <div class="flex gap">${a.ps.map(personLink).join(' ')}</div>
 <div class="foodTotal gap"><b>${a.f.food.toFixed(1)}</b> 份私粮 <small>约 ${a.days.toFixed(1)} 天</small></div>
 <p>${a.ps.some(p=>p.full<65)?'<span class="danger">有人挨饿</span>':a.dependents?a.dependents+' 人需要照顾':'暂无病弱或幼儿'}</p>
 <p>${mate?`与<button class="link" data-a="network:${mate.h}">${mate.rep.name}家</button>结伴，余 ${partner.end-state.day} 天。`:'可以邀请一户邻居相互照应。'}</p>
 <div class="stack gap">${btn('introduce:'+h,mate?'已经结伴':'邀请邻居结伴',!mate,!!mate||!a.adults.length)}
 ${btn('grant:'+h,err||'拨 8 份公粮',false,!!err)}
 ${a.days>3&&!err?'<small class="danger">此户已有三天余粮，再拨粮会被视为偏心。</small>':''}</div></div></div>
 <div class="legend">点头像切换 · 金线为结伴，绿线为互助，虚线为尚无往来。最多显示六户。</div>
 <hr><div class="spread"><h3>谁帮过谁</h3><small>全村已互赠 ${t.giftTotal.toFixed(1)} 份粮 · 跨户照料 ${t.careTotal} 人日</small></div>
 <div class="stack gap">${logs.slice(0,15).map(l=>`<div class="exchange"><small>${S.date(l.day)}</small><span>${personLink(S.get(l.from))} ${l.kind==='pair'?'与':l.kind==='care'?'照看了':'送给'} ${personLink(S.get(l.to))} ${l.kind==='food'?l.food.toFixed(1)+' 份粮 · '+l.why:l.kind==='pair'?'结伴':''}</span></div>`).join('')||'<p>这户还没有近期往来。邻居会衡量自家余粮、亲缘、情分和对方的处境，再决定是否相助。</p>'}</div>`
}
function meetNeighbor(t,h){
 let groups=C.group(t),a=groups.get(h);
 if(!a)return '';
 return `<h3>给${a.rep.name}家找个伴</h3><p>拿出 12 份公粮请两家围火吃饭，结伴 90 天。遇到困难时，对方会优先考虑帮忙。若两家都在挨饿，结伴也变不出粮食。</p><p class="gap">${a.rep.name}家有 ${a.days.toFixed(1)} 天口粮 · 公仓 ${fmt(t.food)} 份</p>
 <div class="grid2 gap">${[...groups.values()].filter(b=>b.h!==h).sort((x,y)=>a.days<2?y.days-x.days:x.days-y.days).map(b=>{
  let err=C.introduction(h,b.h,true);
  return choice('pair:'+h+':'+b.h,b.rep.name+'家',err||b.days.toFixed(1)+' 天口粮 · '+(b.dependents?b.dependents+' 人需照顾':'有 '+b.adults.length+' 位成年人'),!!err,face(b.rep))
 }).join('')}</div>`
}

let projections;
function outlookView(){
 if(state.ended)return '<p>火堆已经熄灭。可以从菜单选择另一个开局。</p>';
 if(!projections)projections=['assembly','communal','private'].map(route=>forecastYear(S,route));
 let colors=['#f1c06e','#81cfbd','#eca287'],i=+arg,a=projections[i],max=Math.max(10,...projections.flatMap(v=>v.range.map(l=>l.d)),a.startRations);
 let lines=projections.map((v,j)=>{
  let points=[a.startRations,...v.range.map(r=>r.d)].map((d,k)=>[k/36*600,96-d/max*89]);
  let path=points.map(([x,y],index)=>(index?'L':'M')+x.toFixed(1)+','+y.toFixed(1)).join(' ');
  let [x,y]=points.at(-1);
  return `<path d="${path}" fill="none" stroke="${colors[j]}" stroke-width="${j===i?3:1.5}" stroke-opacity="${j===i?1:.63}" stroke-dasharray="${j===i?'none':'5 4'}" vector-effect="non-scaling-stroke"/><circle cx="${x}" cy="${y}" r="4" fill="${colors[j]}"/>`
 }).join('');
 return `<div class="spread"><b>同一个河谷，三种选择</b><span class="badge">不改存档</span></div>
 <p class="gap">从今天起试演 360 天。天气相同，分粮和履约方式各异。点选一种，看各家这一年发生了什么。</p>
 <div class="routeList gap">${projections.map((v,j)=>`<button data-a="outlook:${j}" style="--ink:${colors[j]}" class="route ${j===i?'sel':''}"><b>${v.label}</b><strong>${v.ended?'已消亡':v.food+' 天粮'}</strong><small>${v.pop} 人 · 信任 ${v.trust}%</small></button>`).join('')}</div>
 <div class="plot"><div class="spread small"><span>余粮可用天数 · 每十天记录</span><span>最高 ${max} 天</span></div>
 <svg viewBox="-6 -2 612 106" preserveAspectRatio="none" role="img" aria-label="三条路线下余粮天数的变化">${[0,150,300,450,600].map(x=>`<line x1="${x}" y1="3" x2="${x}" y2="96" stroke="#40504a"/>`).join('')}<path d="M0 96H600M0 50H600" stroke="#40504a"/>${lines}</svg>
 <div class="spread small"><span>今天</span><span>90 天</span><span>180 天</span><span>270 天</span><span>360 天</span></div></div>
 <div class="forecastSummary"><h3>${a.label} · ${a.ended?'第 '+a.days+' 天火堆熄灭':'一年后'}</h3>
 <p>${['议事按部落规矩表决，接下各户留粮的约定后，改为多留给家人。','最初选择全部入仓，遇到修粮仓的提议就优先采纳。','最初让家庭多留粮食，优先考虑各户储备。'][i]}其他决议按大家的意见办理，尝试为承诺调配人手和材料。</p>
 <div class="facts gap"><span><b>${a.publicFood}</b>公粮</span><span><b>${a.privateFood}</b>私粮</span><span><b>${a.shares}</b>邻里赠粮</span><span><b>${a.care}</b>跨户照料人日</span></div>
 <p>${a.births} 人出生，${a.deaths} 人离世。${a.hungry?'饱腹不足 65% 的累计 '+a.hungry+' 人日。':'无人持续挨饿。'}${a.promises.length?'兑现了 '+a.promises.filter(x=>x.ok).length+' / '+a.promises.length+' 项到期或完成的约定。':''}</p></div>
 <div class="stack gap">${a.spans.map(sp=>`<div class="spanStory"><div class="spread"><b>${S.date(sp.start)} 起</b><small>期末余粮约 ${sp.days} 天</small></div>${sp.items.map(l=>`<p>${l.msg}</p>`).join('')||'<p>这段时间，河谷平静无事。</p>'}</div>`).join('')}</div>
 <p class="gap">这是一组模拟结果。部落里的相遇、疾病和收获含有随机性，单次差异不能说明哪套制度更好。</p>
 ${btn('close','回到原来的河谷',true,false,'wide')}`
}
