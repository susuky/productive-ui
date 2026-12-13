(async function edge() {
 const {chromium}=await import('playwright');
 const {default:AxeBuilder}=await import('@axe-core/playwright');
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {default:assert}=await import('node:assert/strict');
 const fs=await import('node:fs'),http=await import('node:http');
 const passed=[];
 function record(check,extra) {
   console.log(check,JSON.stringify(extra??'PASS').slice(0,420));
   passed.push({check,outcome:extra??'PASS'});
   fs.writeFileSync('output/edge-results.json',JSON.stringify(passed,null,2));
 }
 const serve=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost');
   if(!url.pathname.startsWith('/prep-play/')){res.writeHead(404);res.end();return}
   const file=url.pathname.slice('/prep-play/'.length)||'index.html';
   if(!/^[\w.-]+$/.test(file)||!fs.existsSync('site/'+file)){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',({'js':'application/javascript','html':'text/html','css':'text/css','svg':'image/svg+xml'})[file.split('.').at(-1)]+'; charset=utf-8');
   res.end(fs.readFileSync('site/'+file));
 });
 await new Promise(resolve=>serve.listen(0,'127.0.0.1',resolve));
 const root='http://127.0.0.1:'+serve.address().port+'/prep-play/';
 const custom={id:'handmade-not-sample',title:'花生醬與杏仁奶燕麥水果碗',servings:4,ingredients:[
   {itemId:'almond-1',name:'杏仁奶',variant:'自製，無糖',quantity:2.5,unit:'ml'},
   {itemId:'a,b"c',name:'杏仁奶',variant:'無糖,"濃"',quantity:12.77,unit:'ml'},
   {itemId:'nut',name:'蔓越莓杏仁醬',variant:'無加糖',quantity:5.7,unit:'g'},
   {itemId:'nut',name:'蔓越莓杏仁醬',variant:'無加糖',quantity:7.3,unit:'g'},
   {itemId:'nut',name:'蔓越莓杏仁醬',variant:'無加糖',quantity:0.5,unit:'個'},
   {itemId:'other',name:'蔓越莓杏仁醬',variant:'無加糖',quantity:46.2,unit:'g'}
 ]};
 fs.writeFileSync('output/custom.json',JSON.stringify(custom,null,2));
 const choose=async(p,selector,file)=>{
   const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.locator(selector).click()]);
   await fc.setFiles(file);
 };
 const read=async(p,selector,name)=>{
   const [d]=await Promise.all([p.waitForEvent('download'),p.locator(selector).click()]);
   await d.saveAs('output/'+name);
   return fs.readFileSync('output/'+name,'utf8')
 };
 const review=async(p,tag)=>{
   const {findings}=await p.evaluate(auditInterface);
   const axe=(await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
   record(tag,{findings,axe})
 };
 const path=fs.mkdtempSync('output/profile-');
 let ctx;
 try {
   const launch=()=>chromium.launchPersistentContext(path,{headless:true,viewport:{width:320,height:568}});
   ctx=await launch();
   let p=ctx.pages()[0];p.setDefaultTimeout(3200);await p.goto(root);
   const $=s=>p.locator(s);
   await review(p,'320 cold');
   await choose(p,'#menu [data-action=import]','input/samples/egg-rice.json');
   await p.waitForSelector('#notice:not([hidden])');
   await $('#shelf .recipe').focus();await p.keyboard.press('Enter');
   await $('#servings').fill('1');
   assert.match(await read(p,'#csv','one.csv'),/薄鹽,3.75,ml/);
   await choose(p,'#menu [data-action=import]','input/samples/tofu-soup.json');
   await p.waitForSelector('#picker[open]');
   await choose(p,'#picker [data-action=import]','output/custom.json');
   await p.waitForSelector('#choices [data-i="2"]');
   await $('#choices [data-i="1"][data-action=add]').click();
   await $('#choices [data-i="2"][data-action=add]').click();
   await $('#done').click();
   assert.equal(await $('#dishTitle').innerText(),custom.title);
   await $('#servings').fill('3');
   await p.keyboard.press('Enter');
   const data=await read(p,'#csv','special.csv');
   assert.match(data,/"a,b""c",杏仁奶,"無糖,""濃""",9.5775,ml/);
   assert.match(data,/nut,蔓越莓杏仁醬,無加糖,9.75,g/);
   assert.match(data,/nut,蔓越莓杏仁醬,無加糖,0.375,個/);
   assert.match(data,/other,蔓越莓杏仁醬,無加糖,34.65,g/);
   assert.deepEqual(JSON.parse(await read(p,'.saveOriginal','original-extra.json')),custom);
   record('Native pickers, successive files, keyboard activation, custom delimiters, duplicate lines, fractional counts');
   await p.screenshot({path:'output/long.png',fullPage:true});
   await review(p,'320 long recipe');
   for(const width of [320,360,376,390,430,600,601,780,781,810,901,1024,1240]){
     await p.setViewportSize({width,height:620});
     const r=await p.evaluate(()=>({doc:document.documentElement.scrollWidth,control:document.querySelector('#servings').getBoundingClientRect().width,top:document.querySelector('#csv').getBoundingClientRect().top}));
     if(width===601)record('601px placement',r);assert.equal(r.doc,width);assert(r.control>=24&&r.top<560,JSON.stringify({width,r}));
   }
   record('13 widths from 320 to 1240, no page overflow; stepper and CSV reachable');
   await p.setViewportSize({width:320,height:568});
   await $('#swap').click();
   await $('#others .recipe').first().click();
   assert.equal(await $('#dishTitle').innerText(),'蔥花蛋拌飯');
   assert.equal(await $('#servings').inputValue(),'1');
   await $('#focus [data-action=remove]').click();await p.keyboard.press('Control+z');
   assert.equal(await $('#dishTitle').innerText(),'蔥花蛋拌飯');
   assert.equal(await $('#servings').inputValue(),'1');
   await $('#servings').fill('0');await p.keyboard.press('Tab');
   assert.equal(await $('#servings').inputValue(),'1');
   record('Mobile switch, Ctrl-Z restore and invalid serving correction');
   await p.evaluate(()=>{window.savedSetter=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')}});
   await $('[data-action=increase]').click();
   assert(await $('#saveWarning').isVisible());
   assert.equal(JSON.parse(await read(p,'#saveWork','unsaved-work.json')).plan[0].servings,2);
   await p.evaluate(()=>{Storage.prototype.setItem=window.savedSetter});
   await $('#retry').click();
   assert(!await $('#saveWarning').isVisible());await p.reload();
   assert.equal(await $('#servings').inputValue(),'2');
   record('Storage write rejected, download preserved, retry and reload');
   await choose(p,'#openWork','output/work.json');
   await p.waitForSelector('#replace[open]');await p.keyboard.press('Escape');
   assert.equal(await $('#dishTitle').innerText(),'蔥花蛋拌飯');
   await choose(p,'#openWork','output/work.json');
   await $('#confirmOpen').click();
   assert.equal(await $('#dishTitle').innerText(),'香菇豆腐蛋花湯');
   record('Work-file cancel and replace');
   await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
   const tools=await ctx.newCDPSession(p);
   await tools.send('Network.clearBrowserCache');
   await ctx.close();ctx=null;
   await new Promise(resolve=>serve.close(resolve));
   ctx=await launch();
   await ctx.setOffline(true);
   p=ctx.pages()[0];p.setDefaultTimeout(3500);
   await p.goto(root+'index.html?offline=1');
   assert.equal(await $('#dishTitle').innerText(),'香菇豆腐蛋花湯');
   await $('#decrease').click();await p.reload();
   assert.equal(await $('#servings').inputValue(),'2');
   const offline=await read(p,'#csv','restart.csv');
   assert.match(offline,/白胡椒粉,,0.25,g/);
   record('Offline restart after browser + server close, empty HTTP cache, change, reload, native CSV');
 } finally {
   await ctx?.close();if(serve.listening)serve.close();
   fs.rmSync(path,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1})
