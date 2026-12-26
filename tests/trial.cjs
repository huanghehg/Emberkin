const S=require(process.argv[2]||'../src/sim.js');
for(let strategy of ['passive','share','keep','ration','build']){
 let w=S.start(),t=S.home();S.decide(({share:1,keep:2})[strategy]||0);if(strategy==='ration')S.policy('ration',0);
 let events=[],hungry=0,gifts=0,firsts=[],seasons=[],minHealth=120;
 for(let i=0;i<360*4&&!w.ended;i++){
 if(strategy==='build'&&i%15===0)for(let k of ['store','net','field','well','herb','shop','hall'])if(S.build(k))break;
 S.tick();let s=S.summary();
 if(w.event){events.push([i+1,w.event.title]);S.delegate()}
 hungry+=s.starve;gifts=Math.round(t.giftTotal||0);minHealth=Math.min(minHealth,Math.round(s.health));
 if(i<90)for(let l of w.logs)if(l.day===i+1)firsts.push([i+1,l.msg]);
 if(i%90===89)seasons.push(s.days)
 }
 console.log(strategy,{events,firsts,seasons,hungry,gifts,minHealth,pop:t.ids.length})
}
