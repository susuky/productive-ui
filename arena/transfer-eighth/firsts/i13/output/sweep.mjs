import {test,shot,viewports,show} from './base.mjs';
import * as assert from 'node:assert/strict';
await test(async make=>{
 for(const dims of viewports){
  const p=await make(dims);
  for(let i=0;i<show.cues.length;i++){
    const c=show.cues[i],f=show.cues[i+1];
    const info=await p.evaluate(()=>{
      const el=document.querySelector('#board'),go=document.getElementById('go');
      const name=document.querySelector('.sign h2');
      const box=go.getBoundingClientRect();
      return [name.textContent,document.querySelector('.follow .tag')?.textContent,el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth,box.y,Math.round(name.offsetHeight/parseFloat(getComputedStyle(name).lineHeight))];
    });
    assert.equal(info[0],c.department+' '+c.number);
    if(f)assert.equal(info[1],f.department+' '+f.number);
    if(info[2]>0||info[3]>0||info[5]!==1||i===0)console.log(c.id,info);
    if(i===18&&dims[0]===320)await shot(p,'decimal320');
    if(i===4&&dims[0]===390)await shot(p,'fly390');
    if(dims[0]===1440)await p.keyboard.press('g');else await p.locator('#go').tap();
  }
  assert.ok(await p.locator('#go').isDisabled());
  await p.locator('#undo').click();
  assert.equal(await p.locator('.sign h2').textContent(),'SND 21');
  if(dims[0]<500)await p.locator('#switch').tap();
  await p.locator('#search').fill('12');
  assert.deepEqual(await p.locator('.row .tag').allTextContents(),['LX 12','SND 12','LX 12.5','SND 12.5']);
  await p.locator('#search').fill('SND12.5');
  assert.deepEqual(await p.locator('.row .tag').allTextContents(),['SND 12.5']);
  console.log('PASS all 24 cues, final undo, search');
 }
});
