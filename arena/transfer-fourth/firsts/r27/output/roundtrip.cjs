const assert=require('node:assert/strict');
require('./helper.cjs')(async (open,url)=>{
 const p=await open(1280,720);
 const q=await p.context().newPage();await q.goto(url);
 await p.click('#detail .action');
 await q.click('#standards [data-index="2"] input');
 assert.ok(await q.isVisible('#saveError'));
 await q.click('[data-action="useLocal"]');
 assert.equal(await q.locator('#standards [data-index="5"] input').isChecked(),false);
 assert.equal(await q.locator('#standards [data-index="2"] input').isChecked(),true);
 await q.click('#rename');await q.fill('#value','自訂校正組');await q.keyboard.press('Enter');
 await q.click('#about');await q.keyboard.press('Escape');
 assert.equal(await q.evaluate(()=>document.activeElement.id),'about');
 await q.click('#standards [data-index="2"] .name');
 await q.keyboard.press('ArrowDown');assert.equal(await q.textContent('.identity strong'),'s3');
 await q.setViewportSize({width:375,height:640});
 assert.equal(await q.textContent('.identity strong'),'s3');
 await q.reload();assert.equal(await q.textContent('.identity strong'),'s3');
 assert.equal(await q.textContent('#rename span'),'自訂校正組');
 await q.screenshot({path:'output/phone-selected.png'});
 console.log('Two tab conflict choices, preserved chosen record, keyboard row navigation, rename/reload, dialog focus return OK.')
});
