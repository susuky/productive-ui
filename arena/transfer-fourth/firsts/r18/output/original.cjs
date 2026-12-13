const assert=require('node:assert/strict');
require('./browser.cjs')(async({page:p,url,sample,stored})=>{
 await p.goto(url+'input/app/');
 await p.locator('#file').setInputFiles('input/samples/evening.json');
 await p.waitForSelector('#rows tr');assert.deepEqual(await stored(),sample);
 await p.screenshot({path:'output/original.png'});
 await p.selectOption('#session','all');await p.fill('#query','lee');
 console.log(await p.locator('#rows').innerText(),await p.locator('.table').evaluate(e=>({scroll:e.scrollWidth,view:e.clientWidth})));
 await p.locator('#rows button').nth(1).click();await p.check('#checked');await p.fill('#notes','原版\n現場');await p.click('#save');
 let after=await stored();assert.ok(after.attendees[8].checkedIn);assert.equal(after.attendees[1].checkedIn,false);assert.equal(after.undo.id,'p009');
 await p.reload();await p.click('#undo');assert.deepEqual((await stored()).attendees,sample.attendees);console.log('Original import + filtered duplicate + save + reload + undo passed')
})
