'use strict';
const fs=require('node:fs');
require('./upgrade-harness.cjs')('upgrade',async({p,touch,click,act,capture,file,log,check,upgrade})=>{
  const enter=async(name,text)=>{
    const target=p.locator('#edit [name="'+name+'"]');
    await click(target);
    if(touch){
      await p.keyboard.press('End');
      const n=(await target.inputValue()).length;
      for(let i=0;i<n;i++)await p.keyboard.press('Backspace');
    }else await p.keyboard.press('Control+a');
    await p.keyboard.type(String(text));
    await p.keyboard.press('Enter');
  };
  const exportFile=async(sel,name)=>{
    if(sel==='#export')await act('summary');
    const wait=p.waitForEvent('download');
    await act(sel);
    const d=await wait;
    const dest=file(name);
    await d.saveAs(dest);
    log.files.push({name:d.suggestedFilename(),saved:dest});
    return dest;
  };
  const address=p.url();
  await act('#pages button:nth-child(2)');
  await act('#paper [data-id="staff"]');
  await enter('text','Early crew');
  await enter('rotation',21.8);
  await act('#save');
  await p.locator('#toast').filter({hasText:'Saved in this browser'}).waitFor();
  await capture('old-save');
  upgrade();
  await p.reload();
  await p.locator('#selected').waitFor();
  const restored=await capture('upgraded');
  check(p.url()===address&&restored.page==='Spare'&&restored.selected.includes('#5 Early crew')&&await p.locator('[name="rotation"]').inputValue()==='21.8','Same-address saved project restored after upgrade',restored.selected);
  await act('#paper [data-id="entry"]');
  for(const [n,v] of Object.entries({x:13,y:13,width:30,height:30,rotation:45}))await enter(n,v);
  await act('#paper [data-id="exit"]');
  for(const [n,v] of Object.entries({width:30,height:30,rotation:45,x:37,y:35}))await enter(n,v);
  const free=await capture('rotated-separated');
  check(!free.warning&&free.status==='Ready to print','Bounding boxes overlap while two 45 degree rotated squares are separated',free.gap);
  await enter('x',33.4264068712);
  const edge=await capture('rotated-contact');
  check(edge.status==='Ready to print'&&edge.gap.includes('Edge to edge'),'45 degree rotated edge contact accepted',edge.gap);
  await enter('x',33.4);
  const conflict=await capture('rotated-overlap');
  check(conflict.status.includes('2 stickers flagged')&&conflict.warning.includes('#1 Welcome'),'Under 0.02 mm rotated overlap flagged',conflict.warning);
  await exportFile('#download','conflict.svg');
  await exportFile('#export','conflict.json');
  if(!touch){
    await p.pdf({path:file('conflict.pdf'),preferCSSPageSize:true,printBackground:true});
    log.files.push({saved:file('conflict.pdf')});
  }
  await act('#clear');
  const fix=await capture('rotated-fixed');
  check(!fix.warning&&fix.status==='Ready to print'&&await p.locator('[name="rotation"]').inputValue()==='45','Automatic move preserves angle and clears conflict',fix.warning);
  await act('#undo');
  check((await p.locator('#warning').innerText()).includes('Overlaps'),'Undo automatic move restores rotated collision');
  await act('#pages button:nth-child(1)');
  if(touch)await act('#selected');
  await act('#list button:nth-child(9)');
  const bottom=await capture('last-sticker');
  check(bottom.selected.includes('Print workshop')&&bottom.page==='Front','Last sticker reachable in long list',bottom.selected);
  await exportFile('#download','front.svg');
  await exportFile('#export','front.json');
});
