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
try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
 const desktop=await setup(1360,850);
 await shot('start');
 await audit('initial');
 await desktop.setOffline(true);
 for(const id of ['chicken-rice','egg-rice','mushroom-omelet','tofu-soup'])await p.setInputFiles('#recipeFiles',sample(id));
 await p.waitForFunction(()=>document.querySelectorAll('.choice').length===4);
 await shot('recipes');
 await audit('catalog');
 await click('#all');await click('#add');
 await p.locator('.card').first().locator('input').fill('3');
 await p.locator('.card').nth(3).locator('input').fill('3');
 await p.locator('.card').nth(1).locator('.remove').click();
 await click('#undo');
 assert.equal(await p.locator('.card').count(),4);
 await p.locator('.card').nth(1).locator('.remove').click();
 await p.locator('.card').nth(2).locator('.pick').click();
 await click('#hideUndo');
 await shot('desktop');
 await audit('active',true);
 const csv=await down('#csv','shop.csv');
 log(csv);
 const rows=csv.trim().split(/\r?\n/);
 assert.equal(rows[0],'itemId,name,variant,quantity,unit');
 for(const line of ['shiitake-fresh,香菇,新鮮,120,g','shiitake-fresh,香菇,新鮮,3,個','shiitake-dried,香菇,乾燥,9,g','pepper-white,白胡椒粉,,0.375,g','egg,雞蛋,,3.5,個','water,水,,967.5,ml','soy-light,醬油,薄鹽,25,ml']) assert.ok(rows.includes(line),line);
 assert.equal(rows.length,13);
 const original=JSON.parse(await down('.active .original','original.json'));
 assert.deepEqual(original,JSON.parse(fs.readFileSync(sample('tofu-soup'))));
 const work=JSON.parse(await down('#saveWork','work.json'));
 assert.equal(work.activeId,'tofu-soup');assert.equal(work.recipes.length,4);
 await p.reload();
 assert.equal(await p.locator('.card.active input').inputValue(),'3');
 assert.equal(await p.locator('.card').count(),3);
 await desktop.close();
 for(const width of [320,390]){
   const mobile=await setup(width,width===320?568:780,true);
   await shot('cold'+width);
   await mobile.setOffline(true);
   await p.setInputFiles('#workFile','output/'+out+'-work.json');
   await p.locator('.card.active').waitFor();
   await shot('phone'+width);
   assert.equal(await p.locator('.card.active input').inputValue(),'3');
   assert.equal(await p.locator('.card.active .pick').innerText(),'香菇豆腐蛋花湯');
   await audit(width===320?'phone':'wide',true);
   await p.locator('.active .less').tap({position:{x:4,y:20}});
   assert.equal(await p.locator('.card.active input').inputValue(),'2');
   const csv2=await down('#csv','new'+width+'.csv');
   assert.ok(csv2.includes('pepper-white,白胡椒粉,,0.25,g'));
   await click('.active .swap');
   await click('#dishes button:first-child');
   assert.equal(await p.locator('.card.active .pick').innerText(),'香菇雞肉炊飯');
   await click('#choose');await shot('choose'+width);
   await audit('choose'+width);
   await click('#closeLibrary');
   await p.reload();
   assert.equal(await p.locator('.card.active .pick').innerText(),'香菇雞肉炊飯');
   await mobile.close();
 }
 assert.deepEqual(errors,[]);log('PASS');
}finally{await browser?.close();server.close()}

