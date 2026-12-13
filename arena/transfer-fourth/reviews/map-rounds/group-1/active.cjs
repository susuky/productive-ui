const {btn,record,use}=require('./actions.cjs')
const {snap}=require('./base.cjs')
const row=(x,k,edit=true)=>btn(x,x.a==='V23'?new RegExp(edit?'^編輯 '+k+' 號':'^'+k+' (入口|A-12|茶水台|講台|備用燈)'):x.a==='V32'?new RegExp('^開啟巡點 '+k+' '):new RegExp('^0'+k+' .* (西側|東側|電源|共用|已固定|已複查|補 3|字幕|晚場)'))
const enter=async (x,k=4,edit=true)=>{
 await use(x,row(x,k,edit),'record-'+k)
 await x.p.waitForTimeout(300)
}
module.exports=async x=>{await enter(x);await snap(x.p,x.d+'/editor',140)}
module.exports.row=row;module.exports.enter=enter
