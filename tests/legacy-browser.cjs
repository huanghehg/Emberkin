const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const url=name=>pathToFileURL(path.resolve(__dirname,'..',name)).href;
(async()=>{
 let b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1300,height:842}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.context().setOffline(true);
 const run=js=>p.evaluate(js);
 await p.goto(url('版本/薪火-初版.html'));
 const oldStart=await run('JSON.stringify(state)');
 const oldYear=await run('click("decide:0");state.auto=true;advance(360);JSON.stringify(state)');
 await p.goto(url('薪火.html'));
 await p.evaluate(([a,b])=>{localStorage.clear();localStorage.setItem('xinhuo.river.1',b);localStorage.setItem('xinhuo.river.1.manual',a)},[oldStart,oldYear]);
 await p.reload();
 assert.deepEqual(await run('[state.day,S.year(),!!S.home().links,valid(state)]'),[360,2,true,true]);
 await run('click("step");click("save");click("restore");click("replace:restore")');
 assert.deepEqual(await run('[state.day,state.event.poll.votes.length]'),[0,20]);
 assert.ok(await run('localStorage.getItem(legacyKey)')===oldYear);
 let snapshot=await run('JSON.stringify(state)');
 await run('click("outlook")');assert.ok(await run('JSON.stringify(state)')===snapshot);
 await p.locator('#modal').screenshot({path:path.resolve(__dirname,'../一年试演.png')});
 await run('click("close");click("decide:0");advance(18);click("event")');
 assert.equal(await run('state.event.k'),'council');
 await p.locator('#modal').screenshot({path:path.resolve(__dirname,'../篝火议事.png')});
 await run('click("decide:1");click("law:share:0");advance(31);');
 assert.equal(await run('state.promises[0].ok'),true);
 await run('state.auto=true;advance(330);click("network")');
 await p.locator('#modal').screenshot({path:path.resolve(__dirname,'../人情往来.png')});
 assert.deepEqual(errors,[]);
 console.log('legacy autosave and manual restore, isolated storage, pledges, captures OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
