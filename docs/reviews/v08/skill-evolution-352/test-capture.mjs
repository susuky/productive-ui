import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {pathToFileURL} from 'node:url';
import {captureDesign as beforeCapture} from '../skill-evolution-342/after/scripts/capture-design.mjs';
import {captureDesign as afterCapture} from './after/scripts/capture-design.mjs';
const root=path.dirname(new URL(import.meta.url).pathname), repo=path.resolve(root,'../../../..');
const run=process.argv[2] || 'first';
const ev=path.join(repo,'evidence/v08/skill-evolution-352',run);
const priv=path.join(repo,'.artifacts/skill-evolution-352',run);
const input=JSON.parse(await fs.readFile(path.join(root,'fixtures/inputs.json'),'utf8'));
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
await fs.mkdir(ev,{recursive:true}); await fs.mkdir(priv,{recursive:true});
const types={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
  try {
    const file=path.resolve(root,'fixtures','.'+decodeURIComponent(req.url.split('?')[0]));
    if(!file.startsWith(path.join(root,'fixtures')+path.sep)) {res.writeHead(404).end();return;}
    const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(bytes);
  } catch {res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(26820,'127.0.0.1',resolve));
const observations = ({textarea,dialog}) => {
  const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};};
  const note=document.querySelector(textarea), d=document.querySelector(dialog);
  const formValues=[...document.querySelectorAll('input,textarea,select')].map((e,i)=>({
    id:e.id||e.name||String(i),tag:e.tagName,value:e.value,checked:e.checked??null,
    selected:e.options?[...e.options].map(x=>x.selected):null}));
  return {viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale},
    windowScroll:{x:scrollX,y:scrollY},formValues,
    note:{value:note.value,rect:rect(note),scrollTop:note.scrollTop,scrollLeft:note.scrollLeft,
          scrollHeight:note.scrollHeight,scrollWidth:note.scrollWidth,clientHeight:note.clientHeight,clientWidth:note.clientWidth,
          selectionStart:note.selectionStart,selectionEnd:note.selectionEnd,selectionDirection:note.selectionDirection},
    dialog:{open:d.open,modal:d.matches(':modal'),rect:rect(d),backdrop:getComputedStyle(d,'::backdrop').backgroundColor},
    focus:document.activeElement.id,
    containers:[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight&&e.clientHeight>0)
      .map(e=>({tag:e.tagName,id:e.id,x:e.scrollLeft,y:e.scrollTop,width:e.clientWidth,height:e.clientHeight,scrollHeight:e.scrollHeight})),
    bodyText:document.body.innerText,online:navigator.onLine};
};
const diffs=(a,b,p='')=>{
  if(a&&typeof a==='object') return Object.keys(a).flatMap(k=>k==='online'?[]:diffs(a[k],b?.[k],p?p+'.'+k:k));
  return a===b?[]:[{field:p,source:a,output:b??null}];
};
const write=async(file,value)=>fs.writeFile(path.join(ev,file),JSON.stringify(value,null,2)+'\n');
const cases=[
  {name:'minimal345-320',key:'minimal345',url:'minimal345.html',textarea:'#note',dialog:'#editor',open:'#open',width:320,height:844,mobile:true},
  {name:'minimal345-1440',key:'minimal345',url:'minimal345.html',textarea:'#note',dialog:'#editor',open:'#open',width:1440,height:900},
  {name:'atlas343-1440',key:'atlas343',url:'atlas343/material-preview.html',textarea:'#edit-meta',dialog:'#edit-dialog',open:'#edit-record',width:1440,height:900},
  {name:'atlas343-320',key:'atlas343',url:'atlas343/material-preview.html',textarea:'#edit-meta',dialog:'#edit-dialog',open:'#edit-record',width:320,height:844,mobile:true}
];
cases.push({...cases[2],name:'atlas343-normal-1440',normal:true},{...cases[3],name:'atlas343-normal-320',normal:true},{...cases[0],name:'minimal345-range-320',range:true});
const all=[];
try {
  for(const item of cases) {
    for(const [version,capture] of [['before',beforeCapture],['after',afterCapture]].filter(([version])=>!process.argv[3]||version===process.argv[3])) {
      const name=item.name+'-'+version; const target=path.join(ev,name);
      await fs.mkdir(target,{recursive:true});
      const opts={executablePath:chrome,headless:true,viewport:{width:item.width,height:item.height},deviceScaleFactor:1,
                  isMobile:!!item.mobile,hasTouch:true,args:['--no-sandbox']};
      let source,recipient;
      try {
        source=await chromium.launchPersistentContext(await fs.mkdtemp(path.join(priv,name+'-source-')),opts);
        const page=source.pages()[0];await page.goto('http://127.0.0.1:26820/'+item.url);
        if(item.key==='atlas343') await page.locator('[data-record="1"]').click();
        if(!item.normal) {
          await page.locator(item.open).click();await page.locator(item.textarea).fill(input[item.key]);
          if(item.key==='minimal345') await page.locator(item.textarea).press('Control+End');
          if(item.range){await page.locator(item.textarea).press('Control+Home');await page.locator(item.textarea).press('ArrowDown');await page.locator(item.textarea).press('Shift+End');}
        }
        const original=await page.evaluate(observations,item);
        await fs.writeFile(path.join(target,'source.json'),JSON.stringify(original,null,2)+'\n');
        await page.screenshot({path:path.join(target,'source-viewport.png')});
        const captureReport=await capture(page,{out:path.join(target,'capture'),title:name,notes:'Same complete reviewer input; original active state.'});
        const sourceAfter=await page.evaluate(observations,item);
        await fs.writeFile(path.join(target,'source-after.json'),JSON.stringify(sourceAfter,null,2)+'\n');
        recipient=await chromium.launchPersistentContext(await fs.mkdtemp(path.join(priv,name+'-recipient-')),{...opts,offline:true});
        const q=recipient.pages()[0];const network=[];q.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
        await q.goto(pathToFileURL(path.join(target,'capture/screen.html')).href);
        if(version==='after') await q.waitForFunction(()=>window.__puiCaptureReplay?.status==='replayed'||window.__puiCaptureReplay?.status==='partial');
        const output=await q.evaluate(observations,item);
        const exportedCode=await q.evaluate(()=>({scripts:[...document.scripts].map(x=>({type:x.type,presentation:x.hasAttribute('data-pui-presentation-replay'),src:x.getAttribute('src')})),eventAttributes:[...document.querySelectorAll('*')].flatMap(e=>[...e.attributes].filter(a=>/^on/i.test(a.name)).map(a=>a.name))}));
        await q.screenshot({path:path.join(target,'offline-viewport.png')});
        await q.screenshot({path:path.join(target,'offline.png'),fullPage:true});
        await fs.writeFile(path.join(target,'output.json'),JSON.stringify(output,null,2)+'\n');
        const differences=diffs(original,output);
        const result={name,viewport:original.viewport,captureStatus:captureReport.status,
          verification:captureReport.verification||null,fullValuesExact:JSON.stringify(original.formValues)===JSON.stringify(output.formValues),
          allOperatedFieldsExact:differences.length===0,differences,sourceUnchanged:diffs(original,sourceAfter).length===0,sourceDifferences:diffs(original,sourceAfter),
          offlineBeforeFirstNavigation:!output.online,networkRequests:network,exportedCode,
          sourceNote:{scrollTop:original.note.scrollTop,selectionStart:original.note.selectionStart},
          outputNote:{scrollTop:output.note.scrollTop,selectionStart:output.note.selectionStart}};
        await fs.writeFile(path.join(target,'comparison.json'),JSON.stringify(result,null,2)+'\n');
        all.push(result);console.log(JSON.stringify(result));
      }finally{if(recipient)await recipient.close();if(source)await source.close();}
    }
  }
  await write('capture-summary.json',all);
} finally {
  await new Promise(resolve=>server.close(resolve));
  await write('cleanup.json',{serverClosed:!server.listening,pid:process.pid,port:26820,contextsClosed:true});
}
if(all.filter(x=>x.name.endsWith('-after')).some(x=>!x.allOperatedFieldsExact||x.captureStatus!=='complete'||!x.sourceUnchanged))process.exitCode=1;
