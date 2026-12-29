'use strict';
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=process.env.WK?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:930}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // WebKit treats even file navigation as unreachable in simulated airplane mode.
  if(process.env.WK)await page.route(/^https?:/,route=>route.abort());
  else await page.context().setOffline(true);
  await page.goto(pathToFileURL(path.resolve(__dirname,'../薪火.html')).href);
  const run=js=>page.evaluate(js);
  const modal=page.locator('#modal'),screen=async action=>{
   await run(`click("${action}")`);
   assert.ok(await run('$(".mbody").scrollWidth<=$(".mbody").clientWidth+1'),action);
   return modal.innerText()
  };
  const snap=async name=>{
   if(process.env.PICTURES)await modal.screenshot({path:path.join(process.env.PICTURES,name+'.png')})
  };
  await run('state.auto=state.manage=true;advance(329)');
  const saved=await run('JSON.stringify(state)');
  assert.ok(await run('valid(state)'));
  const [kid,mom,dad]=await run('(()=>{const p=S.folk(S.home()).find(q=>S.age(q)===0);return [p.id,...p.parents]})()');
  assert.match(await screen('people:3'),/产后休养/);
  assert.match(await screen('person:'+mom),/1\.18 份口粮/);await snap('母亲');
  const profile=await screen('person:'+kid);
  assert.match(profile,/专门照看/);assert.doesNotMatch(profile,/声望|手艺|信任|今日交公/);await snap('出生');
  assert.match(await screen('network:'+await run(`S.get(${kid}).h`)),/照看/);await snap('人情');
  assert.match(await screen('book'),/净迁入/);
  assert.equal(saved,await run('JSON.stringify(state)'));
  await run('click("close");advance(1)');
  assert.match(await screen('person:'+dad),/留下照料/);await snap('父亲');
  await run('click("close");advance(6)');
  assert.match(await screen('person:'+kid),/抽空照看/);await snap('兼顾');
  await page.setViewportSize({width:375,height:812});
  for(const action of ['people:1','people:2','people:3','person:'+mom,'person:'+dad,'person:'+kid,'network:5','book','outlook']){
   const body=await screen(action);
   if(action==='outlook')assert.match(body,/迁入 .*迁出/);
   if(action==='person:'+mom)await snap('手机')
  }
  await run('click("close");click("scenario")');
  assert.match(await screen('book'),/旧存档.*57年/);
  assert.deepEqual(errors,[]);
  console.log('Family profiles, care roles, migration, old saves and mobile layout OK',process.env.WK?'WebKit':'Chrome')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
