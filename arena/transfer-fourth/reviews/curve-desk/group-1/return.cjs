const {browserRun,openProduct,entries,sizes,fs,path}=require('./base.cjs'),flow=require('./flow.cjs'),{originalDesktop,fileFrom}=require('./handoff.cjs')
browserRun(async b=>{for(const e of entries){const a=e.alias,x=await openProduct(b,e,sizes[4],'return/'+a),{p,record,wait,snap}=x,f=flow(x),{B,trigger,R}=f
try{await f.chooseFile(fileFrom(originalDesktop(a),'work'));await wait(3600)
if(a==="V02"){await trigger(R('link','標準品'),'standards shortcut');await wait(450);await snap("table");await trigger(R("link","未知樣本"),"unknown shortcut");await wait(450);await snap("results");await trigger(R('link','曲線'),'fit shortcut');await wait(450);await snap('back')}
if(["V06","V08"].includes(a)){await trigger(B("放大圖表"),"zoom");let t=await snap('zoom');console.log(a,t.split("\n").filter(l=>/關閉|返回|退出|縮小|正常|還原|離開|原尺寸/.test(l)));let end=B(/關閉|返回|退出|縮小|正常|還原|離開|原尺寸/).first();if(await end.count())await trigger(end,'exit zoom');else await p.keyboard.press("Escape");await snap("back")}
if(a==='V24'){await trigger(B("下一筆"),'next point');await snap('next');await trigger(B('上一筆'),'prior point');await snap('back')}
let tree=await f.reverse('undo-receive');console.log(a,tree.split("\n").filter(l=>l.includes('row "')&&(l.includes('s3 ')||l.includes('s5 ')||l.includes('u01 '))))
await trigger(B(/^重做/).first(),'redo receive');await snap('redo-receive')}
catch(err){console.log(a,err.message.slice(0,240));record("exception",err.message);await snap("error")}finally{await x.ctx.close()}}})
