import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, mkdtemp, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { auditInterface } from '../../skills/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from '../../skills/productive-ui/scripts/measure-workspace.mjs';
import { enlargeText, observeEnlargedText, restoreText } from '../../skills/productive-ui/scripts/text-enlargement.mjs';

const root=path.resolve('docs'), key='scope.workspace.v1', checks=[], observations=[];
const evidence=process.env.SCOPE_EVIDENCE_DIR?path.resolve(process.env.SCOPE_EVIDENCE_DIR):null;
await mkdir('.artifacts',{recursive:true});
const temp=await mkdtemp(path.resolve('.artifacts/scope-check-'));
if(evidence)await mkdir(evidence,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.jpg':'image/jpeg'};
const server=createServer(async(req,res)=>{
  try{
    let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    if((await stat(file)).isDirectory())file=path.join(file,'index.html');
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(await readFile(file));
  }catch{res.writeHead(404).end('Not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url=process.argv.find(arg=>/^https?:\/\//.test(arg))||'http://127.0.0.1:'+server.address().port+'/apps/scope/';
const browser=await chromium.launch({headless:true,...(process.argv.includes('chrome')?{channel:'chrome'}:{})}), contexts=[];
let page,persistent;
const done=name=>{checks.push(name);console.log('PASS '+name);};
async function createPage(){
  const c=await browser.newContext({locale:'en-US',viewport:{width:1440,height:1000}});contexts.push(c);
  const p=await c.newPage();p.setDefaultTimeout(12000);await p.goto(url);return p;
}
const saved=p=>p.evaluate(k=>navigator.locks.request(k,()=>JSON.parse(localStorage.getItem(k))),key);
async function menuAction(p,action){
  if((await p.locator('#main-menu').getAttribute('open'))===null)await p.locator('#main-menu-trigger').click();
  await p.locator('#main-menu-items [data-action="'+action+'"]').click();
}
async function exportFile(p,name){
  const event=p.waitForEvent('download');await menuAction(p,'export');const dl=await event;
  const file=path.join(temp,name);await dl.saveAs(file);return{file,data:JSON.parse(await readFile(file,'utf8'))};
}
async function importFile(p,file){
  await p.locator('#import-file').setInputFiles(file);
  await p.locator('[data-action="confirm-import"]').click();
}
const value=(p,selector)=>p.locator(selector).inputValue();
const noOverflow=p=>p.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
async function capture(p,name){if(evidence)await p.screenshot({path:path.join(evidence,name+'.png'),fullPage:true});}

try{
  page=await createPage();await page.evaluate(()=>{window.trace=[];for(const kind of ['focusin','input','change'])document.addEventListener(kind,e=>{if(e.target.matches('[data-item-field]'))trace.push({t:performance.now(),kind,field:e.target.dataset.itemField,value:e.target.value})})});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  assert(await page.getByRole('button',{name:'Create a proposal',exact:true}).isVisible());
  assert.equal(await page.locator('.deliverable').count(),0);
  await page.getByRole('button',{name:'Create a proposal',exact:true}).click();
  await page.locator('#proposal-title').fill('Northline studio launch — 工作範圍');
  await page.locator('#proposal-summary').fill('A small website with a clear, complete handoff.');
  await page.locator('.proposal-meta [data-p-field="clientName"]').fill('Northline Creative — seasonal launch');
  await page.locator('.proposal-meta [data-p-field="validUntil"]').fill('2027-02-28');
  await page.locator('[data-action="details"]').click();
  await page.locator('#dialog [data-p-field="authorName"]').fill('Independent Studio');
  await page.locator('#dialog [data-p-field="authorContact"]').fill('studio@example.test');
  await page.locator('#dialog [data-p-field="clientContact"]').fill('Alex · alex@example.test');
  await page.getByRole('button',{name:'Done',exact:true}).click();
  await page.locator('#exclusions').fill('Hosting and photography.\nAdditional revisions quoted separately.');
  await page.locator('#terms').fill('50% to begin, 50% on handoff.\nFour weeks after content delivery.');
  await page.locator('[data-group-field="name"]').fill('Discovery & design');
  await page.getByRole('button',{name:'Add item',exact:true}).click();
  let row=page.locator('.deliverable').first();
  await row.locator('[data-item-field="name"]').fill('Page design');
  await row.locator('[data-item-field="description"]').fill('Three pages, two review rounds. 繁體中文內容。');
  await row.locator('[data-item-field="unitPrice"]').fill('19.99');
  for (const [qty, price] of [['0.5','10.00'], ['2.5','49.98'], ['2.49999','49.97']]) {
    await row.locator('[data-item-field="quantity"]').fill(qty);
    assert.equal(await row.locator('[data-line-amount]').textContent(),price);
    assert.equal(await page.locator('.grand-total').textContent(),'USD '+price);
  }
  await row.locator('[data-item-field="quantity"]').fill('3');
  await row.locator('[data-item-field="unitPrice"]').fill('19.95');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 59.85');
  await row.locator('[data-item-field="mode"]').selectOption('optional');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 0.00');
  await row.locator('[data-item-field="mode"]').selectOption('selected');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 59.85');
  done('Empty workspace → new proposal → named parties, dates, grouped work and decimal pricing');

  await page.locator('[data-action="add-group"]').click();
  await page.locator('[data-group-field="name"]').last().fill('Build & handoff');
  await page.locator('.scope-group').last().locator('[data-action="add-item"]').click();
  row=page.locator('.deliverable').last();
  await row.locator('[data-item-field="name"]').fill('Launch support');
  await row.locator('[data-item-field="unitPrice"]').fill('400');
  assert.equal(await page.locator('.grand-total').textContent(),'USD 459.85');

} finally {if(page)console.log(JSON.stringify(await page.evaluate(()=>({trace:window.trace,rows:[...document.querySelectorAll('.deliverable')].map(r=>({name:r.querySelector('[data-item-field=name]').value,quantity:r.querySelector('[data-item-field=quantity]').value,rate:r.querySelector('[data-item-field=unitPrice]').value,error:r.querySelector('.field-error').textContent})),total:document.querySelector('.grand-total')?.textContent})),null,2));await browser.close();await new Promise(r=>server.close(r));await rm(temp,{recursive:true,force:true});}
