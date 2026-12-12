import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import axeModule from '@axe-core/playwright';
const AxeBuilder=axeModule.default||axeModule.AxeBuilder||axeModule;
const out=dirname(fileURLToPath(import.meta.url)),root=resolve(out,'../../docs');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const pathname=new URL(req.url,'http://local').pathname;const p=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));res.setHeader('Content-Type',mime[extname(p)]||'application/octet-stream');res.end(await readFile(p));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
const result={time:new Date().toISOString(),browser:browser.version(),checks:[]};
const routes=['/work/','/about/','/cases/','/cases/codex-fleet.html','/cases/training-atlas/','/cases/kanso/','/install/','/ui-design-skill/','/studies/editable-diagram/','/studies/plain-brief-bookshop/','/studies/current-input/','/studies/squoosh/'];
try{
for(const width of [320,1440]){
 const context=await browser.newContext({viewport:{width,height:width===320?480:900},serviceWorkers:'block'});
 const page=await context.newPage();
 for(const route of routes){
  const response=await page.goto(origin+route,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200,route);
  await page.evaluate(()=>document.fonts.ready);
  const measurement=await page.evaluate(()=>({overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),footerLinks:[...document.querySelectorAll('footer a')].filter(a=>a.getBoundingClientRect().width).map(a=>({text:a.innerText.trim(),height:a.getBoundingClientRect().height,font:getComputedStyle(a).fontSize}))}));
  assert.equal(measurement.overflow,0,route+' overflow '+width);
  for(const link of measurement.footerLinks)assert.ok(link.height>=24,route+' footer target '+link.text);
  const audit=route==='/work/'?await new AxeBuilder({page}).analyze():await new AxeBuilder({page}).include('.brand').withRules(['label-content-name-mismatch']).analyze();
  const violations=audit.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}));
  assert.deepEqual(violations,[],route+' accessibility '+width);
  result.checks.push({route,width,...measurement,axe:audit.testEngine.version,violations});console.log('PASS',route,width);
 }
 await page.goto(origin+'/work/');
 await page.getByRole('link',{name:'Scope Open app',exact:true}).focus();
 await page.keyboard.press('Enter');await page.waitForURL('**/apps/scope/');
 result.checks.push({width,keyboardNavigation:'/work/ -> /apps/scope/'});
 await context.close();
}
}finally{await writeFile(resolve(out,'local.json'),JSON.stringify(result,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({checks:result.checks.length,workFullAxe:2,currentHeaders:22,footerTargetMinimum:24}));
