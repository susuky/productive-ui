const {launch}=require('./observe.cjs');
launch(async({fresh,out,snap,log})=>{
 for(const w of [320,390]){
  const p=await fresh('apps/fieldwork',w);await p.locator('.column button').first().focus();
  let hidden=0;
  for(const direction of ['ArrowDown','ArrowUp']){
   for(let i=0;i<17;i++){
    await p.keyboard.press(direction);await p.waitForTimeout(24);
    const focus=await p.evaluate(()=>{const a=document.activeElement,b=a.getBoundingClientRect();const top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return [a.getAttribute('aria-label'),Math.round(b.y),top?.outerHTML.slice(0,60),a.contains(top)]});
    if(!focus[3]){if(!hidden)await snap(p,'loom-occluded-'+w);hidden++;log(w,direction,i,focus)}
   }
  }
  log(w,'hidden loom focus steps',hidden);await p.context().close();
 }
 for(const w of [1440,320,390]){
  const p=await fresh('apps/recall',w);const act=a=>p.locator('[data-action="'+a+'"]:visible').first();await act('sample').click();
  for(let i=0;i<3;i++){
   await act('reveal').click();await p.waitForTimeout(160);
   const labels=await p.evaluate(()=>{const b=document.querySelector('.ratings').getBoundingClientRect();return [document.querySelector('#answer').innerText,Math.round(b.top),Math.round(b.bottom),innerHeight]});log(w,'ratings',labels);
   if(i===2||labels[2]>labels[3])await snap(p,'recall-answered-'+i+'-'+w);
   await act('known').click();
  }
  await p.context().close();
 }
 const q=await fresh('apps/scope');await q.locator('[data-action=sample]:visible').click();
 const rate=q.locator('[data-item-field=unitPrice]').first(), total=q.locator('.grand-total');
 await rate.focus();await q.keyboard.press('Control+a');await q.keyboard.type('123.456');
 const state=async()=>log('rate and total',await rate.inputValue(),await total.innerText(),await q.locator('.field-error:visible').allInnerTexts(),await q.locator('.save-status').innerText());
 await state();await snap(q,'scope-decimals');await q.locator('[data-action=add-item]').first().click();await state();await snap(q,'scope-decimals-reset');
 const r=await fresh('install');await r.getByRole('link',{name:'Explore the working products'}).press('Enter');await r.waitForURL('**/');log('explore destination',r.url(),await r.title(),await r.locator('h1').allInnerTexts());await snap(r,'install-explore');
});

