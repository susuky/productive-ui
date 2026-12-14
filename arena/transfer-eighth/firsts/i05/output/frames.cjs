const run=require('./browser.cjs');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
run(async({open,shot,sizes})=>{
 for (const [w,h] of sizes) {
  const p=await open(w,h);
  const key=k=>p.keyboard.press(k),type=s=>p.keyboard.type(s);
  const tap=s=>p.locator(s).tap();
  const snap=name=>shot(p,(process.argv[2]||'draft')+'-'+w+'-'+name);
  const state=async()=>console.log(await p.evaluate(()=>[document.activeElement.id,document.activeElement.className,innerWidth,document.body.scrollWidth,...[...document.querySelectorAll('body *')].filter(el=>el.clientWidth>1&&el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.className||el.tagName).slice(0,5)]));
  await snap('loans');await state();
  if (w===1440){await key('Tab');await key('Tab');await key('Enter');}else await tap('#newLoan');
  await type('Jamie');await state();
  if (w===1440){await key('ArrowDown');await key('ArrowDown');await key('Enter');}
  else await tap('#people button:last-child');
  await type('drill');await state();
  if(w===320&&!process.argv[2]){
    const variant=await p.addStyleTag({content:'.results button{flex-wrap:wrap;justify-content:center}.results .toolLabel{width:100%;justify-content:space-between;text-align:right;font-size:1rem}.results .tool{width:60px;height:60px}.results .availability{display:flex;gap:10px;align-items:center;max-width:100%}.results .tag{margin-left:auto}.results .icon{width:30px;height:27px}.results button[aria-pressed=true] .icon{width:30px;height:27px}'});
    await snap('portrait-a');await tap('#results button:nth-child(2)');await snap('portrait-b');await tap('#results button:nth-child(2)');
    await variant.evaluate(el=>el.remove());
  }
  if(w===320&&!process.argv[2])await snap('stripe-a');
  if(w===1440){await key('ArrowDown');await key('Enter');} else await tap('#results button:nth-child(2)');
  if(w===320&&!process.argv[2])await snap('stripe-b');
  if(w===1440){await key('ArrowDown');await key('ArrowDown');await key('Enter');}else await tap('#results button:nth-child(3)');
  await snap('pick');await state();
  if (w<400) {await tap('#review');await snap('review');await state();}
  await p.context().close();
 }
});
