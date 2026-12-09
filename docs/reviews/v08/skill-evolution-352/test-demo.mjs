import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const root=path.dirname(new URL(import.meta.url).pathname),repo=path.resolve(root,'../../../..');
const run=process.argv[2]||'demo-first';
const ev=path.join(repo,'evidence/v08/skill-evolution-352',run);
const priv=path.join(repo,'.artifacts/skill-evolution-352',run);
const input=JSON.parse(await fs.readFile(path.join(root,'demo/input.json'),'utf8'));
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
await fs.mkdir(ev,{recursive:true});await fs.mkdir(priv,{recursive:true});
const json=async(name,value)=>fs.writeFile(path.join(ev,name+'.json'),JSON.stringify(value,null,2)+'\n');
const types={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json'};
const workbench=version=>(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Motion continuity study</title><style>
body{margin:32px;font:18px/1.5 system-ui;--motion-arrival:1000ms;--motion-feedback:1000ms}button{font:inherit;padding:10px}#track{width:400px;height:80px;background:#edf1f4;margin:20px 0}#dot{width:50px;height:50px;background:#a32b67;margin-left:0}#notice{color:#102330}
</style><button id="arrival">Show saved state</button><button id="move">Move selected record</button><div id="track"><div id="dot"></div></div><p id="notice">06:10 · Low water · 0.8 m · Mara Chen</p><pre id="content"></pre><script type="module">
import {animateArrival,animateReposition} from '/MOTION_VERSION-motion.mjs';
document.getElementById('content').textContent=JSON.stringify(await fetch('/demo/input.json').then(r=>r.json()),null,2);
window.study={};
const dot=document.getElementById('dot'),notice=document.getElementById('notice');let side=false;
document.getElementById('move').onclick=()=>{const before=dot.getBoundingClientRect();side=!side;dot.style.marginLeft=side?'260px':'0px';const animation=animateReposition(dot,before);if(animation){animation.pause();animation.currentTime=0;}window.study.move=animation;};
document.getElementById('arrival').onclick=()=>{const animation=animateArrival(notice);if(animation){animation.pause();animation.currentTime=0;}window.study.arrival=animation;};
</script></html>`).replace('MOTION_VERSION',version);
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    if(url.pathname==='/workbench'){res.writeHead(200,{'Content-Type':'text/html'}).end(workbench(url.searchParams.get('version')));return;}
    const special={'/before-motion.mjs':path.join(root,'../skill-evolution-342/after/assets/production.mjs'),'/after-motion.mjs':path.join(root,'after/assets/production.mjs')};
    let file=special[url.pathname]||path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!special[url.pathname]&&!file.startsWith(root+path.sep)){res.writeHead(404).end();return;}
    if((await fs.stat(file)).isDirectory())file=path.join(file,'index.html');
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(await fs.readFile(file));
  }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(26821,'127.0.0.1',resolve));
const reports=[],motion=[];
const bounds=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};};
const options={executablePath:chrome,headless:true,deviceScaleFactor:1,args:['--no-sandbox'],acceptDownloads:true};
let contexts=0;
try{
  for(const version of ['before','after']){
    const context=await chromium.launchPersistentContext(await fs.mkdtemp(path.join(priv,'motion-'+version+'-')),{...options,viewport:{width:900,height:700}});
    try{
      const page=context.pages()[0];await page.goto('http://127.0.0.1:26821/workbench?version='+version);
      await page.waitForFunction(()=>document.querySelector('#content').textContent);
      const fullInput=await page.locator('#content').textContent();
      await page.locator('#arrival').click();
      await page.evaluate(()=>window.study.arrival.currentTime=400);
      const arrivalBefore=await page.locator('#notice').evaluate(e=>({opacity:getComputedStyle(e).opacity,transform:getComputedStyle(e).transform}));
      await page.locator('#arrival').click();
      const arrivalAfter=await page.locator('#notice').evaluate(e=>({opacity:getComputedStyle(e).opacity,transform:getComputedStyle(e).transform}));
      await page.evaluate(()=>window.study.arrival.finish());
      await page.locator('#move').click();
      await page.evaluate(()=>window.study.move.currentTime=400);
      const positionBefore=await page.locator('#dot').evaluate(bounds);
      await page.locator('#move').click();
      const positionAfter=await page.locator('#dot').evaluate(bounds);
      await page.screenshot({path:path.join(ev,'motion-'+version+'.png')});
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForFunction(()=>document.getAnimations().length===0);
      const reduced=await page.locator('#dot').evaluate(e=>({x:e.getBoundingClientRect().x,transform:getComputedStyle(e).transform,content:document.getElementById('content').textContent}));
      const row={version,fullInputExact:fullInput===JSON.stringify(input,null,2),arrivalBefore,arrivalAfter,
        arrivalContinuous:arrivalBefore.opacity===arrivalAfter.opacity&&arrivalBefore.transform===arrivalAfter.transform,
        positionBefore,positionAfter,retargetJump:positionAfter.x-positionBefore.x,
        retargetContinuous:Math.abs(positionAfter.x-positionBefore.x)<.05,reduced,contentExactAfterReduced:reduced.content===fullInput};
      motion.push(row);await json('motion-'+version,row);
    }finally{await context.close();contexts++;}
  }
  for(const config of [
    {name:'chart-1440',layout:'chart',width:1440,height:900},
    {name:'ledger-1440',layout:'ledger',width:1440,height:900},
    {name:'chart-320',layout:'chart',width:320,height:844},
    {name:'ledger-320',layout:'ledger',width:320,height:844},
    {name:'reduced-320',layout:'chart',width:320,height:844,reduced:true}
  ]){
    const context=await chromium.launchPersistentContext(await fs.mkdtemp(path.join(priv,config.name+'-')),{...options,viewport:{width:config.width,height:config.height},hasTouch:config.width===320,reducedMotion:config.reduced?'reduce':'no-preference'});
    try{
      const page=context.pages()[0],errors=[],requests=[];
      page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>requests.push({url:r.url(),error:r.failure()?.errorText}));
      await page.goto('http://127.0.0.1:26821/demo/?layout='+config.layout);
      await page.waitForFunction(()=>document.querySelector('#load')&&!document.querySelector('#empty').hidden);
      await page.screenshot({path:path.join(ev,config.name+'-empty.png'),fullPage:true});
      await page.locator('#load').click();await page.waitForFunction(()=>document.querySelectorAll('.observation').length===3);
      await page.waitForTimeout(300);
      const notes=[];
      for(const record of input.records){await page.locator('[data-id="'+record.id+'"]').click();notes.push(await page.locator('#note').textContent());}
      await page.locator('[data-id="'+input.records[0].id+'"]').click();await page.waitForTimeout(280);
      await page.screenshot({path:path.join(ev,config.name+'-loaded.png'),fullPage:true});
      const layout=await page.evaluate(()=>({viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,
        readingButtons:[...document.querySelectorAll('.observation')].map(e=>({text:e.innerText,rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}})),
        headings:[...document.querySelectorAll('h1,h2')].map(e=>e.innerText),chartText:document.querySelector('#chart').textContent}));
      let retarget=null,reduced=null;
      if(config.name==='chart-1440'){
        await page.locator('#readings').evaluate(container=>container.addEventListener('click',()=>{window.markerBefore=getComputedStyle(document.querySelector('#marker')).transform;},{capture:true}));
        await page.locator('[data-id="'+input.records[2].id+'"]').click();
        await page.locator('#marker').evaluate(e=>{const a=e.getAnimations()[0];a.pause();a.currentTime=100;});
        await page.locator('[data-id="'+input.records[1].id+'"]').click();
        retarget=await page.locator('#marker').evaluate(e=>{const a=e.getAnimations()[0];a.pause();a.currentTime=0;return{before:window.markerBefore,start:getComputedStyle(e).transform,selected:document.querySelector('.observation[aria-pressed=true]').dataset.id,note:document.querySelector('#note').textContent};});
        await page.locator('#marker').evaluate(e=>{const a=e.getAnimations()[0];a.updatePlaybackRate(.1);a.play();});
        await page.waitForTimeout(160);
        await page.screenshot({path:path.join(ev,'chart-1440-slow-retarget.png'),fullPage:true});
        await page.locator('#marker').evaluate(e=>e.getAnimations()[0]?.finish());
        await page.locator('[data-id="'+input.records[2].id+'"]').click();
        await page.emulateMedia({reducedMotion:'reduce'});
        await page.waitForFunction(()=>document.getAnimations().length===0);
        reduced=await page.locator('#marker').evaluate(e=>({computed:getComputedStyle(e).transform,target:e.style.transform,selected:document.querySelector('.observation[aria-pressed=true]').dataset.id,note:document.querySelector('#note').textContent,animations:document.getAnimations().length,computedMatrix:Array.from(new DOMMatrix(getComputedStyle(e).transform).toFloat64Array()),targetMatrix:Array.from(new DOMMatrix(e.style.transform).toFloat64Array()),endpointExact:JSON.stringify(getComputedStyle(e).transform.slice(7,-1).split(',').map(Number))===JSON.stringify([1,0,0,1,...e.style.transform.slice(10,-1).split(',').map(value=>parseFloat(value))])}));
        await page.emulateMedia({reducedMotion:'no-preference'});
      }
      await page.locator('[data-id="'+input.records[0].id+'"]').click();
      await page.locator('#edit').click();
      const initialEditor=await page.locator('#edit-note').inputValue();
      const fullNote=input.records[0].note+'\nSaved after a second walk along the quay. 記錄完整保留；不以摘要取代觀測。\n';
      await page.locator('#edit-note').fill(fullNote);await page.locator('#edit-note').press('Control+End');
      const active=await page.evaluate(()=>({modal:document.querySelector('#editor').matches(':modal'),backdrop:getComputedStyle(document.querySelector('#editor'),'::backdrop').backgroundColor,value:document.querySelector('#edit-note').value,selectionStart:document.querySelector('#edit-note').selectionStart,scrollTop:document.querySelector('#edit-note').scrollTop}));
      await page.screenshot({path:path.join(ev,config.name+'-active.png'),fullPage:true});
      await page.getByRole('button',{name:'Save note',exact:true}).click();
      const savedNote=await page.locator('#note').textContent();
      const focusAfterSave=await page.evaluate(()=>document.activeElement.id);
      await page.reload();await page.waitForFunction(()=>!document.querySelector('#record-detail').hidden);
      const reloaded=await page.locator('#note').textContent();
      await page.locator('#edit').click();const reopened=await page.locator('#edit-note').inputValue();
      await page.keyboard.press('Escape');
      const escape=await page.evaluate(()=>({closed:!document.querySelector('#editor').open,focus:document.activeElement.id}));
      const downloadPromise=page.waitForEvent('download');await page.locator('#export').click();
      const download=await downloadPromise;const exportPath=path.join(ev,config.name+'-export.json');await download.saveAs(exportPath);
      const actualExport=JSON.parse(await fs.readFile(exportPath,'utf8'));
      const expected=structuredClone(input);expected.records[0].note=fullNote;expected.selected=input.records[0].id;
      await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
      const accessibility=await page.evaluate(async()=>{const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return result.violations.map(x=>({id:x.id,impact:x.impact,description:x.description,nodes:x.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))}));});
      const row={config,allOriginalNotesExact:JSON.stringify(notes)===JSON.stringify(input.records.map(r=>r.note)),initialEditorExact:initialEditor===input.records[0].note,
        savedExact:savedNote===fullNote,reloadedExact:reloaded===fullNote,reopenedExact:reopened===fullNote,exportExact:JSON.stringify(actualExport)===JSON.stringify(expected),
        focusAfterSave,escape,active,layout,retarget,reduced,retargetContinuous:retarget?retarget.before===retarget.start&&retarget.selected===input.records[1].id&&retarget.note===input.records[1].note:null,reducedFinal:reduced?reduced.endpointExact&&reduced.selected===input.records[2].id&&reduced.note===input.records[2].note&&reduced.animations===0:null,accessibility,errors,failedRequests:requests,
        reducedStartsWithoutAnimation:config.reduced?await page.evaluate(()=>document.getAnimations().length===0):null};
      reports.push(row);await json(config.name,row);console.log(JSON.stringify({name:config.name,exportExact:row.exportExact,overflow:layout.scrollWidth>config.width,accessibility:accessibility.length,errors}));
    }finally{await context.close();contexts++;}
  }
  await json('summary',{motion,reports});
}finally{
  await new Promise(resolve=>server.close(resolve));
  await json('cleanup',{pid:process.pid,port:26821,serverClosed:!server.listening,contextsClosed:contexts});
}
const failures=reports.some(x=>!x.allOriginalNotesExact||!x.initialEditorExact||!x.savedExact||!x.reloadedExact||!x.reopenedExact||!x.exportExact||x.focusAfterSave!=='edit'||!x.escape.closed||x.escape.focus!=='edit'||x.layout.scrollWidth>x.config.width||x.accessibility.length||x.errors.length||x.failedRequests.length||(x.retarget&&!x.retargetContinuous)||(x.reduced&&!x.reducedFinal)||(x.config.reduced&&!x.reducedStartsWithoutAnimation));
const changed=motion.find(x=>x.version==='after');
if(failures||!changed?.arrivalContinuous||!changed?.retargetContinuous||!changed?.contentExactAfterReduced)process.exitCode=1;
