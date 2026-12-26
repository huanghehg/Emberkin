const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
const url=pathToFileURL(path.resolve(__dirname,'../薪火.html')).href;
async function main(){
 const browser=process.env.WK?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768},acceptDownloads:true}),err=[];
 p.on('pageerror',e=>{err.push(e.stack);console.error(e.stack)});p.on('console',e=>{if(e.type()==='error')console.error(e.text())});
 p.setDefaultTimeout(12000);
 let run=async s=>p.evaluate(s),tap=async a=>p.locator((await p.locator('#cover').isVisible()?'#modal ':'')+'[data-a="'+a+'"]:visible').first().click(),close=()=>tap('close');
 await p.goto(url);
 assert.deepEqual(await run('[S.home().ids.length,Object.keys(S.home().houses).length,playing,valid(state)]'),[20,10,false,true]);
 let startJSON=await run('JSON.stringify(state)');
 await tap('outlook');await tap('outlook:1');await tap('outlook:2');assert.equal(await p.locator('.plot path').count(),4);await close();
 assert.ok(startJSON===await run('JSON.stringify(state)'));
 await tap('event');await tap('decide:1');assert.equal(await run('S.home().pol.share'),2);
 await tap('people');await p.locator('#query').fill('鹿遥');assert.equal(await p.locator('.personRow:visible').count(),1);
 await tap('person:1');await tap('pin:1');await tap('person:2');await tap('back');await tap('back');assert.equal(await p.locator('#query').inputValue(),'鹿遥');await close();
 await tap('people:1');assert.equal(await p.locator('#modal .tile').count(),10);await close();
 await tap('build');await tap('buildnow:store');assert.equal(await run('S.home().project.k'),'store');
 await tap('policy');await tap('law:focus:2');await close();
 await tap('speed:30');await p.waitForFunction('state.day>=5');await p.keyboard.press('Space');assert.equal(await run('playing'),false);
 await tap('step');await tap('speed:120');await p.waitForFunction('!playing&&state.event');
 assert.equal(await run("state.event.k"),'council');assert.equal(await run("state.day"),18);
 await tap('event');await tap('voices');assert.equal(await p.locator('#modal .choice').count(),await run('state.event.poll.votes.length'));await tap('back');
 await tap('decide:1');await tap('promise');await tap('runTo');await p.waitForFunction('!playing&&state.notice');
 assert.equal(await run('S.home().b.store'),1);
 await tap('promise');await tap('ack');
 await tap('speed:120');await p.waitForFunction('!playing&&state.event');await tap('event');await tap('delegate');
 console.log('first stop day',await run('state.day'));
 await tap('world');let init=await run('S.w.tribes[1].relation');await tap('act:gift:1');assert.ok(await run('S.w.tribes[1].relation')>init);await close();
 await tap('book');await tap('book:2');await close();await tap('tech');await close();
 await tap('nature');await close();await tap('save');await tap('write');
 let before=await run('JSON.stringify(state)');await close();await tap('step');await tap('save');await tap('restore');await tap('replace:restore');assert.ok(before===await run('JSON.stringify(state)'));
 let dl=p.waitForEvent('download');await tap('save');await tap('export');let file=await dl,filePath=await file.path();assert.ok(fs.readFileSync(filePath,'utf-8')===before);await close();
 await tap('menu');await tap('new');await tap('restart:random');assert.equal(await run('state.day'),0);
 await tap('save');await p.locator('#file').setInputFiles({name:'save.json',mimeType:'application/json',buffer:Buffer.from(before)});await tap('replace:load');assert.ok(before===await run('JSON.stringify(state)'));
 await p.reload();assert.ok(before===await run('JSON.stringify(state)'));
 console.log('save, export/import and reload OK');
 await tap('menu');await p.locator('[data-pref="auto"]').check();await p.locator('[data-pref="manage"]').check();
 assert.ok(await run("state.auto&&state.manage"));await tap('skip');await p.waitForFunction('!playing&&state.day%90===0');
 await tap('speed:120');await p.waitForFunction('state.day>550',{},{timeout:9000});await tap('play');await tap('zoom:1');await tap('zoom:0');await tap('collapse');await tap('home');
 assert.ok(await run('state.day>550&&!playing&&valid(state)'));
 console.log('real time, skip & fast-forward OK',await run('S.date()'));
 await run('advance(360*10)');
 for(let k of ['people','network','policy','build','tech','book','nature','world','menu','save','help']){await tap(k);assert.ok(await run('$("#modal").innerText.length>30'));await close()}
 await p.setViewportSize({width:390,height:844});
 for(let k of ['people','network','policy','build','tech','book','nature','world','menu','save']){await tap(k);let excess=await run('$(".mbody").scrollWidth-$(".mbody").clientWidth');assert.ok(excess<=1,k+' mobile overflow '+excess);await close()}
 await tap('menu');await tap('outlook');assert.equal(await p.locator('.route').count(),3);assert.ok(await run('$(".mbody").clientWidth>=$(".mbody").scrollWidth-1'));await close();
 await tap('menu');await tap('new');await tap('scenario');
 assert.deepEqual(await run('[S.year(),S.home().ids.length,S.beds(S.home()),Math.floor(S.home().wood),valid(state)]'),[57,112,85,5,true]);
 await tap('people');await tap('people:6');assert.ok(await run('$("#modal").innerText.includes("劳动倡议")'));await close();
 await tap('step');await p.reload();assert.equal(await run('state.day'),20161);
 await tap('menu');await tap('new');await tap('restart:same');assert.ok(await run('S.home().ids.length===20&&!playing'));
 await tap('network');let f=await run('Number($(".houseSelect").value)');await tap('introduce:'+f);
 await p.locator('[data-a^="pair:"]:enabled').first().click();assert.ok(await run('S.home().pairs.length===1'));
 await tap('grant:'+f);assert.ok(await run('S.home().food===460'));await close();
 await tap('event');await tap('decide:0');await tap('speed:120');await p.waitForFunction('state.event&&!playing');
 await tap('event');await tap('decide:1');await tap('promise');assert.ok(await p.locator('.contract [data-a^="network:"]').count());await tap('policy');await tap('law:share:0');await tap('back');
 await tap('runTo');await p.waitForFunction('!playing&&state.notice');assert.equal(await run('state.promises[0].ok'),true);
 await tap('promise');assert.ok(await p.locator('.report').count());await p.locator('.report').click();assert.equal(await run('screen'),'person');await close();
 assert.deepEqual(err,[]);console.log('desktop & mobile OK',process.env.WK?'WebKit':'Chrome');
 } finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
