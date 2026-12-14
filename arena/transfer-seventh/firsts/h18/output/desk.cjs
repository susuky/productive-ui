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
 for(const w of [1440]){
 let run=await begin(open,w)
 const {page:p,act,state,shot,phone,choose,paint,drag,picture,pixels,download}=run
 const stage=process.argv[2]||'journey'
 try{
 log('START',w,run.dims)
 await shot(stage+'-cold')
 await choose('input/fixtures/harbor-draft.json',!phone)
 await p.waitForFunction(()=>AppConfig.layers.length===2&&State.action_history_index===1)
 log('opened',await state())
 await paint()
 log('painted',await state())
 assert.equal((await state())[5],2)
 const ref=await picture()
 if(!phone){
  for(let i=0;i<110;i++){
   if(await p.evaluate(()=>document.activeElement.id==='proof-pin'))break
   await p.keyboard.press('Tab')
   log('tab',i,await p.evaluate(()=>document.activeElement.id||document.activeElement.tagName))
  }
  assert.equal(await p.evaluate(()=>document.activeElement.id),'proof-pin')
  await p.keyboard.press('Space')
 } else await act('#proof-pin')
 await p.waitForSelector('#proof-compare')
 await shot(stage+'-pinned')
 await paint(.64)
 const current=await picture()
 const snapshot=await state()
 log('paint again',snapshot)
 assert.notEqual(current===ref,true)
 assert.equal(snapshot[5],3)
 await act('#proof-compare')
 const box=await p.locator('#proof-paper').boundingBox()
 const handle=await p.locator('#proof-divider span').boundingBox()
 if(!phone){
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.locator('#proof-divider').getAttribute('aria-valuenow'),'121')
  await p.keyboard.press('Control+z')
 }
 await drag(handle.x+handle.width/2,handle.y+18,box.x+.31*box.width)
 const column=async()=>+(await p.locator('#proof-divider').getAttribute('aria-valuenow'))
 const col=await column()
 assert(Math.abs(col-74)<2)
 log('drag',box, col,phone?'touch':'mouse')
 await shot(stage+'-split')
 await act('button[data-view=before]')
 assert(await p.locator('#proof-paper canvas:last-child').isHidden())
 assert(await p.evaluate(x=>document.querySelector('#proof-paper canvas').toDataURL()===x,ref))
 await shot(stage+'-before')
 await act('button[data-view=after]')
 assert(await p.locator('#proof-paper canvas:first-child').isHidden())
 assert(await p.evaluate(x=>document.querySelector('#proof-paper canvas:last-child').toDataURL()===x,current))
 await shot(stage+'-after')
 await act('button[data-view=split]')
 assert.equal(await column(),col)
 const split=await download('#proof-export','proof')
 await pixels('downloaded split',split,ref,current,col)
 const portable=await download('#proof-save','transfer')
 const json=JSON.parse(fs.readFileSync(portable,'utf8'))
 log('proof',json.info.layer_active,json.proof.position,json.layers.length)
 assert.equal(json.proof.before,ref);assert.equal(json.proof.position,col/240)
 if(phone) await act('#proof-back')
 else await p.keyboard.press('Escape')
 await p.waitForSelector('#proof',{state:'hidden'})
 assert.deepEqual(await state(),snapshot);assert(await picture()===current)
 if(phone) await act('#undo_button')
 else await p.keyboard.press('Control+z')
 await p.waitForTimeout(100)
 log('undo',await state())
 assert(await picture()===ref)
 await act('#proof-compare')
 assert(await p.evaluate(x=>document.querySelector('#proof-paper canvas:last-child').toDataURL()===x,ref))
 await act('#proof-back')
 if(phone) await act('#redo_button')
 else await p.keyboard.press('Control+y')
 await p.waitForTimeout(100)
 assert(await picture()===current)
 log('redo',await state())
 if(phone) await act('#mobile_menu_button')
 await act('.visibility[data-id="3"]')
 await shot(stage+'-layers')
 const hidden=await picture()
 assert(hidden!==current)
 if(phone) await act('#mobile_menu_button')
 await act('#proof-compare')
 assert(await p.evaluate(x=>document.querySelector('#proof-paper canvas:last-child').toDataURL()===x,hidden))
 assert.equal(await column(),col)
 await act('#proof-back')
 if(phone)await act('#mobile_menu_button')
 await act('.visibility[data-id="3"]')
 await act('.layer_name[data-id="2"]')
 if(phone)await act('#mobile_menu_button')
 assert(await picture()===current)
 const selected=await state()
 log('show + select',selected)
 await act('#proof-compare')
 await act('#proof-replace')
 await shot(stage+'-replace')
 await act('#proof-cancel')
 assert(await p.evaluate(x=>document.querySelector('#proof-paper canvas').toDataURL()===x,ref))
 await act('#proof-back')
 assert.deepEqual(await state(),selected)
 await act('#main_menu_0_0');await act('#main_menu_1_5')
 await p.waitForSelector('[data-id=popup_ok]')
 await shot(stage+'-export')
 const native=await download('[data-id=popup_ok]','native')
 await pixels('native full PNG',native,ref,current,0)
 await act('#main_menu_0_0');await act('#main_menu_1_6')
 await p.waitForSelector('[data-id=popup_ok]')
 const plain=await download('[data-id=popup_ok]','native')
 const ordinary=JSON.parse(fs.readFileSync(plain,'utf8'));assert(!ordinary.proof);assert.equal(ordinary.info.layer_active,2)
 log('native save',ordinary.layers.map(i=>[i.type,i.id,i.visible]),'errors',run.errors,'external',run.outside)
 await run.ctx.close()
 run=await begin(open,w,true)
 await run.choose(plain,true)
 await run.page.waitForFunction(()=>AppConfig.WIDTH===240&&State.action_history_index>0)
 assert.equal((await run.state())[3],'harbor.png')
 await run.pixels('original editor reopen',await run.picture(),ref,current,0)
 await run.ctx.close()
 run=await begin(open,w)
 await run.choose(portable)
 await run.page.waitForSelector('#proof[open]')
 log('fresh',await run.state())
 assert.equal(await run.page.locator('#proof-divider').getAttribute('aria-valuenow'),String(col))
 const again=await run.download('#proof-export','reopened')
 await run.pixels('portable reopen',again,ref,current,col)
 await run.act('#proof-back')
 await run.paint(.8)
 let fresh=await run.picture()
 assert(fresh!==current)
 await run.act('#proof-compare')
 await run.shot(stage+'-fresh')
 const edited=await run.download('#proof-export','new-edit')
 await run.pixels('portable after edit',edited,ref,fresh,col)
 await run.act('#proof-replace')
 await run.act('#proof-yes')
 assert(await run.page.evaluate(x=>document.querySelector('#proof-paper canvas').toDataURL()===x,fresh))
 log('replace succeeded',w,run.errors,run.outside)
 log('PASS',w)
 }catch(e){log('FAIL',w,e.stack);await run.shot(stage+'-failure')}
 finally{await run.ctx.close()}
 }
})

