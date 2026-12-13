const {fs,path,file,root,target,open,close,shot}=require('./common.cjs')
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
class UI{
 constructor(page,alias,size,folder){
  this.p=page; this.alias=alias; this.sz=size; this.touch=size[0]<800
  this.key=alias+'-'+size.join('x'); this.s=folder+'/'+this.key
  this.logfile=file(this.s+'.log')
  this.log('opened',new Date().toISOString())
  page.on('dialog',async d=>{this.log('confirm',d.message());await d.accept()})
 }
 log(...args){fs.appendFileSync(this.logfile,args.join(' ')+'\n')}
 async summary(){
  const x=await this.p.locator('body').ariaSnapshot()
  return x.split(/.*- table:\n/)[0].slice(0,1300)+'\n'+x.substring(x.lastIndexOf('- complementary'))
 }
 async snap(name){
  await shot(this.p,this.s+'-'+name)
  this.log(name,await this.summary())
 }
 async act(loc){
  const el=loc.first()
  this.log(this.touch?'tap':'Enter',String(loc))
  if(this.touch) await el.tap()
  else {await el.focus();await this.p.keyboard.press('Enter')}
  await wait(90)
 }
 b(name){return button(this.p,name)}
 async cmd(name){
  if(this.touch&&!await this.b(name).first().isVisible()){
    const menu=name.includes('JSON')?'JSON':'工作檔'
    await this.act(this.b(menu))
    this.log('menu', (await this.summary()).split('- main')[0])
  }
  await this.act(this.b(name))
 }
 async load(fname=target){
  const promise=this.p.waitForEvent('filechooser',{timeout:4500}).catch(()=>null)
  await this.cmd(fname===target?'載入 JSON':'匯入工作檔')
  const chooser=await promise;if(!chooser) throw Error('missing file chooser')
  await chooser.setFiles(fname)
  this.log('chosen',path.basename(fname));await wait(470)
 }
 async fail(e){this.log(String(e.stack));console.log(this.key,String(e.message).slice(0,250));await this.snap('stopped')}
}
module.exports={UI,wait,button}
