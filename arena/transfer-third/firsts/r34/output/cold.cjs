const {launch,fs,serve}=require('./runtime.cjs');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const {url,s}=await serve();
  const profile=fs.mkdtempSync('output/session-');
  let ctx;
  try {
    ctx=await chromium.launchPersistentContext(profile,{...launch,viewport:{width:1280,height:770}});
    const p=ctx.pages()[0];
    p.setDefaultTimeout(4500);
    await p.goto(url+'index.html?dish=1');
    await p.evaluate(async()=>{await navigator.serviceWorker.ready; if(!navigator.serviceWorker.controller) await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',()=>r(),{once:true}));});
    await p.locator('#workFile').setInputFiles('output/run1-work.json');
    await p.locator('#portions').waitFor();
    await p.locator('#more').click();
    assert.equal(await p.locator('#portions').inputValue(),'2');
    await (await ctx.newCDPSession(p)).send('Network.clearBrowserCache');
    await ctx.close();ctx=null;
    s.close();
    console.log('browser and local HTTP server closed, HTTP cache cleared');
    ctx=await chromium.launchPersistentContext(profile,{...launch,viewport:{width:320,height:568},offline:true,hasTouch:true,isMobile:true});
    const m=ctx.pages()[0];m.setDefaultTimeout(4500);
    const response=await m.goto(url+'index.html?dish=1',{timeout:5000});
    assert(response.fromServiceWorker());
    assert.equal(await m.locator('#portions').inputValue(),'2');
    assert.equal(await m.locator('#title').innerText(),'香菇豆腐蛋花湯');
    assert((await m.locator('#more').boundingBox()).y < 524);
    assert.equal(await m.locator('#shopping .item').count(),12);
    assert.equal(await m.evaluate(()=>navigator.onLine),false);
    await m.screenshot({path:'output/cold-restored.png'});
    await m.locator('#more').tap();
    await m.reload();
    assert.equal(await m.locator('#portions').inputValue(),'3');
    const dp=m.waitForEvent('download');
    await m.locator('#csv').tap();await (await dp).saveAs('output/cold.csv');
    assert.equal(fs.readFileSync('output/cold.csv','utf8'),fs.readFileSync('output/run1-mobile.csv','utf8'));
    console.log('PASS cold offline return, list updated and CSV identical after native download');
  } finally {
    await ctx?.close();
    if(s.listening)s.close();
    fs.rmSync(profile,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
