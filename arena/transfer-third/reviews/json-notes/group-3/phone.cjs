const {entries,sizes,open,run,close,fs,file,path}=require('./common.cjs')
const {Workflow}=require('./workflow.cjs')
const {wait}=require('./ui.cjs')
const folder=process.env.STAGE||'receive', from=process.env.FROM||'desktop'
fs.mkdirSync(file(folder),{recursive:true})
class Phone extends Workflow{
 async phone(src){
   await this.receive(src)
   await this.go('東區');await this.snap('jump-east')
   await this.go('西區');await this.snap('jump-west')
   await this.change(7,8);await this.checkTree('eight')
   if(!await this.noteBox().isVisible())await this.go('西區')
   await this.note('西區已取一本');await this.snap('updated')
   await this.download('back',true)
   if(this.sz[0]===320&&this.sz[1]===480){
    await this.history()
    await this.search()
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
   const u=new Phone(p,alias,size,folder)
   try{await u.phone(file(from+'/'+alias+'-1440x900-work.json'));console.log(u.key,'phone done')}
   catch(e){await u.fail(e)}
   finally{await close(p)}
  }))
  const exported=file(folder+'/'+alias+'-320x480-back.json')
  if(!fs.existsSync(exported))continue
  const p=await open(browser,alias,sizes[0])
  const u=new Phone(p,alias,sizes[0],folder)
  try{await u.desktopBack(exported);console.log(u.key,'desktop-back done')}
  catch(e){await u.fail(e)}
  finally{await close(p)}
 }
})
