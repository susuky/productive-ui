const {entries,sizes,open,run,close,fs,file,path}=require('./common.cjs')
const {Workflow}=require('./workflow.cjs')
const {wait}=require('./ui.cjs')
const folder=process.env.STAGE||'retry',from=process.env.FROM||'desktop'
fs.mkdirSync(file(folder),{recursive:true})
class Retry extends Workflow{
 async valueEdit(){
   const v=this.value(7),k=this.p.keyboard
   await v.tap({position:{x:7,y:11}})
   await wait(260);await this.snap('digit')
   await k.press('Control+a');await this.snap('selection')
   await k.insertText('8');await this.snap('typed')
   if(!await this.value(8).isVisible()){
    this.log('first tap did not edit, tap same value a second time')
    await v.tap({position:{x:7,y:11}})
    await wait(160)
    await k.press('Control+a');await this.snap('selection-second')
    await k.insertText('8');await this.snap('typed-second')
   }
   if(!await this.value(8).isVisible()){
    this.log('use native Tab path seen from row menu to field to value')
    await k.press('Tab');await this.snap('tab-one')
    await k.press('Tab');await this.snap('tab-two')
    await k.press('Control+a');await k.insertText('8');await this.snap('typed-third')
   }
   await k.press('Tab');await wait(450);await this.snap('tab')
   await this.value(8).waitFor()
 }
 async history(){
   const undo=this.b(/^復原|^Undo last action/),redo=this.b(/^重做|^Redo \(/)
   await this.snap('toolbar');await this.act(undo);await wait(350);await this.checkTree('undo')
   if(await redo.first().isDisabled()&&await undo.first().isEnabled()){
     this.log('tap undo again after layout change')
     await this.act(undo);await wait(350);await this.checkTree('undo-again')
   }
   await this.act(redo);await wait(350);await this.checkTree('redo')
 }
 async phone(src){
   await this.receive(src)
   await this.go('東區');await this.snap('jump-east')
   await this.go('西區');await this.snap('jump-west')
   if(this.alias==='V19')await this.valueEdit();else await this.change(7,8)
   await this.checkTree('eight')
   if(!await this.noteBox().isVisible())await this.go('西區')
   await this.note('西區已取一本');await this.snap('updated')
   await this.download('back',true)
   if(this.sz[0]===320&&this.sz[1]===480){
    await this.history()
    await this.search()
    await this.snap('search-focused')
    await this.p.getByRole('banner').tap({position:{x:2,y:2}})
    await wait(450);await this.snap('search-blurred')
    await this.mode('Code');await this.snap('code')
    await this.mode('Tree');await this.snap('tree')
   }
 }
 async desktopBack(src){
   await this.receive(src)
   await this.go('東區');await this.snap('jump-east')
   await this.go('西區');await this.snap('jump-west')
   await this.download('raw-final')
 }
}
run(async browser=>{
 for(const {alias} of entries) {
  if(process.env.ONLY&&!process.env.ONLY.includes(alias)) continue
  await Promise.all(sizes.slice(1).map(async size=>{
   if(process.env.SIZE&&!process.env.SIZE.includes(size.join('x')))return
   const p=await open(browser,alias,size)
   const u=new Retry(p,alias,size,folder)
   try{await u.phone(file(from+'/'+alias+'-1440x900-work.json'));console.log(u.key,'phone done')}
   catch(e){await u.fail(e)}
   finally{await close(p)}
  }))
  const exported=file(folder+'/'+alias+'-320x480-back.json')
  if(!fs.existsSync(exported))continue
  const p=await open(browser,alias,sizes[0])
  const u=new Retry(p,alias,sizes[0],folder)
  try{await u.desktopBack(exported);console.log(u.key,'desktop-back done')}
  catch(e){await u.fail(e)}
  finally{await close(p)}
 }
})
