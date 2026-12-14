const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
const root=process.cwd(),base=path.join(root,'.artifacts/joint-iteration/transfer-ninth/publication/ui-root'),docs=path.join(root,'docs');
fs.mkdirSync(base,{recursive:true});let browser;
const server=http.createServer((req,res)=>{let u=new URL(req.url,'http://127.0.0.1'),file=path.join(docs,decodeURIComponent(u.pathname).replace(/^\/productive-ui\//,''));if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file=path.join(file,'index.html');if(!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,home=origin+'/productive-ui/arena/';
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
 const results=[],assert=require('node:assert/strict');
 for(const [w,h] of [[390,640],[320,480]]){
  const c=await browser.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));const row={width:w,height:h,commands:[],briefs:[],blind:[],errors};results.push(row);
  const activate=async id=>{const l=p.locator(id);if(w<600)await l.tap();else{await l.focus();await p.keyboard.press('Enter')}};
  try{
   for(const task of ['ninth-warp','ninth-translate','ninth-svg']){
    await p.goto(home+'?view=conditions&task='+task+'&arm=productive-ui&condition=candidate');
    for(const [arm,condition] of [['no-skill','no-skill'],['productive-ui','release'],['productive-ui-candidate','candidate'],['oil-ui','oil-ui']]){
     await p.locator('#prepare-arm').selectOption(arm);const command=await p.locator('#prepare-command').innerText();assert(command.includes('--task '+task));assert(command.includes('--condition '+condition));await activate('#copy-prepare');await p.waitForFunction(()=>document.querySelector('#copy-status').textContent==='Command copied.');assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),command);row.commands.push({task,arm,condition,command,copied:true});
    }
    const href=await p.locator('#prepare-prompt').getAttribute('href');await p.locator('#prepare-prompt').click();assert(p.url().includes(href));assert((await p.locator('main,body').first().innerText()).length>100);row.briefs.push({task,href,status:'rendered'});await p.goBack();await p.waitForTimeout(130);row.briefs.at(-1).backFocus=await p.evaluate(()=>document.activeElement?.getAttribute('href'));assert.equal(row.briefs.at(-1).backFocus,href);
    await p.goto(home+'?view=blind&task='+task);
    for(const state of ['entry','active']){
     await p.locator('#blind-state').selectOption(state);
     for(const v of ['desktop','mobile','short']){
      await p.locator('#blind-viewport').selectOption(v);await p.waitForFunction(()=>{const a=[...document.querySelectorAll('#pair img')];return a.length===2&&a.every(i=>i.complete&&i.naturalWidth>0)});const ims=await p.locator('#pair img').evaluateAll(a=>a.map(i=>({url:i.getAttribute('src'),width:i.naturalWidth,height:i.naturalHeight,alt:i.alt})));assert(ims.every(x=>x.alt.includes('Candidate ')));row.blind.push({task,state,viewport:v,images:ims});
     }
    }
    const saved=p.url();await p.reload();assert.equal(p.url(),saved);assert.equal(await p.locator('#blind-state').inputValue(),'active');assert.equal(await p.locator('#blind-viewport').inputValue(),'short');await p.waitForFunction(()=>[...document.querySelectorAll('#pair img')].every(i=>i.complete&&i.naturalWidth>0));assert(await p.locator('#reveal').isDisabled());await activate('[data-vote="task"][data-choice="tie"]');await activate('[data-vote="craft"][data-choice="tie"]');await activate('#reveal');assert((await p.locator('#blind-status').innerText()).includes('Vote saved'));await p.screenshot({path:path.join(base,w+'-'+task+'-revealed.png')});
   }
   const promise=p.waitForEvent('download');await activate('#export-votes');const download=await promise,file=path.join(base,w+'-votes.json');await download.saveAs(file);const votes=JSON.parse(fs.readFileSync(file));assert.equal(votes.length,3);assert(votes.every(v=>v.viewport==='short'&&v.state==='active'&&v.task.startsWith('ninth-')));row.votes={count:votes.length,path:file};
   await p.goto(home+'?run=ninth-j01');await p.waitForTimeout(150);assert((await p.locator('#run-content').innerText()).includes('ninth-j01'));row.runLinks=await p.locator('#run-content a[href]').evaluateAll(a=>a.map(x=>({text:x.textContent,href:x.getAttribute('href')})));assert(row.runLinks.some(x=>x.href.includes('ninth-j01')));
   await p.goto(home+'transfer-ninth-study.html');row.studyTitle=await p.title();row.studyText=(await p.locator('body').innerText()).slice(0,10000);assert(row.studyText.includes("Keep the formal release.") && row.studyText.includes("failed the frozen adoption rule"));await p.screenshot({path:path.join(base,w+'-study.png')});
   row.actualViewport=await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.scale,document.documentElement.scrollWidth]);assert.equal(row.actualViewport[0],w);assert(row.actualViewport[3]<=w+1);assert.equal(errors.length,0);row.pass=true;
  }catch(e){row.pass=false;row.error=String(e);await p.screenshot({path:path.join(base,w+'-failure.png')});throw e}
  finally{await c.close();fs.writeFileSync(path.join(base,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({width:w,pass:row.pass,commands:row.commands.length,blind:row.blind.length,error:row.error}));}
 }
 const r=fs.readdirSync(path.join(docs,'arena/runs')).filter(n=>/^ninth-j\d+\.json$/.test(n)).map(n=>JSON.parse(fs.readFileSync(path.join(docs,'arena/runs',n))));assert.equal(r.length,36);const c=await browser.newContext();const entries=[];
 for(const row of r){const url=origin+'/productive-ui/'+row.candidate.replace(/^docs\//,'')+'/index.html';const res=await c.request.get(url);assert.equal(res.status(),200);entries.push({id:row.id,url,status:res.status()});}
 fs.writeFileSync(path.join(base,'entry-responses.json'),JSON.stringify(entries,null,2));await c.close();console.log('36 original entry responses passed');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r))});