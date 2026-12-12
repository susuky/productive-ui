const {launch}=require('./observe.cjs'),fs=require('fs');
launch(async({fresh,out,snap,log})=>{
 const p=await fresh('apps/scope');await p.locator('[data-action=sample]:visible').click();
 const rate=p.locator('[data-item-field=unitPrice]').first();
 await p.context().grantPermissions(['clipboard-read','clipboard-write']);
 await p.evaluate(()=>navigator.clipboard.writeText('123.456'));await rate.focus();await p.keyboard.press('Control+a');await p.keyboard.press('Control+v');await p.waitForTimeout(100);
 const state=async(msg)=>log(msg,await rate.inputValue(),await p.locator('.grand-total').innerText(),await p.locator('.field-error:visible').allInnerTexts(),await p.locator('.save-status').innerText());
 await state('paste 123.456');await snap(p,'scope-pasted');await p.locator('[data-action=add-item]').first().click();await state('after add');await snap(p,'scope-pasted-after-add');
 await p.locator('[data-action=preview]').click();log('client preview',await p.locator('.paper table tbody tr').first().innerText());
 for(const w of [1440,390,320]){
  const q=await fresh('apps/recall',w),act=a=>q.locator('[data-action="'+a+'"]:visible').first();
  await act('csv').click();await q.locator('#csv-name').fill('French outdoors');await q.locator('#csv-source').fill('le livre,book\nla clairière,a clearing in the woods\nle ciel,"天空\nfrench sky"\nle livre,book');const submit=q.locator('#panel [type=submit]');await submit.click();await submit.click();
  for(let i=0;i<3;i++){
   await act('reveal').click();await q.waitForTimeout(170);const info=await q.evaluate(()=>{const btn=document.querySelector('.ratings button'),b=btn.getBoundingClientRect();const note=btn.querySelector('small').getBoundingClientRect();return [document.querySelector('#answer').innerText,Math.round(b.top),Math.round(b.bottom),Math.round(note.bottom),innerHeight,scrollY]});log(w,info);
   if(info[2]>info[4])await snap(q,'recall-ratings-'+w+'-'+i);await act('known').click();
  }
  await q.context().close();
 }
});
