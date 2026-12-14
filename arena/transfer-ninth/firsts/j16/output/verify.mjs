import {run} from './tools.mjs';
import assert from 'node:assert/strict';
await run(async open=>{
 for(const [w,h] of [[320,480],[390,640],[1440,900]]){
  const p=await open(w,h);
  await p.waitForSelector('.stripe');
  await p.waitForTimeout(300);
  await p.screenshot({path:'output/delivered-'+w+'.png'});
  const step=async s=>w<500?p.locator(s).tap():p.locator(s).click();
  await step('#stripe-5 .pick');
  await step('[data-code=M15]');
  await p.waitForTimeout(220);
  if(w<500)await p.screenshot({path:'output/edge-'+w+'.png'});
  console.log('edge geometry',w,await p.evaluate(()=>Object.fromEntries(['header','#stripe-5','#undo','nav','#sample'].map(s=>[s,[document.querySelector(s).getBoundingClientRect().top,document.querySelector(s).getBoundingClientRect().bottom]]))));
  await step('#stripe-5 [data-act=inc]');
  await step('#undo');
  await step('#undo');
  assert.match(await p.locator('#stripe-5').innerText(),/C01/);
  const number=p.locator('#stripe-5 input');
  await number.fill('2.5');
  await p.keyboard.press('Tab');
  console.log('Invalid end count restored',await number.inputValue());
  assert.equal(await number.inputValue(),'12');
  await step('#error button');
  await step('#stripe-5 [data-act=inc]');
  assert.equal(await number.inputValue(),'13');
  await p.context().close()
 }
});
