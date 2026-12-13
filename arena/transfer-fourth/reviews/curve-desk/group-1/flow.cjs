const {path,fs,save,inputs}=require('./base.cjs'),controls=require("./interact.cjs")
function flow(x){
const {p,sz,dir,record,alias,wait,phone,snap}=x,c=controls(x),{trigger,B,D,R,files}=c
async function download(kind,tag=kind){
let button
if(kind==='work'){button=B("儲存工作檔")}
else if(kind==='chart')button=B("匯出圖表")
else if(alias==='V02'||alias==='V24'){
await trigger(B(/^匯出( CSV|結果)?$/).first(),"show export menu")
button=kind==='standards'?B(/^標準品(資料| CSV)/):B(/^未知樣本結果/)
}else button=kind==='standards'?B("匯出標準品 CSV"):B(/匯出(未知樣本)?結果 CSV/).first()
let event=p.waitForEvent('download',{timeout:7000}).catch(()=>null)
await trigger(button,"download "+tag);let d=await event
if(!d)throw Error('download failed '+tag)
const out=dir+"/native/"+tag+"/"+d.suggestedFilename()
await d.saveAs(out);record("download",{kind,tag,out});console.log("downloaded",out)
await wait(130)
if(await D.isVisible())await trigger(B("關閉",D),"close export menu")
return path.resolve(out)
}
async function reverse(tag){
let l=B(/^復原/).first();record('undo-control',await l.ariaSnapshot());await trigger(l,'undo '+tag);await wait(300)
return await snap(tag)
}
async function chooseFile(work){
if(!await B(/^開啟工作檔/).count())await trigger(B(/檔案$|檔案選單|^範例分析$|^standards$/).first(),'file menu')
if(alias==='V02'||alias==='V24'){await trigger(B(/^開啟工作檔/).first(),'open file dialog');await files(B(alias==='V02'?'選取 JSON 工作檔':'工作檔 (.calibra.json)'),work)}else await files(B(/^開啟工作檔/).first(),work)
await wait(320)
if(await D.isVisible()){record("pending-confirm",await D.ariaSnapshot())
let confirm=B(/^(確認開啟|取代|確定|開啟|載入|繼續|確認)/,D).last();if(!await confirm.count())throw Error('confirm needed '+await D.innerText());await trigger(confirm,'confirm opening work')}
await wait(700);let received=await snap('received-first');if(await D.isVisible())throw Error('work dialog '+await D.innerText())
record('received-values',{correctFit:received.includes('0.0206'),correctS3:received.includes("0.76"),correctU01:received.includes("19.417476")});return received}
async function newAnalysis(){
if(!await B("新增分析").count())await trigger(B(/檔案$|檔案選單/).first(),'file menu')
await trigger(B(/^新增(空白)?分析/).first(),'new blank')
await wait(170)
if(await D.isVisible()){record('new-confirm',await D.ariaSnapshot());await trigger(B(/^(確定|建立|空白分析|新增|取代|確認)/,D).last(),'blank confirmation')}
await wait(350);await snap('empty')
}
return {...c,download,reverse,chooseFile,newAnalysis}
}
module.exports=flow
