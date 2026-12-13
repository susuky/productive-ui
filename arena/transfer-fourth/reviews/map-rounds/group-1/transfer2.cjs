const {btn,record,use}=require('./actions.cjs')
const {snap,aria,save,fs,path}=require('./base.cjs')
const tap=async (x,l,label)=>{
 const b=await l.boundingBox()
 record(x,{label,action:x.i?'tap':'click',box:b})
 await (x.i?l.tap():l.click())
}
const out=async (x,label,ext='json')=>{
 const {p,d,a,i}=x
 if(['V16','V23'].includes(a)){
  await tap(x,btn(x,a==='V16'?'匯出':/^匯出交接檔或/),'menu-'+label)
  await p.waitForTimeout(150)
 }
 const target=btn(x,ext==='json'&&a==='V16'?'匯出交接檔 JSON':ext==='csv'?/^(匯出全部巡點 CSV|匯出 CSV|CSV)$/:/^(匯出交接檔 JSON|下載交接檔 JSON|匯出交接檔|匯出)$/)
 const picker=p.waitForEvent('download',{timeout:4800}).catch(()=>null)
 await tap(x,target,'download-'+label)
 const z=await picker
 if(!z)throw Error('no download '+label)
 const file=d+'/downloads/'+label+'.'+ext
 await z.saveAs(file);record(x,{label,download:file,nativeName:z.suggestedFilename()})
 await p.waitForTimeout(200)
 return path.resolve(file)
}
module.exports={tap,out}
