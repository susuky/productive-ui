const {btn,record,use}=require('./actions.cjs')
const {snap,aria}=require('./base.cjs')
const {edit,lamp}=require('./edit.cjs')
const map=x=>x.p.getByRole('region',{name:/^(展館地圖|場地地圖)$/}).first()
const choose=async x=>{
 const {p,d}=x
 const r=await map(x).boundingBox(),xy=[Math.round(r.x+r.width*.35),Math.round(r.y+r.height*.70)]
 record(x,{action:'map-add',xy})
 await p.mouse.click(...xy)
 await snap(p,d+'/position')
 if(!await p.getByRole('textbox',{name:/名稱/}).count()){
  await use(x,btn(x,/新增巡點/),'start-add');await snap(p,d+'/add-mode')
  if(!await p.getByRole('textbox',{name:/名稱/}).count()){await p.mouse.click(...xy);await snap(p,d+'/choose-again')}
 }
 await edit(x,lamp,'lamp')
}
module.exports=async x=>{
 const {p,d,a}=x
 if(['V16','V23'].includes(a)){
  await use(x,btn(x,/^匯出/),'look at formats')
  await snap(p,d+'/formats',150)
  await p.keyboard.press('Escape')
  await p.waitForTimeout(280)
 }
 await choose(x)
}
module.exports.choose=choose
module.exports.map=map
