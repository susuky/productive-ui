const run=require('./host.cjs'),{openFile,nativeSave,state}=require('./check.cjs')
run(async({visit,fixtures})=>{
 const s=await visit(1440)
 s.page.on('pageerror',e=>console.log(e.stack.slice(0,550)))
 await openFile(s,fixtures+'/harbor-draft.json',true)
 await nativeSave(s,'png','keycase')
 const a=await state(s)
 const key=async k=>{
   await s.page.keyboard.press(k)
   const b=await state(s)
   console.log(k,await s.page.evaluate(()=>[document.activeElement.id||document.activeElement.dataset.view,document.querySelector('#proof').open]),b.index,b.selected,b.tool,a.doc===b.doc)
 }
 for(let i=0;i<8&&await s.page.evaluate(()=>document.activeElement.id)!=='proof-pin';i++)await key('Tab')
 for(const k of ['Space','Tab','Enter','Home','End','PageDown','ArrowLeft','Shift+Tab','Enter','Shift+Tab','Shift+Tab','Space','Tab','Enter','Tab','Tab','Home','PageUp','Control+z','Delete','Escape']) await key(k)
 const b=await state(s)
 console.log('different fields',a.doc.split('\n').filter((v,i)=>v!==b.doc.split('\n')[i]).slice(0,6).map(v=>v.slice(0,120)), b.doc.split('\n').filter((v,i)=>v!==a.doc.split('\n')[i]).slice(0,6).map(v=>v.slice(0,120)))
}).catch(e=>console.error(e))
