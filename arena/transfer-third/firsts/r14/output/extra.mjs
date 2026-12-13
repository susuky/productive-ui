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

 const m=await setup(320,568,true);
 await m.setOffline(true);
 const source={id:'own-a',title:'青醬拌飯',servings:3,ingredients:[
 {itemId:'a',name:'羅勒,葉',variant:'新鮮 "有機"',quantity:0.1,unit:'g'},
 {itemId:'a',name:'羅勒,葉',variant:'新鮮 "有機"',quantity:0.2,unit:'g'},
 {itemId:'b',name:'羅勒,葉',variant:'乾燥',quantity:0.25,unit:'g'},
 {itemId:'a',name:'羅勒,葉',variant:'新鮮 "有機"',quantity:7.5,unit:'個'}
 ]};
 const input={name:'single.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(source))};
 await p.setInputFiles('#recipeFiles',[input,{name:'soup.json',mimeType:'application/json',buffer:fs.readFileSync(sample('tofu-soup'))}]);
 await p.waitForFunction(()=>document.querySelectorAll('.choice').length===2);
 await p.locator('.choice label').first().tap({position:{x:5,y:25}});
 await click('#add');
 assert.equal(await p.locator('#list li').count(),3);
 const csv=await down('#csv','custom.csv');
 assert.ok(csv.includes('a,"羅勒,葉","新鮮 ""有機""",0.3,g'));
 await p.locator('.active input').fill('2');
 await p.locator('.active input').press('Enter');
 await click('#list li:first-child label');
 await click('.remove');
 await p.reload();
 await click('#undo');
 assert.equal(await p.locator('.active input').inputValue(),'2');
 assert.equal(await p.locator('#list input:checked').count(),1);
 await click('#choose');await click('#all');await click('#add');
 assert.equal(await p.locator('.card').count(),2);
 await p.evaluate(()=>{window.oldWrite=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('storage refused')}});
 await click('.active .more');
 await p.locator('#writeIssue').waitFor();
 await p.evaluate(()=>{Storage.prototype.setItem=window.oldWrite});
 await click('#retry');
 assert.ok(!await p.locator('#writeIssue').isVisible());
 await p.reload();
 assert.equal(await p.locator('.active input').inputValue(),'5');
 await click('#workMenu');
 const snapshot=JSON.parse(await down('#workSave','phone-export.json'));
 assert.equal(snapshot.plan[0].servings,2);
 assert.equal(snapshot.plan[1].servings,5);
 await p.keyboard.press('Escape');
 await p.setInputFiles('#workFile',input);
 await p.locator('#notice').waitFor();
 assert.equal(await p.locator('.active input').inputValue(),'5');
 await p.setInputFiles('#workFile','output/second-work.json');
 await click('#confirm');
 assert.equal(await p.locator('.card').count(),3);
 await m.close();
 const recovery=await setup(1100,760);
 await recovery.setOffline(true);
 await p.setInputFiles('#workFile','output/extra-phone-export.json');
 await p.locator('.active').waitFor();
 assert.equal(await p.locator('.active input').inputValue(),'5');
 assert.equal(await p.locator('.card input').first().inputValue(),'2');
 const restored=JSON.parse(await down('#cards article:first-child .original','custom-original.json'));
 assert.deepEqual(restored,source);
 assert.deepEqual(errors,[]);
 await recovery.close();
 log('PASS custom, selected/untouched, export escaping, last remove + reload + undo, storage retry, rejected work, replace, second transfer');
}finally{await browser?.close();server.close()}

