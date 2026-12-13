const {fs,path,dir,entries,sizes,wait,input,save,start,open,aria,shot}=require('./base.cjs')
const {btn,tap,imp}=require('./discover.cjs')
async function receive(p,f){
 await imp(p,f)
 const confirm=p.getByRole('dialog').getByRole('button',{name:/匯入|確認/})
 if(await confirm.count()){await tap(p,confirm);await wait(p,470)}
}
async function edit(p,a){
 if(!await p.getByRole('textbox').count()){
  let l=btn(p,/^04 A-12，/).first()
  await tap(p,l);await wait(p,380)
 }
}
module.exports={receive,edit}
if(require.main===module)start(async b=>{
 for(let {alias:a} of entries){
  let p=await open(b,a,sizes[4])
  await receive(p)
  await shot(p,'explore/'+a+'-small')
  if(a==='V31') console.log(await aria(p))
  try{await edit(p,a)}catch(e){console.log(e.message)}
  await shot(p,'explore/'+a+'-record')
  console.log(a,(await aria(p)).split('\n').filter(x=>/box|完成|備註|刪除|返回|編輯|儲存|座標|名稱|取消| X | Y |關閉|清單|移除|spinbutton/.test(x)&&!/^.*[0-9]{2} (\S+)/.test(x)).join('\n'))
  await p.context().close()
 }
})
