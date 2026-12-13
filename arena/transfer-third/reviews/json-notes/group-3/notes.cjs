const {Compose}=require('./compose.cjs')
const {wait}=require('./ui.cjs')
const {shot}=require('./common.cjs')
class Notes extends Compose{
 async act(loc){
  if(this.alias==='V19'&&this.sz[0]===320&&String(loc).includes('Code ▾')){
    this.log('tap visible left of Code (center covered by powered by ace)')
    await loc.first().tap({position:{x:10,y:11}});await wait(120)
  }else return super.act(loc)
 }
 noteBox(){return this.p.getByRole('complementary').getByRole('textbox',{name:/筆記/}).first()}
 async note(s){
  const n=this.noteBox(),k=this.p.keyboard
  if(this.touch)await n.tap();else await n.focus()
  await k.press('Control+a');await k.insertText(s)
  await wait(350)
  this.log('note',await n.ariaSnapshot())
 }
 async go(side){
  if(this.touch)await this.act(this.b(/^書籤\s*[0-9]+/))
  const list=await this.p.getByRole('complementary').ariaSnapshot()
  this.log('bookmarks',list)
  const loc=this.b(new RegExp(side+'.*夜班手記.*(西區留|東區只|西區已)'))
  this.log('go',side)
  await this.act(await loc.count()?loc.last():this.b(new RegExp(side+'.*夜班手記')).last())
  await wait(480);this.log('arrived',await this.p.getByRole('complementary').ariaSnapshot())
 }
 async bookmarks(){
  await this.expand();await this.select(7);await this.add();await this.note('西區留兩本')
  await this.select(1);await this.add();await this.note('東區只展示')
  await this.go('西區');await this.note('西區留三本')
 }
}
module.exports={Notes}
