(async function journey() {
 const {chromium}=await import("playwright");
 const {default:AxeBuilder}=await import("@axe-core/playwright");
 const {auditInterface}=await import("../guide/scripts/audit-interface.mjs");
 const {enlargeText,restoreText}=await import("../guide/scripts/text-enlargement.mjs");
 const {default:assert}=await import('node:assert/strict');
 const fs=await import('node:fs'); const http=await import('node:http');
 const logs=[],errors=[];
 const record=(type,detail='PASS')=>{console.log(type,JSON.stringify(detail).slice(0,280));logs.push([type,detail]);fs.writeFileSync('output/checks.json',JSON.stringify(logs,null,2))};
 const serve=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost');
   if(!url.pathname.startsWith('/x/nested/')) {res.writeHead(404);res.end();return}
   const file=url.pathname.slice('/x/nested/'.length)||'index.html';
   if(!/^[\w.-]+$/.test(file)||!fs.existsSync('site/'+file)){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',({'js':'application/javascript','html':'text/html','css':'text/css','svg':'image/svg+xml'})[file.split('.').at(-1)]+'; charset=utf-8');
   res.end(fs.readFileSync('site/'+file));
 });
 await new Promise(resolve=>serve.listen(0,'127.0.0.1',resolve));
 const root='http://127.0.0.1:'+serve.address().port+'/x/nested/';
 let browser;
 try {
  browser=await chromium.launch();
  const page=async(w,h,options={})=>{
    const context=await browser.newContext({viewport:{width:w,height:h},...options});const p=await context.newPage();
    p.setDefaultTimeout(3000);
    p.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
    await p.goto(root+'index.html?trip=5');return p
  }
  const shot=(p,name)=>p.screenshot({path:'output/'+name+'.png',animations:'disabled'});
  const download=async(p,selector,target)=>{
    const [d]=await Promise.all([p.waitForEvent('download'),p.locator(selector).click()]);
    const file='output/'+target;
    await d.saveAs(file);
    return fs.readFileSync(file,'utf8');
  }
  const review=async(p,tag,axe=false)=>{
    const a=await p.evaluate(auditInterface);
    record(tag+' audit',a);
    if(axe) {
      const issues=(await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]);
      record(tag+' axe',issues);
    }
  }
  const p=await page(1366,885);
  await shot(p,'initial');
  const mobile=await page(320,568,{isMobile:true,hasTouch:true});
  await shot(mobile,'cold320');
  const base=['chicken-rice','egg-rice','mushroom-omelet','tofu-soup'];
  const inputs=base.map(x=>'input/samples/'+x+'.json');
  await p.locator('#recipesFile').setInputFiles(inputs);
  await p.waitForSelector('#notice:not([hidden])');
  assert.equal(await p.locator('#shelf button[data-action="add"]').count(),4);
  const add=async(i,pick=true)=>{
    if(pick) await p.locator('#pick').click();
    const parent=pick?'#choices':'#shelf';
    await p.locator(`${parent} button[data-i="${i}"][data-action="add"]`).click();
    if(pick) await p.locator('#done').click();
  }
  const portion=async n=>{await p.locator('#servings').fill(String(n));await p.keyboard.press('Enter')};
  await add(0,false);await portion(3);await add(2);await portion(2);await add(3);await portion(3);
  await p.waitForTimeout(140);
  await shot(p,'active');
  const expected={};
  for(const [i,serv] of [[0,3],[2,2],[3,3]]){
    const r=JSON.parse(fs.readFileSync(inputs[i]));
    for(const it of r.ingredients) {
      const k=[it.itemId,it.name,it.variant,it.unit].join('|');
      expected[k]=(expected[k]||0)+it.quantity*serv/r.servings;
    }
  }
  const compare=(csv,expected)=>{
    const [header,...rows]=csv.trim().split(/\r?\n/);
    assert.equal(header,'itemId,name,variant,quantity,unit');
    const seen={};for(const row of rows) {const [id,n,v,qty,u]=row.split(',');seen[[id,n,v,u].join('|')]=Number(qty)}
    assert.deepEqual(seen,expected);
  };
  const csv=await download(p,'#csv','desktop.csv');
  compare(csv,expected);
  const lines=await p.locator('#groceries .line').allTextContents();
  assert.equal(lines.length,Object.keys(expected).length);
  for(const key in expected) {
    const [,name,variant,u]=key.split('|');
    const text=(name+variant+expected[key]+u).replace(/\s/g,'');
    assert(lines.some(x=>x.replace(/\s/g,'')===text),text);
  }
  record('Desktop totals & CSV',lines);
  const original=JSON.parse(await download(p,'.saveOriginal','original.json'));
  assert.deepEqual(original,JSON.parse(fs.readFileSync(inputs[3])));
  record('Original recipe download');
  await p.locator('#viewAmounts').click();await shot(p,'details');
  await p.locator('#viewAmounts').click();
  await p.locator('#groceries .line').first().click();
  const work=JSON.parse(await download(p,'#saveWork','work.json'));
  assert.equal(work.active,'tofu-soup');assert.equal(work.recipes.length,4);
  await p.locator('#focus .remove').click();
  assert.equal(await p.locator('#groceries .line').count(),Object.keys(expected).length-3);
  await p.locator('#undoArea button').click();
  assert.equal(await p.locator('#servings').inputValue(),'3');
  compare(await download(p,'#csv','undone.csv'),expected);
  record('Removal and undo');
  await p.reload();
  assert.deepEqual(JSON.parse(await download(p,'#saveWork','reopened.json')),work);
  record('Reload state');
  await mobile.locator('#workFile').setInputFiles('output/work.json');
  await mobile.waitForSelector('#servings');
  await shot(mobile,'active320');
  assert.equal(await mobile.locator('#dishTitle').innerText(),'香菇豆腐蛋花湯');
  assert.equal(await mobile.locator('#servings').inputValue(),'3');
  await mobile.locator('#swap').tap();await shot(mobile,'choices320');await mobile.locator('#swap').tap();
  await mobile.locator('[data-action="increase"]').tap();
  assert.equal(await mobile.locator('#servings').inputValue(),'4');
  const next=Object.assign({},expected);
  for(const it of original.ingredients) next[[it.itemId,it.name,it.variant,it.unit].join('|')]+=it.quantity/original.servings;
  compare(await download(mobile,'#csv','mobile.csv'),next);
  await mobile.setViewportSize({width:390,height:790});await shot(mobile,'active390');
  record('320 phone active, step and CSV');
  const changed=JSON.parse(await download(mobile,'#saveWork','phone.json'));
  assert.equal(changed.plan.find(p=>p.id===changed.active).servings,4);
  const third=await page(390,700);
  await shot(third,'cold390');
  await third.locator('#workFile').setInputFiles('output/phone.json');await third.waitForSelector('#servings');
  assert.deepEqual(JSON.parse(await download(third,'#saveWork','second-hop.json')),changed);
  record('Second transfer');
  await p.locator('#pick').click();await shot(p,'picker');
  await review(p,'picker',true);
  await p.keyboard.press('Escape');
  await review(p,'desktop',true);
  await review(mobile,'phone',true);
  await mobile.setViewportSize({width:320,height:568});await review(mobile,'short');
  for(const options of [2,{factor:2,includeRoot:false}]){
    const tag=typeof options==='number'?'double':'fixed';
    await mobile.evaluate(enlargeText,options);
    await shot(mobile,'zoom-'+tag);
    await review(mobile,'zoom-'+tag);
    await mobile.evaluate(restoreText);
  }
  await third.locator('#recipesFile').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{bad')});
  await third.waitForSelector('#notice.problem');
  assert.deepEqual(JSON.parse(await download(third,'#saveWork','after-error.json')),changed);
  record('Malformed JSON leaves state intact');
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await p.context().setOffline(true);
  await p.reload();await p.waitForSelector('#servings');
  await p.locator('[data-action="increase"]').click();
  await p.reload();
  assert.equal(await p.locator('#servings').inputValue(),'4');
  compare(await download(p,'#csv','offline.csv'),next);
  record('Offline reload/edit/reload/CSV');
  assert.deepEqual(errors,[]);record('Page errors',errors);
 } finally {await browser?.close();serve.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
