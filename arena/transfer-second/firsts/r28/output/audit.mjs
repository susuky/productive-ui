import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync} from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import assert from 'node:assert/strict';
const folder=process.argv[2],dest='output/'+folder+'/';
const server=createServer((req,res)=>{
  const file=req.url.split('/').at(-1)||'index.html';
  if(!['index.html','app.js','style.css','meet.js'].includes(file)){
    res.writeHead(404);res.end();return;
  }
  res.writeHead(200,{'content-type':({'html':'text/html','js':'text/javascript','css':'text/css'})[file.split('.').pop()]+';charset=utf-8'});
  res.end(readFileSync('site/'+file));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/sub/meet/';
let browser,problems=[];
async function fresh(width=1360,height=830){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<500});
  const p=await context.newPage();p.setDefaultTimeout(2400);
  p.on('pageerror',e=>{problems.push(e.message);console.error(e.message)});
  await p.goto(url);return p;
}
try {
browser=await chromium.launch({headless:true,args:['--disable-gpu']});

let reports=[];
const p=await fresh();
async function check(name,axe=true){
  const r=await p.evaluate(auditInterface);
  const ax=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]):[];
  const overflow=await p.evaluate(()=>Array.from(document.querySelectorAll('body *:not(svg)')).filter(el=>!el.classList.contains("reader")&&el.clientWidth>0&&el.scrollWidth-el.clientWidth>2).map(n=>[n.className,n.id,n.scrollWidth-n.clientWidth]).slice(0,8));
  console.log(name,JSON.stringify([r.findings.slice(0,2),ax.map(v=>v[0]),overflow.slice(0,4)]));
  reports.push({name,r,ax,overflow});
}
for(const [width,height] of [[1360,830],[390,780],[320,568]]){
  await p.setViewportSize({width,height});
  await p.screenshot({path:dest+width+'.png'});
  await check('board'+width);
  await p.click('#E50-S007');
  await p.screenshot({path:dest+width+'-edit.png'});
  await check('edit'+width);
  await p.click('#move');
  await check('move'+width,width===320);
  await p.keyboard.press('Escape');
  for(const includeRoot of [true,false]){
    await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot:false});
    await check('2x-'+width+'-'+includeRoot,false);
    if(width===320)await p.screenshot({path:dest+'big'+includeRoot+'.png'});
    await p.evaluate(restoreText);
  }
}
await p.reload();
await p.click('#event-E100');
await p.screenshot({path:dest+'vacant.png'});
await check('empty lanes');
await p.click('#E100-S014');
await p.click('#scratch');
await check('scratch');
await p.click('#transfer');await check('transfer');
await p.keyboard.press('Escape');
await p.click('#reseed');await check('reseed');
writeFileSync(dest+'audit.json',JSON.stringify(reports,null,2));

assert.deepEqual(problems,[]);
}finally{await browser?.close();server.closeAllConnections();server.close()}

