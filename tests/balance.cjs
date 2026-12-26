const s=require('../src/sim.js');
let w=s.start(Number(process.argv[2])||887131),t=s.home(),managed=process.argv[3],years=+process.argv[4]||50;
for(let i=1;i<=360*years&&!w.ended;i++){
 if(managed&&i%15===1){
  for(let k of [t.ids.length+3>s.beds(t)?'hut':'store','net','field','well','herb','shop','hall','ditch','wall'])if(s.build(k))break;
 }
 s.tick();
 if(i%90===0&&i<1100||i%1800===0||w.ended){let a=s.summary();console.log(i,w.tribes.map(t=>t.ids.length).join(','),'beds',s.beds(t),'kids',a.children,'days',a.days,'food',~~t.food,~~a.privateFood,'trust',~~a.trust,'health',~~a.health,'wood',~~t.wood,'stone',~~t.stone,'herb',~~t.herb,'ecology',Object.values(t.land).map(x=>~~x).join(','),'b/d',t.births,t.deaths)}
}
