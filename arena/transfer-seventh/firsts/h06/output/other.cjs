const assert=require('node:assert/strict')
require('./browser.cjs')(async ({open,mobile,width,log})=>{
 const {p,hit,key,state,drag,shot}=await open()
 const active=()=>p.evaluate(()=>document.activeElement.id)
 const snap=async()=>({data:await p.evaluate(()=>FileSave.export_as_json()),state:await state()})
 const until=async id=>{
  const path=[]
  for(let i=0;i<44;i++){
   path.push(await active())
   if(await active()===id){log('Keyboard path',path);return}
   await key('Shift+Tab')
  }
  throw Error('Did not reach '+id+' from '+path.join(','))
 }
 const file=p.waitForEvent('filechooser')
 if(mobile){
  await hit('#main_menu_0_0')
  await hit('#main_menu_1_2')
  await hit('#main_menu_2_0')
 }else{
  await key('Tab');await key('ArrowDown');await key('ArrowDown');await key('ArrowRight');await key('Enter')
 }
 await (await file).setFiles('site/images/manifest/192x192.png')
 await p.waitForFunction(()=>AppConfig.WIDTH===192)
 await p.waitForTimeout(100)
 await drag('#canvas_minipaint',.2,.79,.18)
 const mid=await snap()
 const pinned=await p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL())
 if(mobile)await hit('#pin-before')
 else {await until('pin-before');await key('Space')}
 await p.waitForTimeout(50)
 assert.deepEqual(await snap(),mid)
 await drag('#canvas_minipaint',.2,.8,.69)
 if(mobile) {await hit('#left_mobile_menu_button');await p.waitForTimeout(250);await shot('other-tools')}
 await hit('#pencil')
 if(mobile) {await hit('#left_mobile_menu_button');await p.waitForTimeout(250)}
 await drag('#canvas_minipaint',.09,.9,.35)
 if(mobile) {await hit('#mobile_menu_button');await p.waitForTimeout(250)}
 await hit('#layers button.layer_name[data-id="2"]')
 if(mobile) {await hit('#mobile_menu_button');await p.waitForTimeout(250)}
 const saved=await snap()
 assert.equal(saved.state.tool,'pencil');assert.equal(saved.state.active,2)
 log('Selected initial raster and pencil',saved.state)
 if(mobile) await hit('#open-proof')
 else {
  await until('open-proof')
  await key('Enter')
 }
 assert.equal(await active(),'proof-slider')
 await p.waitForTimeout(80)
 await drag('#proof-image',.5,.725)
 await shot('other-split')
 const px=await p.locator('#proof-slider').getAttribute('aria-valuenow')
 log('Split',px)
 assert.ok(Math.abs(+px-72.5)<1)
 await hit('[data-view="before"]')
 assert.equal(await p.evaluate(()=>document.querySelector('#proof-image').toDataURL()),pinned)
 await hit('[data-view="split"]')
 if(mobile)await hit('#back-editor')
 else {await key('Escape');assert.equal(await active(),'open-proof')}
 assert.deepEqual(await snap(),saved)
 await shot('other-return')
 log('PASS: retained most recent user pin, nondefault tool, selected image and brush history')
})
