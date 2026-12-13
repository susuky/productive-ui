const {browserRun,openProduct,entries,sizes,inputs}=require("./base.cjs");browserRun(async b=>{for(const e of entries){let x=await openProduct(b,e,sizes[0],"probes/"+e.alias),{p,snap,record}=x;try{
let init=await snap("default");console.log(e.alias,init.split("\n").filter(l=>l.includes('s3')||l.includes('s5')||l.includes('匯入')||l.includes('匯出')||l.includes('工作檔')||l.includes('分析')).join("\n"))
let button=p.getByRole('button',{name:/匯入/}).first();const fc=p.waitForEvent('filechooser',{timeout:1200}).catch(()=>null);await button.press("Enter");let c=await fc;
if(c){await c.setFiles(inputs[0])};let action=await snap("import");console.log(c?'picked':'menu',action.split("\n").filter(l=>!init.includes(l)).slice(-40).join("\n"))
}finally{await x.ctx.close()}}})
