globalThis.receive=async(s,stage='received-first',already=false)=>{
 if(s.alias!=='V17')return await incoming(s,stage)
 if(!already){await fileMenu(s);await btn(s,'開啟工作檔')}
 if(!await choose(s,rb(s,/完整工作檔/),workFile(s)))return
 await snap(s,stage+'-confirm');await btn(s,'開啟分析');await snap(s,stage)
}
await each(s=>s.role==='receive',async s=>{
 if(s.alias==='V17')await receive(s,'received-first',true)
 await pairDownload(s)
})
for(const p of products){
 for(const size of sizes.slice(1)){
  const s=await open(p.alias,size,'receive');s.page.setDefaultTimeout(3000)
 }
 await batch(s=>s.alias===p.alias&&s.phone&&s.role==='receive',s=>receive(s))
}
