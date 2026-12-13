const {sample,delay}=require('./common.cjs')
const note='已到場，2 人\n請備字幕', revised='已到場，3 人\n已備字幕'
const notes=u=>u.role('textbox','備註')
const row=(u,ticket)=>u.btn(new RegExp('^開啟 .*'+ticket))
const search=u=>u.p.getByRole('searchbox')
const undo=u=>u.btn(/^復原/)
const files=u=>u.btn(/^(活動交接|活動檔案|檔案|交班)/)
const save=u=>u.btn(/^儲存(變更)?$/)
const check=u=>u.alias==='V19'?u.role('radio','已報到'):u.role('checkbox','已報到')
async function change(u,n,flag=true){
 const t=check(u)
 const before={checkedIn:await t.isChecked(),notes:await notes(u).inputValue()}
 u.log('editor-before',before)
 if(flag!==before.checkedIn){
   if(u.alias==='V19'&&!u.mobile){await u.tab(u.role('radio',flag?'未報到':'已報到'));await u.press(flag?'ArrowRight':'ArrowLeft')}
   else await u.act(u.alias==='V19'&&!flag?u.role('radio','未報到'):t,'Space')
 }
 await u.enter(notes(u),n)
 if(await t.isChecked()!==flag)throw Error('check-in state')
 u.log('editor-save',{checkedIn:await t.isChecked(),notes:await notes(u).inputValue()})
 await u.act(save(u))
}
async function open(u,ticket){
 await u.act(row(u,ticket))
 await u.settle(220)
 await notes(u).waitFor()
 u.log('open',{ticket,notes:await notes(u).inputValue(),checkedIn:await check(u).isChecked(),...await u.state()})
}
async function short(u){
 await u.shot('initial')
 await u.file(u.btn('匯入活動'))
 await u.shot('sample-received-first')
 if(u.mobile)await open(u,'C111')
 await u.shot('before')
 await change(u,note)
 await u.settle(320)
 await u.shot('active')
}
module.exports={note,revised,notes,row,search,undo,files,save,check,change,open,short}
