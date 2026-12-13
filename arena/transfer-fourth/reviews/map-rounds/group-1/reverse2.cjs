const {btn,record,use}=require('./actions.cjs')
const {snap,aria,save}=require('./base.cjs')
const {enter}=require('./active.cjs')
const {tap,out}=require('./transfer2.cjs')
module.exports=async x=>{
 const {p,d,a}=x
 await out(x,'added')
 await enter(x,2)
 await snap(p,d+'/east',120)
 await use(x,btn(x,/^刪除/),'delete-east')
 await snap(p,d+'/remove-first',180)
 const labels=await aria(p)
 if(!labels.match(/button "(復原|還原|撤銷|復原刪除|回復|取消刪除)/)){
  const c=p.getByRole('button',{name:/^(刪除|確定刪除|確認刪除|刪除巡點)$/}).last()
  if(await c.count())await tap(x,c,'confirm-delete')
 }
 await snap(p,d+'/removed',140)
 const undo=btn(x,/復原|還原|撤銷|回復|取消刪除|Undo/)
 await tap(x,undo,'undo-east')
 await snap(p,d+'/undo',700)
 await out(x,'undo')
 await out(x,'all','csv')
}
