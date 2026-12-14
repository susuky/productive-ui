'use strict';
// From repo root: node .artifacts/joint-iteration/transfer-sixth/adjudication/G11/replay.cjs replay-name [UPSTREAM Y08 ...]
// First recordings stay in their own directories. Use a different name when repeating.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../../..');
const base=path.resolve(__dirname,'../../blind/graph-notes');
const upstream=path.join(root,'arena/transfer-sixth/inputs/graph-notes/product');
const {launch}=require(path.join(base,'judging/browser.cjs'));
const codec={};
require('node:vm').runInNewContext(fs.readFileSync(path.join(upstream,'lz-string.min.js'),'utf8'),codec);
const lz=codec.LZString;
assert.equal(typeof lz.decompressFromEncodedURIComponent,'function');
const text=f=>fs.readFileSync(f,'utf8');
const dot=text(path.join(base,'judging/graph-review.dot'));
const ids=['UPSTREAM','Y08','Y13','Y14','Y18','Y22','Y24','Y25','Y28','Y30','Y31','Y34','Y35'];
const [batch,...chosen]=process.argv.slice(2);
assert(/^[0-9A-Za-z_-]+$/.test(batch||''),'supply a new recording name');
const targets=chosen.length?chosen:ids;
assert(targets.every(id=>ids.includes(id)));
const dir=path.join(__dirname,batch);
fs.mkdirSync(dir,{recursive:true});
const origin='http://localhost', prefix='/g11/', entry=origin+prefix+'index.html';
const options={locale:'en-US',viewport:{width:1440,height:900},isMobile:false,hasTouch:false,deviceScaleFactor:1,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']};
const utc=()=>new Date().toISOString();
const write=(file,value)=>fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');
const staticTrace=(folder,source)=>{
  const files=['index.html','main.js','review.js','editor.js','graph-review.js','upstream/main.js','source/main.js','original/main.js'];
  for (const name of files) {
    const file=path.join(folder,name);
    if (!fs.existsSync(file)) continue;
    const lines=text(file).split('\n');
    const matches=name==='index.html'?/(id="share|[<>]Share|<script|href="[^#]|id="engine|original|legacy|classic)/i:/copyShareURL|allorigins|is\.gd|\.share\(|\bshare\(\)|share(?:url|el|\.|dialog)|["'#]share['"]|\.has\(.compressed.|\.get\(.compressed.|\.set\(.compressed.|\.append\(.compressed.|\.get\(.engine.|\.set\(.engine.|LZString\.|function (?:link|urlForReview|reviewURL|createReview|createGraphReview)\(|new URL\(location\.|\.addEventListener\(.*copyShare|\.html['"]|\.src ?=/i;
    const selected=new Set();
    for(let i=0;i<lines.length;i++) if(matches.test(lines[i])) {
      const n=name==='index.html'?0:3;
      for(let j=Math.max(0,i-n);j<=Math.min(lines.length-1,i+n);j++) selected.add(j);
    }
    source[name]=[...selected].sort((x,y)=>x-y).map(i=>[i+1,lines[i]]);
  }
};
async function trace(cdp,folder) {
  const {result}=await cdp.send('Profiler.takePreciseCoverage');
  const trace=[];
  for(const script of result) {
    if(!script.url.startsWith(origin+prefix)) continue;
    const name=script.url.slice((origin+prefix).length).split('?')[0];
    if(!['main.js','editor.js','review.js','graph-review.js','lz-string.min.js'].includes(name)) continue;
    const source=text(path.join(folder,name));
    const line=n=>source.slice(0,n).split('\n').length;
    for(const f of script.functions) {
      const r=f.ranges[0];
      if(!r.count) continue;
      trace.push({file:name,function:f.functionName||'(anonymous)',line:line(r.startOffset),endLine:line(r.endOffset),calls:r.count,excerpt:source.slice(r.startOffset,Math.min(r.startOffset+135,r.endOffset)),ranges:f.ranges.map(x=>[line(x.startOffset),line(x.endOffset),x.count])});
    }
  }
  return trace;
}
async function controls(page) {
  return page.evaluate(()=>{
    const controls=[...document.querySelectorAll('a[href],button,summary,input,select,[role=button],[role=menuitem]')].filter(b=>!b.closest('.ace_editor,.graph,svg'));
    return controls.map(b=>{
      const r=b.getBoundingClientRect(), style=getComputedStyle(b);
      return {tag:b.tagName,id:b.id,label:b.getAttribute('aria-label')||b.title||'',text:b.tagName==='SELECT'?b.value:b.innerText?.trim().slice(0,130)||b.value?.slice(0,130),href:b.getAttribute('href'),disabled:!!b.disabled,visible:r.width>0&&r.height>0&&style.visibility==='visible'&&style.opacity!=='0',rect:[r.x,r.y,r.width,r.height]};
    });
  });
}
async function graph(page) {
  return await page.evaluate(()=>{
    const labels=s=>[...document.querySelectorAll(s)].map(x=>x.textContent);
    return {engine:document.querySelector('#engine select')?.value,nodes:labels('svg g.node > title'),edges:labels('svg g.edge > title'),graph:labels('svg g.graph > title'),scripts:[...document.scripts].map(x=>x.getAttribute('src')),viewport:{innerWidth,innerHeight,scale:visualViewport.scale,devicePixelRatio}};
  });
}
async function readDot(page) {
  const pane=page.locator('#editor .ace_scroller');
  await pane.click({position:{x:40,y:15}});
  await page.evaluate(()=>navigator.clipboard.writeText(''));
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Control+c');
  const value=await page.evaluate(()=>navigator.clipboard.readText());
  await page.keyboard.press('ArrowLeft');
  return value;
}
async function reveal(page,actions) {
  await page.locator('#editor.ace_editor').waitFor({state:'attached'});
  const pane=page.locator('#editor .ace_scroller');
  if(!await pane.isVisible() || (await pane.boundingBox())?.width<50){
    const buttons=page.locator('button[data-view="split"]:visible,button[data-mode="split"]:visible');
    const control=await buttons.count()?buttons.first():page.getByRole('button',{name:'DOT',exact:true}).first();
    actions.push({time:utc(),action:'Reveal editor',control:await control.innerText()});
    await control.click();
    await pane.waitFor({state:'visible'});
    await page.waitForTimeout(400);
  }
}
async function open(browser,folder,record,url) {
  const context=await browser.newContext(options);
  record.storageBeforeNavigation=await context.storageState();
  record.navigation=url;
  record.startedAt=utc();
  record.network=[]; record.errors=[]; record.actions=[];
  const events=record.network;
  await context.route('**/*',async route=>{
    const req=route.request(), u=new URL(req.url()), event={time:utc(),url:req.url(),type:req.resourceType(),method:req.method()};
    events.push(event);
    if(u.origin!==origin) {
      event.action='abort-off-origin';
      return route.abort('blockedbyclient');
    }
    const name=decodeURIComponent(u.pathname).slice(prefix.length)||'index.html';
    const file=path.resolve(folder,name);
    if(!u.pathname.startsWith(prefix)||!file.startsWith(folder+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
      event.action='local-not-found';
      return route.fulfill({status:404,body:''});
    }
    event.action='local';
    return route.fulfill({path:file});
  });
  const page=await context.newPage();
  page.setDefaultTimeout(5500);
  page.on('pageerror',e=>record.errors.push({time:utc(),error:e.message}));
  page.on('requestfailed',req=>events.push({time:utc(),url:req.url(),action:'requestfailed',result:req.failure()}));
  const client=await context.newCDPSession(page);
  await client.send('Profiler.enable');
  await client.send('Profiler.startPreciseCoverage',{callCount:true,detailed:true});
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(650);
  record.initial=await graph(page);
  record.initialDOM=await controls(page);
  record.bootTrace=await trace(client,folder);
  return {context,page,client};
}
async function test(browser,id) {
  const folder=id==='UPSTREAM'?upstream:path.join(base,id);
  const dst=path.join(dir,id);
  fs.mkdirSync(dst);
  const out=path.join(dst,'evidence.json');
  const result={id,startedAt:utc(),browser:browser.version(),options,origin,entry,fixture:dot,sender:{},recipient:null,originalAttempt:batch==='first'};
  const save=()=>write(out,result);
  const sender=result.sender;
  try {
    const source={}; staticTrace(folder,source); write(path.join(dst,'source.json'),source);
    const {context,page,client}=await open(browser,folder,sender,entry);
    const log=action=>sender.actions.push({time:utc(),action});
    log('Load index.html, inspect visible controls');
    save();
    await reveal(page,sender.actions);
    log('Click Ace, Ctrl+A, paste graph-review.dot through Ctrl+V');
    await page.locator('#editor .ace_scroller').click({position:{x:40,y:15}});
    await page.keyboard.press('Control+a');
    await page.evaluate(v=>navigator.clipboard.writeText(v),dot);
    await page.keyboard.press('Control+v');
    await page.waitForTimeout(850);
    const engine=page.locator('#engine select');
    if(!await engine.isVisible()) {
      const view=page.locator('button[data-view="split"]:visible,button[data-mode="split"]:visible').first();
      log('Reveal engine via Split'); await view.click(); await page.waitForTimeout(450);
    }
    log('Select neato from visible #engine select');
    await engine.selectOption({label:'neato'});
    await page.waitForTimeout(950);
    sender.state=await graph(page);
    log('Read Ace via click, Ctrl+A, Ctrl+C and readText');
    sender.dot=await readDot(page);
    sender.exactFixture=sender.dot===dot;
    sender.preShareDOM=await controls(page);
    sender.preSharePageUrl=page.url();
    await page.screenshot({path:path.join(dst,'before.png')});
    save();
    if(!sender.exactFixture||sender.state.engine!=='neato') throw Error('Check initial setup before starting Share');
    if(!await page.locator('#share').isVisible()) {
      log('Open visible tools menu');
      await page.locator('#more').click(); await page.waitForTimeout(220);
      sender.menuDOM=await controls(page);
    }
    const button=page.locator('#share');
    sender.entryDOM=await button.evaluate(b=>({tag:b.tagName,text:b.innerText||b.value,aria:b.getAttribute('aria-label'),title:b.getAttribute('title'),disabled:b.disabled,bounds:b.getBoundingClientRect().toJSON()}));
    await client.send('Profiler.takePreciseCoverage');
    sender.networkAtClick=sender.network.length;
    log('Click #share by ordinary pointer action');
    await button.click();
    const field=page.locator('#shareurl');
    await field.waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('#shareurl').value.length>0);
    sender.firstFieldAt=utc();
    sender.field=await field.evaluate(b=>({tag:b.tagName,id:b.id,aria:b.getAttribute('aria-label'),type:b.type,readonly:b.readOnly,rect:b.getBoundingClientRect().toJSON(),value:b.value,dialog:b.closest('dialog')?.innerText}));
    sender.shareTrace=await trace(client,folder);
    sender.afterShareDOM=await controls(page);
    sender.externalDuringShare=sender.network.slice(sender.networkAtClick).filter(e=>e.action==='abort-off-origin');
    sender.externalRequestCount=sender.externalDuringShare.length;
    log('Inspect and copy the actual visible #shareurl field with Ctrl+A, Ctrl+C');
    const url=await field.inputValue();
    sender.actualURL=url;
    await page.screenshot({path:path.join(dst,'share.png')});
    save();
    await field.click();
    await page.keyboard.press('Control+a'); await page.keyboard.press('Control+c');
    sender.clipboardURL=await page.evaluate(()=>navigator.clipboard.readText());
    sender.clipboardMatches=sender.clipboardURL===url;
    const parsed=new URL(url);
    const decoded=lz.decompressFromEncodedURIComponent(parsed.searchParams.get('compressed'));
    sender.decoded={engine:parsed.searchParams.get('engine'),dot:decoded,exactDOT:decoded===sender.dot,exactEngine:parsed.searchParams.get('engine')===sender.state.engine,queryKeys:[...parsed.searchParams.keys()]};
    save();
    await page.evaluate(()=>navigator.clipboard.writeText(''));
    await context.close();
    if(parsed.origin!==origin) throw Error('External actual link blocked');
    const recipient=result.recipient={};
    const next=await open(browser,folder,recipient,url);
    recipient.actions.push({time:utc(),action:'New blank context, navigate to actual visible field value unchanged'});
    await reveal(next.page,recipient.actions);
    recipient.actions.push({time:utc(),action:'Read Ace via click, Ctrl+A, Ctrl+C and readText'});
    recipient.dot=await readDot(next.page);
    recipient.state=await graph(next.page);
    recipient.exactDOT=recipient.dot===sender.dot;
    recipient.exactEngine=recipient.state.engine===sender.state.engine;
    await next.page.screenshot({path:path.join(dst,'received.png')});
    await next.context.close();
  } catch (e) {result.testError=String(e.stack||e);}
  finally{
    for(const context of browser.contexts()) await context.close();
    result.finishedAt=utc();
    save();
    const r=result.recipient;
    console.log(JSON.stringify({id,sent:sender.exactFixture,engine:sender.state?.engine,nodes:sender.state?.nodes?.length,external:sender.externalRequestCount,link:[sender.decoded?.exactDOT,sender.decoded?.exactEngine],copied:sender.clipboardMatches,received:[r?.exactDOT,r?.exactEngine,r?.state?.nodes?.length],error:result.testError?.slice(0,480)}));
  }
}
(async()=>{
  const browser=await launch();
  try{for(const id of targets) await test(browser,id);}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

