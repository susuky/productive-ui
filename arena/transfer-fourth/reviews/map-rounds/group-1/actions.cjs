const {fs,path,save,log,settle,aria,snap,sample}=require('./base.cjs')
const btn=(x,name)=>x.p.getByRole('button',{name,exact:typeof name==='string'}).first()
const record=(x,o)=>log(x.d+'/actions.jsonl',{utc:new Date().toISOString(),...o})
const visibleFocus=async p=>p.locator(':focus').ariaSnapshot({timeout:300}).catch(()=>'none')
const use=async (x,l,label)=>{
 const {p,i}=x
 const box=await l.boundingBox({timeout:2200})
 record(x,{action:i?'tap':'keyboard',label,box})
 if(i){await l.tap();return}
 for(let n=0;n<45;n++){
  if(await l.and(p.locator(':focus')).count()){
   await p.keyboard.press('Enter');record(x,{label,tabs:n});return
  }
  await p.keyboard.press('Tab')
 }
 record(x,{label,retry:'pointer after 45 tabs'});await l.click()
}
const start=async (x,from=sample,file='imported')=>{
 const {p,d}=x,chooser=p.waitForEvent('filechooser',{timeout:5000}).catch(()=>null)
 await use(x,btn(x,/^匯入/),'import')
 const f=await chooser
 if(!f)throw Error('file chooser missing')
 await f.setFiles(from);await snap(p,d+'/'+file,550)
}
module.exports={btn,record,visibleFocus,use,start}
