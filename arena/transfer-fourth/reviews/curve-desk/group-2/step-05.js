globalThis.reopen=async s=>{
 const {ctx,page,name}=s
 const old=page.url()
 await page.close();s.page=await ctx.newPage();s.page.setDefaultTimeout(3000)
 s.page.on('pageerror',e=>log({name,event:'error',message:e.message}))
 s.page.on('dialog',async d=>{log({name,event:'dialog',message:d.message()});await d.accept()})
 await s.page.goto(old)
 await snap(s,'closed-reopened')
}
globalThis.dl=async(s,ctrl,kind)=>{
 const {name,page}=s
 const pending=page.waitForEvent('download',{timeout:4000}).catch(()=>null)
 await action(s,ctrl)
 const dl=await pending
 if(!dl){await snap(s,'no-download-'+step+'-'+kind);throw Error('未觸發下載 '+kind)}
 const out=path.join(name,'downloads',kind,dl.suggestedFilename())
 fs.mkdirSync(path.dirname(out),{recursive:true})
 await dl.saveAs(out)
 log({name,action:'download',kind,out})
 return out
}
globalThis.fileMenu=async s=>{
 if(s.alias==='V11')await btn(s,'工作檔')
 if(s.alias==='V17'&&s.phone)await btn(s,'檔案')
}
globalThis.workDownload=async s=>{await fileMenu(s);s.work=await dl(s,rb(s,/儲存工作檔/),'work')}
globalThis.csvs=async s=>{
 s.std=await dl(s,rb(s,/匯出.*標準品/),'standards')
 s.res=await dl(s,rb(s,/匯出.*未知樣本/),'results')
}
await each(s=>!s.phone,async s=>{
 await s.page.reload();await snap(s,'reload')
 await reopen(s)
 if(['V22','V11'].includes(s.alias)){
  await btn(s,'匯出 CSV');await snap(s,'export-menu')
  if(s.alias==='V11'){await s.page.keyboard.press('Escape');await fileMenu(s);await snap(s,'file-menu')}
 }else {await csvs(s);await workDownload(s)}
})
