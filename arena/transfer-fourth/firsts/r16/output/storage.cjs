const {exercise,assert}=require('./browser.cjs');
const fs=require('node:fs');
exercise(async page=>{
 const p=await page();
 await p.addInitScript(()=>{
   Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError');};
 });
 await p.reload();
 await p.waitForSelector('#standards tbody tr');
 await p.locator('#standards input[type=checkbox]').last().uncheck();
 assert.equal(await p.innerText('#saved'),'無法自動儲存');
 assert.equal(await p.innerText('#r2'),'1.000000');
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
 await d.saveAs('output/no-storage.json');
 const state=JSON.parse(fs.readFileSync('output/no-storage.json','utf8'));
 assert.equal(state.standards[5].included,false);
 assert.equal(state.standards[5].response,'1.45');
 assert.equal(state.unknowns.length,3);
 console.log('PASS simulated unavailable storage showed warning while manual work file export retained current analysis');
});
