const {main,start,save,aria,form,spec,path,out,fs}=require('./base.cjs')
main(async (b,id)=>{
 const {p,c}=await start(b,id)
 const records={}
 for(const [kind,get] of [['edit',()=>p.getByRole("button",{name:/^(Edit )?Deep blue/}).first()],['add',()=>p.locator("button#add,button#addMixture").first()],['remove',()=>p.getByRole('button',{name:/^Remove/}).first()]]){
   const l=get()
   if(!await l.count())continue
   await l.click()
   await p.waitForTimeout(90)
   const acc=await aria(p)
   const fs=await p.locator('dialog:visible input:visible,dialog:visible textarea:visible,dialog:visible button:visible').evaluateAll(l=>l.map(e=>[e.id||e.name||e.placeholder,e.type,e.value||e.innerText].join('/')))
   records[kind]={acc,fs,details:await form(p)}
   console.log(id,kind,fs.join(' '),!fs.length?acc.slice(-490):'')
   await p.reload()
 }
 save('test/'+id+'/probe.json',records)
 await c.close()
})
