const assert=require('assert/strict');
require('./harness.cjs')(async setup=>{
 const p=await setup();
 const size=async name=>{
  const windows=[320,350,360,390,410,411,440,580,581,768,935,936,1008,1080,1081,1280,1366,1536];
  for(const w of windows){
   await p.setViewportSize({width:w,height:w>=936?768:568});
   await p.waitForTimeout(50);
   const result=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,boxes:[...document.querySelectorAll('.rows,.bar,.jump,.focusControls,#selected,#metrics,.edit')].filter(el=>el.scrollWidth-el.clientWidth>2).map(el=>[el.id||el.className,el.scrollWidth-el.clientWidth]),bottom:Math.round(document.getElementById('curve').getBoundingClientRect().bottom)}));
   if(result.overflow||result.boxes.length)console.log(w,result);
   if([320,390,1366].includes(w))await p.screenshot({path:'output/sweep-'+name+'-'+w+'.png',fullPage:true});
  }
  console.log(name,'sweep complete');
 };
 await size('initial');
 await p.locator('#std-5-check').click();
 await p.locator('#std-1-edit').click();
 await p.locator('#reading').fill('0.31748391272');
 await p.setViewportSize({width:320,height:568});
 assert.equal(await p.locator('#reading').inputValue(),'0.31748391272');
 await p.keyboard.press('Enter');
 await size('edited');
 await p.locator('#std-4-pick').click();
 await p.locator('#plot [data-point="2"] .tip').click({force:true});
 console.log('actual chart selection',await p.locator('.selectID b').innerText());
 await p.locator('#unk-1-pick').click();
 await p.screenshot({path:'output/projection.png'});
 await p.locator('#std-2-edit').click();
 await p.locator('#reading').fill('0.564');
 await p.evaluate(()=>Storage.prototype.setItem=function(){throw new DOMException('local storage full')});
 await p.keyboard.press('Enter');
 assert.ok(await p.locator('#storageError').isVisible());
 assert.equal(await p.locator('#std-2-edit').innerText(),'0.564');
 await p.evaluate(()=>{const f=document.createElement('iframe');document.body.append(f);Storage.prototype.setItem=f.contentWindow.Storage.prototype.setItem});
 await p.locator('[data-action=retry]').click();
 await p.reload();
 assert.equal(await p.locator('#std-2-edit').innerText(),'0.564');
 console.log('storage failure, persistent notice and retry passed');
})
