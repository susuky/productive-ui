globalThis.emptyConfirmed=async s=>{
 if(s.alias!=='V11')await btn(s,s.alias==='V04'?'建立':'建立空白分析')
 await snap(s,'empty')
}
await each(s=>s.role==='sequence',emptyConfirmed)
await each(s=>s.role==='reimport',async s=>{
 if(['V22','V11'].includes(s.alias))await fromMenu(s,'standards')
 else await dl(s,rb(s,/匯出.*標準品/),'standards')
})
