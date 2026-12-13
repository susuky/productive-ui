const {start,dirs,run,inputs,viewports,prepare,names}=require('./common.cjs')
run(async b=>{
 for(const a of ['P05','P01']){
 const s=await start(b,a,...viewports[0],'desk-confirm')
 const {page,button,state,shot,move,hit,csv,five,portable,receive,spin,pos,write,touch,note}=s
 const selection=async()=>spin.evaluate(el=>{
   const sel=window.getSelection()
   return {focus:document.activeElement===el,value:el.value,type:el.type,start:el.selectionStart,end:el.selectionEnd,selection:sel?.toString(),anchor:sel?.anchorOffset,selectionType:sel?.type}
 })
 const enter=async(name,v,change)=>{
   const prior=await selection()
   if(change==='Tab'){await hit(button('增加一份'));await page.keyboard.press('Shift+Tab')}
   else await hit(spin)
   await page.waitForTimeout(140)
   const focus=await selection()
   if(change==='all')await page.keyboard.press('Control+a')
   const beforeTyping=await selection()
   await shot(name+'-focus')
   await page.keyboard.type(String(v))
   const typed=await selection()
   await page.keyboard.press('Enter')
   const commit=await selection()
   note(name,{prior,focus,beforeTyping,typed,commit})
   await csv(name)
   console.log(a,name,prior.focus,prior.selection,focus.focus,JSON.stringify(focus.selection),commit.value)
 }
 try{
   await prepare(s)
   await enter('direct',3,'single')
   await enter('set-three',3,'all')
   await enter('reverse',1,'single')
   await enter('set-one',1,'all')
   await enter('tab-from-plus',3,'Tab')
   await enter('reset',1,'all')
 }catch(e){console.log(e.message);note('script-error',e.stack)}
 finally{await s.context.close()}
 }
})

