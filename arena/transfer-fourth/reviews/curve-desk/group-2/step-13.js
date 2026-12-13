globalThis.importOne=async(s,kind)=>{
 const {alias:a,page}=s
 const area=kind==='standards'?'標準品':'未知樣本'
 const l=rb(s,area,'region').getByRole('button',{name:/^匯入/})
 if(a==='V17'){
   const b=page.getByRole('banner').getByRole('button',{name:'匯入 CSV'})
   await action(s,b)
   await choose(s,rb(s,area+' CSV'),csvPath(kind))
   await snap(s,'single-dialog-'+kind)
   await btn(s,'匯入資料')
 }else if(a==='V11'){
   await action(s,l)
   await choose(s,rb(s,'選擇 UTF-8 CSV 檔案'),csvPath(kind))
   await snap(s,'single-dialog-'+kind)
   await btn(s,'匯入')
 }else await choose(s,l,csvPath(kind))
 await snap(s,'single-after-'+kind)
}
globalThis.repeated=async(s,order)=>{
 for(const kind of order)await importOne(s,kind)
 await receive(s,'resumed')
}
await each(s=>s.role==='sequence',async s=>repeated(s,['standards','unknowns']))
await extra('unknown-first')
await each(s=>s.role==='unknown-first',async s=>{
 await fresh(s);await emptyConfirmed(s)
 await repeated(s,['unknowns','standards'])
})
