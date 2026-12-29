const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=process.env.WK?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
  const run=s=>p.evaluate(s),tap=async a=>p.locator((await p.locator('#cover').isVisible()?'#modal ':'')+'[data-a="'+a+'"]:visible').first().click();
  await p.goto(pathToFileURL(path.resolve(__dirname,'../薪火.html')).href);
  let before=await run('JSON.stringify(state)');
  await tap('tasks');assert.match(await p.innerText('#modal'),/主线.*把火种交给下一代/s);
  for(let width of [320,375,414,780,960,1440]){
   await p.setViewportSize({width,height:width<780?812:900});
   assert.ok(await run('$(".mbody").scrollWidth<=$(".mbody").clientWidth+1'),'task overflow at '+width)
  }
  await tap('close');
  for(let name of ['营火','伐木','捕鱼','采石']){
   await tap('daily');assert.ok((await p.innerText('#toast')).startsWith(name));
   await p.locator('#panorama').waitFor({state:'visible'});
   const frame=()=>run("$('#map').getContext('2d').getImageData(495,376,112,87).data.reduce((a,v)=>a+v,0)");
   let a=await frame();await p.waitForTimeout(435);assert.notEqual(a,await frame(),name+' stalled')
  }
  await tap('zoom:0');assert.equal(await run('JSON.stringify(state)'),before);
  await tap('people');await tap('person:4');await tap('follow:4');
  await p.waitForFunction("document.querySelector('#panorama').textContent.includes('伐木')");
  await tap('zoom:0');
  await tap('tasks');await tap('event');await tap('decide:0');
  await tap('tasks');await tap('journeyRun:18');await p.waitForFunction('!playing&&state.day===18');
  assert.deepEqual(await run('[speed,state.event.plans[0].kind]'),[1,'depot']);
  await tap('event');await tap('decide:0');await tap('tasks');
  await tap('build:store');assert.equal(await run("$('.tile.sel b').innerText"),'高脚粮仓');await tap('buildnow:store');
  assert.equal(await run('S.home().project.work'),0);
  await tap('policy');await tap('law:focus:2');await tap('close');
  await tap('tasks');await tap('watchBuild');
  await p.waitForFunction('!!watch&&S.home().project.work>0');
  // Use the same tick loop as the wall clock and check that watching stops on completion.
  await run('advance(45)');
  assert.deepEqual(await run('[speed,playing,state.day,state.journey.done.depot.day,state.journey.done.pledge.day]'),[1,false,32,32,32]);
  await tap('promise');await tap('ack');await p.reload();
  await p.setViewportSize({width:375,height:812});
  await tap('tasks');assert.ok((await p.innerText('#modal')).includes('带着余粮迎春'));
  await p.locator('#modal [data-a^="introduce:"]').first().click();
  await p.locator('#modal [data-a^="pair:"]:enabled').first().click();
  assert.ok(await run('!!state.journey.done.pair'));await tap('close');
  await tap('daily');await tap('zoom:0');await tap('tasks');await tap('journeyRun:58');
  await p.waitForFunction('!playing');assert.equal(await run('state.day'),90);
  assert.deepEqual(errors,[]);
  console.log('Animated close-ups, task navigation, mobile pairing, guided construction and save/reload OK',process.env.WK?'WebKit':'Chrome')
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
