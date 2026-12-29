const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),os=require('node:os'),{pathToFileURL}=require('node:url');
(async()=>{
let tmp=fs.mkdtempSync(path.join(os.tmpdir(),'xinhuo-')),game=path.join(tmp,'河谷 独立游戏.html');
fs.copyFileSync(path.resolve(__dirname,'../薪火.html'),game);
const b=await chromium.launch({channel:'chrome'});
try{
const p=await b.newPage({viewport:{width:1440,height:900}});let errors=[],urls=[];
p.on('pageerror',e=>errors.push(e.message));p.on('request',request=>urls.push(request.url().slice(0,60)));
// Click the first frame at a known time. The villagers now leave their opening positions.
await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});
await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
await p.context().setOffline(true);await p.goto(pathToFileURL(game).href);await p.clock.runFor(270);
await p.screenshot({path:path.resolve(__dirname,'../开局.png')});
await p.mouse.move(469,456);await p.mouse.down();await p.clock.runFor(1300);await p.mouse.up();
assert.deepEqual(await p.evaluate('[screen,S.get(selected)?.name]'),['person','白芷']);console.log('person',await p.evaluate('S.get(selected).name'));await p.keyboard.press('Escape');
await p.mouse.click(598,347);assert.equal(await p.evaluate('screen'),'house');await p.keyboard.press('Escape');
await p.mouse.click(596,461);assert.equal(await p.evaluate('screen'),'event');
await p.clock.resume();await p.locator('[data-a="decide:0"]').click();
await p.keyboard.press('Space');await p.waitForTimeout(1350);await p.keyboard.press('Space');assert.ok(await p.evaluate('state.day>0&&!playing'));
await p.evaluate('state.auto=true;advance(270)');assert.equal(await p.evaluate('S.season()'),3);
await p.waitForTimeout(270);assert.ok(urls.every(u=>u.startsWith('file:')));assert.deepEqual(errors,[]);
console.log('offline, canvas clicks and winter OK',urls,await p.evaluate('S.date()'));
}finally{await b.close()}
})();
