const {run}=require('./browser.cjs');
run(async({page,sizes,assert})=>{
 for(let size of sizes){
  const p=await page(size),w=size[0];
  const shot=name=>p.screenshot({path:'output/'+w+'-'+name+'.png'});
  const act=async s=>{if(w<500)await p.locator(s).tap();else {for(let i=0;i<45;i++){if(await p.evaluate(s=>document.activeElement.matches(s),s))break;await p.keyboard.press('Tab')} assert(await p.evaluate(s=>document.activeElement.matches(s),s));await p.keyboard.press('Enter')}};
  await shot('initial');
  console.log('bounds',await p.locator('#receipts .list').evaluate(e=>[e.offsetHeight,e.scrollHeight]));
  await act('[data-id="PAY-903"]');
  await shot('selected');
  await act('[data-id="INV-2403"]');
  await shot('pair');
  await act('#max');
  await act('#allocate');
  await shot('allocated');
  console.log(await p.locator('#message').innerText());
  if(w<500)await act('[data-tab=allocations]');
  await shot('log');
  await p.context().close();
 }
})
