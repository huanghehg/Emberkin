const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
// Keep this historical fixture reproducible using the original simulation.
const archive=fs.readFileSync(path.resolve(__dirname,'../版本/薪火-初版.html'),'utf8');
const script=archive.split('<script>').find(chunk=>chunk.includes('const Sim=')).split('</script>')[0];
const S=require('node:vm').runInNewContext(script+'\nSim;');
const w=S.start(),t=S.home();
for(let d=0;d<360*56;d++){
 if(w.event)S.delegate();
 if(d%30===0&&d<360*29){
  for(let k of [t.ids.length+3>S.beds(t)?'hut':'store','store','net','field','well','herb','hall','shop'])if(S.build(k))break;
 }
 S.tick()
}
const actual=[S.year(),t.ids.length,S.beds(t),Math.floor(t.wood),t.births,t.deaths,S.stage(t)];
console.log(actual,w.event?.title);
assert.deepEqual(actual.slice(0,4),[57,112,85,5]);
assert.ok(JSON.stringify(w)===fs.readFileSync(path.resolve(__dirname,'../src/valley.json'),'utf8'),'archived challenge must match the year 57 simulation');
