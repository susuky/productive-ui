globalThis.fromMenu=async(s,kind)=>{
 const a=s.alias
 const name=kind==='standards'?(a==='V22'?'標準品 CSV':'標準品資料 CSV'):(a==='V22'?'未知樣本結果 CSV':'未知樣本濃度 CSV')
 if(!(await rb(s,name).count()))await btn(s,/^匯出( CSV)?$/)
 return await dl(s,rb(s,name),kind)
}
globalThis.pairDownload=async s=>{
 if(['V22','V11'].includes(s.alias)){
  s.std=await fromMenu(s,'standards')
  s.res=await fromMenu(s,'results')
 }else await csvs(s)
}
globalThis.workFile=s=>sessions.get(s.alias+'-1440x900-visual').work
globalThis.incoming=async(s,stage='received-first')=>{
 await fileMenu(s)
 if(!await choose(s,rb(s,/^開啟/),workFile(s)))return
 if(await s.page.getByRole('dialog').count()){
   await snap(s,stage+'-confirm')
   return
 }
 await snap(s,stage)
}
await each(s=>!s.phone&&['V22','V11'].includes(s.alias),async s=>{
 if(s.alias==='V11')await s.page.keyboard.press('Escape')
 await pairDownload(s)
 await fileMenu(s)
 s.work=await dl(s,rb(s,/^儲存.*工作檔/),'work')
})
await each(s=>s.phone,async s=>{await s.ctx.close();sessions.delete(s.name)})
for(const p of products){
 const src=sessions.get(p.alias+'-1440x900-visual')
 if(!src.work)continue
 const s=await open(p.alias,sizes[0],'receive');s.page.setDefaultTimeout(3000)
 await each(x=>x===s,async q=>incoming(q))
}
