import {chromium} from 'playwright';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {createServer} from 'node:http';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const server=createServer((req,res)=>{
 const file=req.url.split('?')[0].split('/').at(-1)||'index.html';
 if(!['index.html','art.js','style.css','planner.js','worker.js'].includes(file))return res.writeHead(404).end();
 res.setHeader('Content-Type',file.endsWith('.html')?'text/html':file.endsWith('.js')?'application/javascript':'text/css');
 res.end(fs.readFileSync('site/'+file))
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/x/meal/';
let browser,p;
const errors=[];
const out=process.argv[2]||'first';
const log=(...a)=>console.log(...a);
const shot=async name=>p.screenshot({path:'output/'+out+'-'+name+'.png',animations:'disabled'});
const click=sel=>p.locator(sel).click();
const sample=id=>'input/samples/'+id+'.json';
const setup=async(width,height,isMobile=false)=>{
 const ctx=await browser.newContext({viewport:{width,height},isMobile,hasTouch:isMobile});
 p=await ctx.newPage();
 p.on('pageerror',e=>{errors.push(String(e));log('pageerror',String(e))});
 p.setDefaultTimeout(3000);
 await p.goto(url);
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 return ctx;
};
const down=async(sel,file)=>{
 const [d]=await Promise.all([p.waitForEvent('download'),click(sel)]);
 const target='output/'+out+'-'+file;
 await d.saveAs(target);return fs.readFileSync(target,'utf8')
};
async function audit(tag,resize=false){
 const a=await p.evaluate(auditInterface);
 const axe=await new AxeBuilder({page:p}).analyze();
 const extra=[];
 if(resize)for(const factor of [2,{factor:2,includeRoot:false}]){
   await p.evaluate(enlargeText,factor);
   const r=await p.evaluate(auditInterface);
   extra.push(r);
   if(tag==='phone')await shot('zoom'+extra.length);
   await p.evaluate(restoreText);
 }
 fs.writeFileSync('output/'+out+'-'+tag+'.json',JSON.stringify({a,violations:axe.violations,extra},null,2));
 log(tag,a.findings.length,a.findings.slice(0,2),axe.violations.map(v=>v.id),extra.map(x=>x.findings.map(f=>f.rule)));
}

const profile=fs.mkdtempSync('output/browser-');
const launch=offline=>chromium.launchPersistentContext(profile,{offline,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
let ctx;
try{
 ctx=await launch(false); p=ctx.pages()[0];
 await p.goto(url+'index.html?cold=1');
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 await p.setInputFiles('#workFile','output/second-work.json');
 await p.locator('.active').waitFor({timeout:3000});
 await ctx.close();
 await new Promise(r=>server.close(r));
 ctx=await launch(true);p=ctx.pages()[0];p.setDefaultTimeout(3000);
 await p.goto(url+'index.html?cold=1');
 assert.equal(await p.locator('.active input').inputValue(),'3');
 await click('.active .more');
 await p.reload();
 assert.equal(await p.locator('.active input').inputValue(),'4');
 const csv=await down('#csv','cold.csv');
 assert.ok(csv.includes('pepper-white,白胡椒粉,,0.5,g'));
 console.log('PASS persistent browser with server stopped, offline reopen, edit, reload, CSV');
}finally{
 await ctx?.close();
 if(server.listening)server.close();
 fs.rmSync(profile,{recursive:true,force:true});
}

