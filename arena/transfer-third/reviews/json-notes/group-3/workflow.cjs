const {Notes}=require('./notes.cjs')
const {wait}=require('./ui.cjs')
const {fs,file,path,shot}=require('./common.cjs')
class Workflow extends Notes{
 async download(name,work=false){
   const pending=this.p.waitForEvent('download',{timeout:4200}).catch(()=>null)
   await this.cmd(work?'匯出工作檔':'下載 JSON')
   const d=await pending;if(!d)throw Error('No download '+name)
   const dest=file(this.s+'-'+name+'.json')
   await d.saveAs(dest)
   this.log('download',d.suggestedFilename(),'=>',path.basename(dest))
   return dest
 }
 async search(){
   const search=this.p.getByRole('main').getByRole('textbox').first()
   const k=this.p.keyboard
   if(this.touch) await search.tap(); else await search.focus()
   await k.insertText('夜班手記');await k.press('End');await wait(500)
   this.log('search', (await this.p.getByRole('main').innerText()).replace(/\s+/g,' '))
   for(const i of [1,2]){
     await k.press('Enter');await wait(400)
     await this.snap('search-'+i)
     this.log('hits',await this.p.getByRole('row',{name:'title : 夜班手記',exact:true}).count())
   }
   await k.press('Control+a');await k.press('Backspace');await wait(510)
 }
 async history(){
   for(const [name,btn] of [['undo',/^復原|^Undo last action/],['redo',/^重做|^Redo \(/]]){
     await this.act(this.b(btn));await wait(240)
     this.log(name,(await this.p.getByRole('main').innerText()).replace(/\s+/g,' '))
     await this.snap(name)
   }
 }
 async checkTree(stage){
   this.log(stage,(await this.p.getByRole('main').innerText()).replace(/\s+/g,' '))
   await this.snap(stage)
 }
 async desktop(){
   await this.load()
   await this.download('raw-initial')
   await this.search();await this.expand();await this.change(4,7);await this.checkTree('seven')
   await this.history();await this.route()
   await this.expand();await this.checkTree('route')
   await this.select(7);await this.add();await this.note('西區留兩本');await this.snap('west2')
   await this.select(1);await this.add();await this.note('東區只展示');await this.snap('east')
   await this.go('西區');await this.snap('jump-west')
   await this.note('西區留三本')
   await this.go('東區');await this.snap('jump-east')
   await this.act(this.b('移除書籤'));await wait(250);await this.snap('removed')
   await this.download('raw-removed')
   await this.select(1);await this.add();await this.note('東區只展示');await this.snap('readded')
   await this.download('raw-edited')
   await this.go('西區');await this.snap('before-transfer')
   await this.download('work',true)
 }
 async receive(fname){
   await this.load(fname)
   await this.snap('received-first')
   this.log('receipt',await this.p.getByRole('complementary').ariaSnapshot())
 }
}
module.exports={Workflow}
