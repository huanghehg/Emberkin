const s=require('../src/sim.js');
for(let strategy of process.argv[2]?[process.argv[2]]:['builder','passive','forage'])for(let seed of [887131,100,900,111]){
let w=s.start(seed),t=s.home(),out=[],reason={},peak=20;
for(let i=1;i<=360*100&&!w.ended;i++){
 if(strategy!=='passive'&&i%15===1){
  for(let k of [t.ids.length+3>s.beds(t)?'hut':'store','store','net',...(strategy==='builder'?['field']:[]),'well','herb','shop','hall','ditch','wall'])if(s.build(k))break;
 }
 s.tick();peak=Math.max(peak,t.ids.length);
 if(i%3600===0)out.push(t.ids.length);
}
for(let p of Object.values(w.people))if(p.tribe===0&&p.cause)reason[p.cause]=(reason[p.cause]||0)+1
console.log(strategy,seed,~~(w.day/360),out.join('/'),peak,reason, 'others', w.tribes.slice(1).map(t=>t.ids.length));
}
