const {run}=require('./h.cjs')
run('keyboard',async({fresh,w,phone,log})=>{
 const e=await fresh(),{state,click,pick,p,k,shot,tap,save,cycle,drag,draft}=e
 await pick('quay');await state('initial')
 if(phone){await drag([135,21],[101,21],true);await e.settle();await state('swipe undo');await drag([272,20],[120,20],true);await e.settle();await state('swipe long')}
 await draft('elem_id','cliff');await k.press('Enter');await state('duplicate')
 await draft('elem_id','whistle_17');await k.press('Tab');await state('name');await cycle('name')
 await pick('whistle_17');await draft('elem_class','dock gold');await k.press('Enter');await state('class');await cycle('class')
 await pick('cliff');await k.press('ArrowRight');await state('path right');await cycle('path')
 await pick('whistle_17');await draft('selected_x','15.672');await k.press('Tab');await state('x tab');await pick('cliff');await k.press('ArrowDown');await state('path down')
 await click('#tool_text');await pick('captain');await k.press('End');await k.type('a7');await state('typed');await k.press('Escape');await click('#tool_select')
 await pick('whistle_17');await draft('angle','28.5');await k.press('Enter');await state('rotate');await cycle('rotate');await shot('rotated')
 await pick('whistle_17');await draft('angle','-177.25');await k.press('ArrowDown');await state('angle boundary');await cycle('angle')
 await pick('whistle_17');await draft('rect_height','33.125');await k.press('Enter');await state('before keyboard')
 let path=[]
 for(let i=0;i<58;i++){
  await k.press('Tab');const a=await p.evaluate(()=>document.activeElement.id||document.activeElement.tagName);path.push(a);if(a==='tool_undo')break}
 log('tab path',path)
 if(path.at(-1)==='tool_undo'){
  for(const key of ['Enter','Space','Tab','Space','Enter','Escape']){await k.press(key);await state('toolbar '+key)}
  await pick('whistle_17');await k.press('ArrowRight');await state('after escape')
 }
 await shot('end');const f=await save('focus');await e.close();const r=await fresh(f,'whistle_17');await r.state('reopen');await r.pick('whistle_17');await r.k.press('ArrowDown');await r.state('resume')
 await r.click('se-text#sidepanel_handle');await r.settle();await r.shot('panel')
 log('layers',await r.p.evaluate(()=>[...document.querySelectorAll('[id*=layer], [id*=Layer]')].filter(z=>z.getBoundingClientRect().width).map(z=>[z.id,z.tagName,z.textContent.slice(0,60),z.shadowRoot?.innerHTML.replace(/<style[^>]*>[\s\S]*?<\/style>/g,'').slice(0,500)])))
})
