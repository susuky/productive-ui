const {UI,wait}=require('./ui.cjs')
class Edit extends UI{
 async expand(){
  await this.act(this.b(/^全部展開|^Expand all fields/))
  await wait(220)
 }
 row(n){return this.p.getByRole('row',{name:'copies : '+n,exact:true})}
 value(n){return this.row(n).getByText(String(n),{exact:true})}
 async select(n){
  const loc=this.value(n)
  this.log('select',n,String(loc))
  if(this.touch)await loc.tap()
  else {await loc.focus();await this.p.keyboard.press('End')}
  await wait(210)
  this.log('selected',await this.p.getByRole('complementary').innerText())
 }
 async change(a,b){
  await this.select(a)
  const k=this.p.keyboard
  await k.press('Home');await k.press('Shift+End');await k.insertText(String(b))
  await k.press('Tab')
  await wait(400)
  this.log('edited',a,'=>',b,await this.p.getByRole('main').innerText().then(s=>s.replace(/\s+/g,' ')))
  await this.value(b).waitFor({state:'visible'})
 }
 async mode(m){
  await this.act(this.b(m==='Code'?'Tree ▾':'Code ▾'))
  await this.act(this.b(m));await wait(280)
 }
}
module.exports={Edit}
