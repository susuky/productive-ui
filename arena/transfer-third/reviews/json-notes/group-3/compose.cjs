const {Edit}=require('./edit.cjs')
const {wait}=require('./ui.cjs')
class Compose extends Edit{
 async route(){
  await this.mode('Code')
  const p=this.p,k=p.keyboard
  if(this.touch){
    const box=await p.getByText('"route"',{exact:true}).first().boundingBox()
    await p.touchscreen.tap(box.x+box.width/2,box.y+5)
  }else await p.getByRole('textbox',{name:/^Cursor/}).focus()
  for(const step of ['Control+Home','ArrowDown','ArrowDown','Shift+End'])await k.press(step)
  await k.insertText('  "route": "冬日巡迴 📚",')
  await wait(190);this.log('edited route',(await p.getByRole('main').innerText()).slice(0,380))
  await this.mode('Tree')
  await this.p.getByText('冬日巡迴 📚',{exact:true}).first().waitFor()
 }
 async add(){
  await this.act(this.b(/^(加入|新增)書籤/))
  await wait(150)
 }
}
module.exports={Compose}
