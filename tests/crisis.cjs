const S=require('../src/sim.js');
let w=S.start(Number(process.argv[2])||887131),t=S.home(),deaths={},start=0;
for(let d=0;d<36000&&!w.ended;d++){
 if(d%30===0){
  for(let k of [t.ids.length+3>S.beds(t)?'hut':'store','store','net','field','well','herb','hall','shop','ditch','wall'])if(S.build(k))break;
 }
 if(w.event)S.delegate();S.tick();
 if(d%10===0){let s=S.summary(); console.log(S.date(),w.spell,~~t.food,~~t.crop,~~t.daily.in,~~t.daily.out,~~s.full,~~s.privateFood,t.ids.length,'children',s.children,'foodDays',s.days,'wood',~~t.wood,'trust',~~s.trust,'ill',s.sick,'hp',~~s.health,'deaths',t.deaths,'other',w.tribes.slice(1).map(u=>u.ids.length).join(','),'promise',w.promises[0]?.kind,w.promises[0]?.ok)}
}
for(let p of Object.values(w.people))if(!p.tribe&&p.death)deaths[p.cause]=(deaths[p.cause]||0)+1
console.log(deaths,t.b,w.logs.slice(0,8).map(l=>l.msg));
