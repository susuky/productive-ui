const run=require('./browser.cjs'), fs=require('node:fs'), assert=require('node:assert/strict')
const label=process.argv[2]||'run'
run(async ({open,width,log,mobile})=>{
 const results=[]
 const ok=(name,meta=true)=>{results.push({name,meta});log(name,meta)}
 const prefix='output/'+label+'-'+width
 let session=await open()
 async function shot(tag){await session.shot(label+'-'+tag)}
 const active=()=>session.p.evaluate(()=>document.activeElement.id)
 async function choose(path,initial=false) {
  const {hit,key,p}=session
  const file=p.waitForEvent('filechooser',{timeout:6000}).catch(()=>null)
  if(!mobile && initial){
   await key('Tab')
   assert.equal(await active(),'main_menu_0_0')
   await key('ArrowDown');await key('ArrowDown');await key('ArrowRight');await key('Enter')
  }else{
   await hit('#main_menu_0_0');await hit('#main_menu_1_2')
   if(initial)await shot('open')
   await hit('#main_menu_2_0')
  }
  const f=await file; assert.ok(f,'file picker opened')
  await f.setFiles(path)
  await p.waitForTimeout(400)
 }
 async function json(){return session.p.evaluate(()=>JSON.parse(FileSave.export_as_json()))}
 async function download(action,suffix) {
  const dl=session.p.waitForEvent('download',{timeout:6200}).catch(()=>null)
  await action()
  const file=await dl
  assert.ok(file,'download '+suffix)
  const path=prefix+'-'+suffix
  await file.saveAs(path)
  ok('Downloaded '+file.suggestedFilename(),fs.statSync(path).size)
  return path
 }
 const snap=async ()=>({state:await session.state(),project:await json()})
 const getCanvas=async ()=>session.p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL())
 async function comparePixels(src,before,after,px) {
  const counts=await session.p.evaluate(async ([src,before,after,px])=>{
   async function load(url) {
    const img=new Image();img.src=url;await img.decode()
    const c=document.createElement('canvas')
    c.width=img.width;c.height=img.height
    const ctx=c.getContext('2d')
    ctx.drawImage(img,0,0)
    return {w:c.width,h:c.height,data:ctx.getImageData(0,0,c.width,c.height).data}
   }
   const b=await load(before),a=await load(after),s=await load(src)
   if(a.w!==s.w||a.h!==s.h)throw Error('Wrong dimensions '+s.w+' x '+s.h)
   let diff=0,changes=0
   for(let i=0;i<s.data.length;i++) {
    const expected=Math.floor(i/4)%a.w<px ? b.data[i]:a.data[i]
    if(s.data[i]!==expected)diff++
    if(b.data[i]!==a.data[i])changes++
   }
   return {size:[s.w,s.h],px,diff,changes}
  },[src,before,after,px])
  assert.equal(counts.diff,0,JSON.stringify(counts))
  return counts
 }
 const image=async()=>session.p.evaluate(()=>document.querySelector('#proof-image').toDataURL())
 const png=path=>'data:image/png;base64,'+fs.readFileSync(path).toString('base64')
 async function editorMenu(idx) {await session.hit('#main_menu_0_0');await session.hit('#main_menu_1_'+idx)}
 async function editCmd(idx) {await session.hit('#main_menu_0_1');await session.hit('#main_menu_1_'+idx);await session.p.waitForTimeout(120)}
 async function toggleLayer(id) {
  const {hit,p}=session
  if(mobile) {await hit('#mobile_menu_button');await p.waitForTimeout(250)}
  await hit('#layers .visibility[data-id="'+id+'"]')
  await p.waitForTimeout(120)
  await shot('layers')
  if(mobile) {await hit('#mobile_menu_button');await p.waitForTimeout(250)}
 }
 async function checkView(before,after,cut,tag){
  const {hit,p}=session
  const old=await snap()
  await hit('#open-proof')
  await p.waitForTimeout(40)
  ok(tag+' split',await comparePixels(await image(),before,after,cut))
  await hit('[data-view="before"]')
  ok(tag+' before',await comparePixels(await image(),before,after,old.state.size[0]))
  await hit('[data-view="after"]')
  ok(tag+' after',await comparePixels(await image(),before,after,0))
  await hit('#back-editor')
  assert.deepEqual(await snap(),old)
 }
 try {
  await shot('first')
  await choose('input/fixtures/harbor-draft.json',true)
  const {p,hit,key,drag}=session
  const loaded=await snap()
  assert.equal(loaded.state.layers.length,2)
  ok('Opened draft',loaded.state)
  const before=await getCanvas()
  await hit('#pin-before')
  assert.deepEqual(await snap(),loaded)
  await shot('pinned')
  await drag('#canvas_minipaint',.06,.93,.22)
  const edited=await snap()
  const after=await getCanvas()
  assert.notEqual(after,before)
  ok('Painted new layer',edited.state)
  await shot('edited')
  await hit('#open-proof')
  await p.waitForTimeout(80)
  await shot('split')
  assert.equal(await active(),'proof-slider')
  assert.equal(await p.evaluate(()=>{const slider=document.querySelector('#proof-slider');const r=slider.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('#proof-slider')===slider}),true)
  ok('Divider grip is topmost target at image center')
  ok('Pinned edit captured',await comparePixels(await image(),before,after,120))
  await drag('#proof-image',.5,.31)
  await shot('dragged')
  let cut=Math.round(await p.locator('#proof-slider').getAttribute('aria-valuenow')*2.4)
  assert.ok(Math.abs(cut-74)<2,'drag to 31% was at '+cut)
  if(!mobile){
   await key('ArrowRight');cut++
   ok('Keyboard +1 px',await comparePixels(await image(),before,after,cut))
   await key('Home');ok('First pixel',await comparePixels(await image(),before,after,0))
   await key('End');ok('Last pixel',await comparePixels(await image(),before,after,240))
   await drag('#proof-image',.97,.31);cut=74
  }
  await hit('[data-view="before"]')
  await shot('before')
  ok('Before',await comparePixels(await image(),before,after,240))
  await hit('[data-view="after"]')
  await shot('after')
  ok('After',await comparePixels(await image(),before,after,0))
  await hit('[data-view="split"]')
  const splitFile=await download(()=>hit('#proof-export'),'split.png')
  ok('PNG split pixels',await comparePixels(png(splitFile),before,after,cut))
  const portable=await download(()=>hit('#proof-project'),'comparison.json')
  await shot('saved')
  await (mobile?hit('#back-editor'):key('Escape'))
  await p.waitForTimeout(100)
  assert.deepEqual(await snap(),edited)
  ok('Preserved document + history + tool + active layer + canvas position')
  if(mobile)await editCmd(0);else await key('Control+z')
  await p.waitForTimeout(70)
  await checkView(before,before,cut,'Undo')
  if(mobile)await editCmd(1);else await key('Control+y')
  await p.waitForTimeout(70)
  await checkView(before,after,cut,'Redo')
  await toggleLayer(3)
  const hidden=await getCanvas()
  assert.notEqual(after,hidden)
  await checkView(before,hidden,cut,'Hide layer')
  await toggleLayer(3)
  await checkView(before,after,cut,'Show layer')
  await editorMenu(5)
  await shot('native-export')
  const exportPath=await download(()=>hit('#popups button:has-text("Ok")'),'full.png')
  ok('Native export pixels',await comparePixels(png(exportPath),before,after,0))
  const beforeSave=await json()
  await editorMenu(6)
  await shot('native-save')
  const native=await download(()=>hit('#popups button:has-text("Ok")'),'native.json')
  assert.deepEqual(JSON.parse(fs.readFileSync(native)),beforeSave)
  ok('Native JSON unchanged')
  await session.ctx.close()
  session=await open()
  await choose(portable,true)
  assert.deepEqual(await json(),edited.project)
  await checkView(before,after,cut,'Fresh browser')
  await session.drag('#canvas_minipaint',.12,.85,.8)
  const revised=await getCanvas()
  assert.notEqual(after,revised)
  await checkView(before,revised,cut,'New edit')
  await session.hit('#open-proof')
  await shot('restored')
  await session.hit('#replace-before')
  await session.hit('#proof-cancel')
  await session.hit('#replace-before')
  await session.hit('#proof-accept')
  ok('Replaced pin',await comparePixels(await image(),revised,revised,cut))
  await session.hit('#back-editor')
  await session.ctx.close()
  session=await open('stock')
  await choose(native,true)
  assert.deepEqual(await json(),beforeSave)
  ok('Ordinary miniPaint reopened native JSON')
  await choose(portable)
  assert.deepEqual(await json(),edited.project)
  ok('Ordinary miniPaint reopened comparison JSON')
  await session.ctx.close()
  session=await open()
  await choose('input/fixtures/harbor.png',true)
  assert.deepEqual((await session.state()).size,[240,160])
  ok('Raw PNG open',await comparePixels(await getCanvas(),png('input/fixtures/harbor.png'),png('input/fixtures/harbor.png'),0))
  await session.hit('#pin-before')
  await session.drag('#canvas_minipaint',.11,.88,.37)
  await checkView(png('input/fixtures/harbor.png'),await getCanvas(),120,'PNG paint')
  fs.writeFileSync(prefix+'-bad.json','{"oops":null}')
  const intact=await snap()
  await choose(prefix+'-bad.json')
  await shot('invalid')
  assert.deepEqual(await snap(),intact)
  ok('Bad JSON retained work')
  await session.ctx.close()
  ok('ALL PASSED')
 }catch(e){
  ok('FAILED',e.stack)
  try{await shot('failed');log(await session.state())}catch{}
  process.exitCode=1
 }finally{
  fs.writeFileSync(prefix+'.json',JSON.stringify(results,null,2))
 }
})
