import {chromium} from 'playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch(), ctx=await browser.newContext({offline:true,viewport:{width:390,height:620}}), page=await ctx.newPage();
page.setDefaultTimeout(2500);
const el=s=>page.locator(s),field=s=>el('form [name="'+s+'"]'),click=s=>el(s).click();
const results=[];
async function inspect(name){
 const {findings}=await page.evaluate(auditInterface), v=(await new AxeBuilder({page}).analyze()).violations;
 results.push({name, findings, axe:v.map(x=>[x.id,x.nodes.map(n=>n.target)])});
}
await page.goto(new URL('../app/index.html',import.meta.url).href);
await click('#project');await inspect('project');
await field('title').fill('Mixing 器材');await field('notes').fill('A\nB "table", 3');await click('#save');
await click('#stockEdit');await inspect('stock');
await field('concentration').fill('20.0625');await field('available').fill('59.625');
await click('#save');await page.reload();
assert.equal(await el('h1').textContent(),'Mixing 器材');
assert.equal(await el('#notes').textContent(),'A\nB "table", 3');
assert.equal(await el('#need').textContent(),'62.37 mL');
assert.equal(await el('#balance').textContent(),'2.74 mL');
await inspect('shortage');
await click('#export');await inspect('file menu');await page.keyboard.press('Escape');
await click('#add');await inspect('add');await click('#save');await inspect('invalid');await page.keyboard.press('Escape');
await click('#undo');await click('#undo');await page.reload();assert.equal(await el('h1').textContent(),'Blue dye workshop');
assert.equal(await el('#balance').textContent(),'19.90 mL');
for(let width of [740,741,850,901,1024]){
 await page.setViewportSize({width,height:688});
 assert.equal(await page.evaluate(()=> document.documentElement.scrollWidth===innerWidth),true);
}
console.log(JSON.stringify(results));
writeFileSync('checks/extra.json',JSON.stringify(results,null,2));
await browser.close();
