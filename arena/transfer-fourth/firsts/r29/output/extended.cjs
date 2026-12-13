const assert=require('node:assert/strict');
require('./run.cjs')(async({browser,base,fs,desktop,phone})=>{
 const {enlargeText,restoreText,observeEnlargedText}=await import('../guide/scripts/text-enlargement.mjs');
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true});p.setDefaultTimeout(2000);
 await p.goto(base+'site/');await p.locator('#preview').tap();await p.waitForSelector('.record:visible');
 for(const root of [true,false]){
  await p.locator('[data-id="p011"] .open').tap();
  await p.evaluate(enlargeText,{factor:2,includeRoot:root});
  await p.locator('#notes').fill('200% 字級測試'+root);
  await p.locator('#save').tap();
  fs.writeFileSync('output/reflow-'+root+'.json',JSON.stringify(await p.evaluate(observeEnlargedText,'saved')));
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('checkin-desk/v1')).attendees[10].notes),'200% 字級測試'+root);
  await p.evaluate(restoreText);await p.locator('#undo').tap();
 }
 await p.setViewportSize(desktop);
 await p.locator('#notes').fill('縮放時尚在編輯');
 await p.setViewportSize(phone);
 await p.locator('[data-id="p011"] .act').tap();
 assert.equal(await p.locator('#notes').inputValue(),'縮放時尚在編輯');
 await p.keyboard.press('Escape');
 assert.equal(await p.evaluate(()=>document.activeElement.closest('li')?.dataset.id),'p011');
 await p.setViewportSize(desktop);assert.equal(await p.locator('#notes').inputValue(),'縮放時尚在編輯');
 await p.locator('#cancel').click();
 const c=await p.evaluate(()=>{
  const rgb=s=>s.match(/\d+/g).map(Number).slice(0,3).map(v=>v/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  function lum(s){const [r,g,b]=rgb(s);return r*.2126+g*.7152+b*.0722}
  const bg=lum(getComputedStyle(document.querySelector('.ticket')).backgroundColor);
  return ['ticket','slot','person','context'].map(id=>(lum(getComputedStyle(document.getElementById(id)).color)+.05)/(bg+.05));
 });
 console.log('ticket contrast',c);assert(c.every(v=>v>=4.5));
 console.log('200% save in both modes, pending notes across widths, Escape returns to C111: pass');
 fs.writeFileSync('output/extended.json',JSON.stringify(c));
});
