globalThis.jump=async(s,n)=>{
 const a=rb(s,n,'link')
 if(s.phone&&await a.count()){await action(s,a);await pause(480)}
}
globalThis.inputFiles=async (s,kinds=['standards','unknowns'],opts={})=>{
 const {alias:a,phone}=s
 if(a==='V17'){
  if(phone&&!opts.menu)await btn(s,'檔案')
  if(!opts.dialog)await btn(s,'匯入 CSV')
  for(const kind of kinds)await choose(s,rb(s,kind==='standards'?'標準品 CSV':'未知樣本 CSV'),opts.file||csvPath(kind))
  await snap(s,'csv-dialog'+kinds[0]);await btn(s,'匯入資料')
 }else{
 for(const kind of kinds){
  const file=opts.file||csvPath(kind)
  if(a==='V11'){
   if(!opts.dialog||kind!=='standards'){
    await jump(s,kind==='standards'?'標準品':'未知樣本')
    await action(s,impL(s,kind))
   }
   await choose(s,rb(s,'選擇 UTF-8 CSV 檔案'),file)
   await snap(s,'csv-dialog'+kind);await btn(s,'匯入')
  }else await choose(s,impL(s,kind),file)
  await settle(s)
  if(kinds.length>1&&kind==='standards')await snap(s,'standards-only')
 }}
}
globalThis.toggle=async s=>action(s,rb(s,/s5/,'checkbox'),'Space')
globalThis.editor=(s,id)=>s.alias==='V11'||s.alias==='V17'?rb(s,new RegExp('^(編輯|修正)標準品 '+id+' ')):rb(s,new RegExp('標準品 '+id+' '),'textbox')
globalThis.startEdit=async(s,id,value,stage)=>{
 const {name,page,alias}=s, inline=alias==='V22'||alias==='V04'
 await action(s,editor(s,id),inline?null:'Enter')
 const focusBefore=await focusInfo(s)
 await page.keyboard.type(value,{delay:48})
 await pause(115)
 const focusAfter=await focusInfo(s)
 log({name,stage,id,action:'type',value,focusBefore,focusAfter})
 await snap(s,stage+'-first-input')
}
globalThis.batch=async(test,fn)=>{
 for(const p of products){
 const active=[...sessions.values()].filter(s=>test(s)&&p.alias===s.alias)
 await Promise.all(active.map(async s=>{try{await fn(s)}catch(e){log({name:s.name,stage:step,error:e.message});console.error(s.name,e.message); await snap(s,step+'-error').catch(()=>{})}}))
 }}
await batch(()=>true,async s=>{
 const {alias:a,phone}=s,dialog=!phone&&['V11','V17'].includes(a)
 const kinds=!phone&&!dialog?['unknowns']:['standards','unknowns']
 await inputFiles(s,kinds,{dialog,menu:phone&&a==='V17'&&s.size[1]===480})
 await snap(s,'loaded')
 await jump(s,'標準品')
 await toggle(s)
 await snap(s,'excluded')
 await startEdit(s,'s3','0.76','short')
})
