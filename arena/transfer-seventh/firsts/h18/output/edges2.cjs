const fs=require('node:fs'),assert=require('node:assert/strict')
const prefix='output/'+(process.argv[2]||'journey')+'-'
const log=console.log
const begin=async (open,w,original=false)=>{
 const b=await open(w,original)
 const {page:p,ctx,act,phone}=b
 p.setDefaultTimeout(7000)
 const cdp=phone?await ctx.newCDPSession(p):null
 const drag=async (x,y,to,dy=y)=>{
  if(phone) {
   const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1,force:.6}]})
   await touch('touchStart',x,y);await p.waitForTimeout(50)
   for(let i=1;i<=15;i++)await touch('touchMove',x+(to-x)*i/15,y+(dy-y)*i/15)
   await touch('touchEnd')
  }else{
   await p.mouse.move(x,y)
   await p.mouse.down()
   await p.mouse.move(to,dy,{steps:16});await p.mouse.up()
  }
  await p.waitForTimeout(100)
 }
 const choose=async(filename,native=false)=>{
  const wait=p.waitForEvent('filechooser')
  if(native) {
   if(phone) for(const s of ['#main_menu_0_0','#main_menu_1_2','#main_menu_2_0'])await act(s)
   else for(const k of ['Tab','Enter','ArrowDown','ArrowRight','Enter'])await p.keyboard.press(k)
  }else await act('#proof-open')
  await (await wait).setFiles(filename)
  await p.waitForTimeout(200)
 }
 const paint=async (offset=0.26)=>{
  const box=await p.locator('#canvas_minipaint').boundingBox()
  await drag(box.x+box.width*.1,box.y+box.height*offset,box.x+box.width*.9)
 }
 const download=async (selector,key)=>{
  const wait=p.waitForEvent('download')
  await act(selector)
  const d=await wait
  const file=prefix+w+'-'+key+'-'+d.suggestedFilename()
  await d.saveAs(file)
  return file
 }
 const picture=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL())
 const data=filename=>'data:image/png;base64,'+fs.readFileSync(filename).toString('base64')
 const pixels=async (name,file,a,b,col)=>{
  const outcome=await p.evaluate(async ([src,a,b,col])=>{
   const decode=async url=>{
    const im=new Image();im.src=url;await im.decode()
    const {width,height}=im,c=document.createElement('canvas')
    c.width=width;c.height=height
    const ctx=c.getContext('2d');ctx.drawImage(im,0,0)
    return {width,height,rgba:ctx.getImageData(0,0,width,height).data}
   }
   const [image,before,after]=await Promise.all([src,a,b].map(decode))
   const {width,height,rgba}=image
   let bad=0,changed=0
   for(let i=0;i<rgba.length;i+=4){
    const expected=((i/4)%width<col?before:after).rgba
    let error=false,diff=false
    for(let j=i;j<i+4;j++){
     if(rgba[j]!==expected[j])error=true
     if(before.rgba[j]!==after.rgba[j])diff=true
    }
    if(error)bad++
    if(diff)changed++
   }
   return {width,height,col,bad,changed}
  },[file.startsWith('data:')?file:data(file),a,b,col])
  log(name,outcome)
  assert.equal(outcome.width,240);assert.equal(outcome.height,160);assert.equal(outcome.bad,0)
  return outcome
 }
 return {...b,choose,paint,download,drag,picture,pixels}
}
require('./lab.cjs')(async open=>{
 for(const w of [390,320]){
 const {page:p,act,state,shot,phone,choose,paint,drag,picture,pixels,download,ctx}=await begin(open,w)
 try {
   await choose('input/fixtures/harbor.png',phone)
   await p.waitForFunction(()=>AppConfig.WIDTH===240&&State.action_history_index>0)
   if(phone){
    await act('#more-menus')
    await p.waitForTimeout(240);await shot('more2')
    await act('#more-menus')
    await act('#left_mobile_menu_button')
    await p.waitForTimeout(240);await shot('tools2')
   }else await act('#zoom_more')
   await act('#pencil')
   await p.waitForFunction(()=>AppConfig.TOOL.name==='pencil')
   await act('#proof-pin')
   const ref=await picture()
   await paint(.42)
   let edit=await picture()
   assert(edit!==ref)
   const snapshot=await state()
   await act('#proof-compare')
   await shot('pencil2')
   const box=await p.locator('#proof-paper').boundingBox()
   const col=async()=>+(await p.locator('#proof-divider').getAttribute('aria-valuenow'))
   if(!phone) {
     await p.keyboard.press('End');assert.equal(await col(),240)
     await p.keyboard.press('Home');assert.equal(await col(),0)
     await p.keyboard.press('Shift+ArrowRight');assert.equal(await col(),10)
     await p.keyboard.press('PageUp');assert.equal(await col(),34)
     await p.keyboard.press('Tab')
     log('mode focus',await p.evaluate(()=>document.activeElement.dataset.view))
     await p.keyboard.press('Space')
     assert.equal(await p.locator('#proof-frame').getAttribute('data-view'),'before')
     await p.keyboard.press('Tab');await p.keyboard.press('Enter')
   }
   await drag(box.x+box.width*.5,box.y+40,box.x+box.width+6)
   assert.equal(await col(),240)
   await drag(box.x+box.width,box.y+40,box.x-5)
   assert.equal(await col(),0)
   await drag(box.x+5,box.y+40,box.x+box.width*.81)
   const boundary=await col()
   assert(Math.abs(boundary-194)<=1)
   await p.waitForTimeout(250);const png=await download('#proof-export','edge')
   await pixels('81% '+w,png,ref,edit,boundary)
   await act('#proof-back')
   assert.deepEqual(snapshot,await state())
   await act('#undo_button');await p.waitForTimeout(80)
   assert(await picture()===ref)
   await act('#redo_button');await p.waitForTimeout(80)
   assert(await picture()===edit)
   fs.writeFileSync('output/incomplete-'+w+'.json','{"proof":{"before":"no"}}')
   await choose('output/incomplete-'+w+'.json')
   assert.deepEqual(await state(),snapshot)
   await act('#proof-compare')
   assert.equal(await col(),boundary)
   await act('#proof-back')
   await choose('output/full-'+w+'-transfer-harbor.proof.json',phone)
   await p.waitForSelector('#proof[open]')
   assert.equal(await col(),74)
   log('pass',w,snapshot)
 }catch(err){log('fail',w,err.stack);await shot('edges2-error')}
 finally{await ctx.close()}
 }
})
