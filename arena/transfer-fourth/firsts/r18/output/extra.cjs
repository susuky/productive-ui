const assert=require('node:assert/strict');
require('./browser.cjs')(async({page:p,url,stored,sample})=>{
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 await p.goto(url+'site/');
 await p.locator('#file').setInputFiles('input/samples/evening.json');
 await p.waitForSelector('#desk');assert.deepEqual(await stored(),sample);
 await p.evaluate(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){Storage.prototype.setItem=set;throw new Error('simulated storage failure')}});
 await p.tap('#undo');await p.waitForSelector('#problem[open]');assert.deepEqual(await stored(),sample);
 await p.click('#retry');assert.equal((await stored()).undo,null);
 assert.equal((await stored()).attendees[11].checkedIn,false);
 console.log('PASS Failed undo retained prior data, retry restored target');
 await p.selectOption('#session','all');
 await p.fill('#query','Jordan');
 for(const includeRoot of [true,false]){
   await p.evaluate(enlargeText,{factor:2,includeRoot});
   await p.screenshot({path:'output/large-'+includeRoot+'.png',fullPage:true});
   for(const id of ['p002','p009']){
     await p.tap('[data-id='+id+'] .open');
     assert.equal((await stored()).selectedId,id);
     await p.tap('#back');
   }
   await p.evaluate(restoreText);
 }
 console.log('PASS Root enlarged and root fixed at 200%, both duplicate attendees opened via touch');
 await p.evaluate(()=>{
   const q=document.querySelector('#query');
   q.dispatchEvent(new CompositionEvent('compositionstart'));
   q.value='李';q.dispatchEvent(new InputEvent('input',{isComposing:true}));
 });
 assert.equal((await stored()).filters.query,'Jordan');
 await p.evaluate(()=>{
   const q=document.querySelector('#query');
   q.value='李佳怡';q.dispatchEvent(new CompositionEvent('compositionend'));
 });
 assert.equal((await stored()).filters.query,'李佳怡');assert.equal(await p.locator('.row').count(),2);
 console.log('PASS Synthetic composition retained stored query until end');
})
