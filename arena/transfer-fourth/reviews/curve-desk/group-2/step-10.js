globalThis.extra=async(role)=>{
 for(const p of products){
  const s=await open(p.alias,sizes[0],role)
  s.page.setDefaultTimeout(3000)
 }
}
await extra('sequence')
await each(s=>s.role==='sequence',async s=>{
 await inputFiles(s);await snap(s,'allSix')
 await pairDownload(s)
 await toggle(s);await snap(s,'excludedS5')
 await edit(s,'s2','0.54','correctSecondA1')
 await snap(s,'correctSecondA1')
 if(s.alias==='V11'){
  await s.page.keyboard.press('Control+z');log({name:s.name,action:'Control+z',focused:await focusInfo(s)})
 }else await btn(s,/^(還原|復原) s2/)
 await snap(s,'undoSecondA1')
 await edit(s,'s3','0.76','correctS3');await snap(s,'correctS3')
})
