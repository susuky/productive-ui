const fs=require('fs'),assert=require('assert'),Axe=require('@axe-core/playwright').default;
require('./walk.cjs')(async(b,u)=>{
async function page(width,height,url=u){
let ctx=await b.newContext({viewport:{width,height},hasTouch:width<500,isMobile:width<500});let p=await ctx.newPage();p.setDefaultTimeout(2800);p.on('pageerror',e=>console.log(e.stack));await p.goto(url);await p.waitForTimeout(500);console.log(width,await p.locator('#error').textContent(),await p.locator('#nodeId').textContent(),await p.locator('#scale').textContent());await p.screenshot({path:'output/s'+width+'.png'});return p}
let p=await page(1280,800);
let source=await p.evaluate(()=>GraphvizOnline.editor.getValue());
console.log('edges',await p.locator('g.edge').evaluateAll(es=>es.map(e=>[e.id,e.querySelector('title').textContent,e.getAttribute('class')])));
await p.fill('#note','設計 — 7\n<Review>');await p.click('#save');
await p.locator('g.node').filter({hasText:'review_access'}).click();assert.equal(await p.textContent('#nodeId'),'review_access');await p.fill('#note','Access note');await p.click('#save');await p.fill('#note','Access draft');
await p.selectOption('#depth','all');await p.click('#plus');await p.waitForTimeout(150);
await p.click('#share');let url=await p.inputValue('#shareurl');let [dl]=await Promise.all([p.waitForEvent('download'),p.click('#export')]);await dl.saveAs('output/transfer.json');console.log('saved',JSON.parse(fs.readFileSync('output/transfer.json')).view);
let q=await page(390,735,url);assert.equal(await q.inputValue('#note'),'Access draft');assert.equal(await q.textContent('#nodeId'),'review_access');assert.equal(await q.evaluate(()=>GraphvizOnline.editor.getValue()),source);
await q.reload();await q.waitForTimeout(500);assert.equal(await q.inputValue('#note'),'Access draft');console.log('link reload OK');
let m=await page(320,568);await m.tap('#share');await m.setInputFiles('#openFile','output/transfer.json');await m.tap('#replace');await m.waitForTimeout(400);assert.equal(await m.inputValue('#note'),'Access draft');await m.tap('#previous');assert.equal(await m.textContent('.entry p'),'設計 — 7\n<Review>');console.log('file transfer OK');
await p.keyboard.press('Escape');await p.click('#toggle-btn');await p.selectOption('#format select','json');await p.waitForSelector('#text');await p.selectOption('#format select','svg');await p.waitForSelector('g.node');console.log('json and SVG OK');
await p.click('#raw input');await p.waitForSelector('#text');await p.click('#raw input');await p.waitForSelector('g.node');
await p.selectOption('#engine select','circo');await p.waitForTimeout(150);assert.equal(await p.textContent('#nodeId'),'review_access');await p.selectOption('#format select','png');await p.waitForSelector('#review img');let [img]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);assert.equal(img.suggestedFilename(),'graphviz.png');console.log('raw circo PNG download OK');
await p.selectOption('#format select','svg');await p.waitForSelector('g.node');await p.click('#toggle-btn');await p.click('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText(source.replace('label="Review"','label="New label"'));await p.waitForTimeout(520);await p.click('#previous');assert.equal(await p.textContent('h1'),'New label');assert.equal(await p.textContent('.entry p'),'設計 — 7\n<Review>');console.log('Ace edit and ID binding OK');
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs'),{enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
for(let page of [p,m]){
let audit=await page.evaluate(auditInterface);console.log('audit',JSON.stringify(audit).slice(0,250));let axe=await new Axe({page}).analyze();console.log('axe',axe.violations.map(v=>[v.id,v.nodes.length,v.nodes.map(n=>n.target).join(' ')]));
for(let arg of [2,{factor:2,includeRoot:false}]){await page.evaluate(enlargeText,arg);console.log('200%',await page.evaluate(()=>[document.body.scrollWidth,innerWidth]));await page.evaluate(restoreText)}
}
})
