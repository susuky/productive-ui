// 執行前切到 independent-v3/。只用既有 editor.cjs 開啟靜態檔與原生操作。
const {launch,editor,screens,selection} = require('../../../private/svg/editor.cjs')
const fs=require('node:fs'), path=require('node:path')
const {performance}=require('node:perf_hooks')
const [run='first', target='candidate', widths='1440,390,320', tests='one,withoutDown,direct']=process.argv.slice(2)
const site=target==='firsts'?'/home/nvidia/ping/productive-ui/arena/transfer-fifth/firsts/f03/site':target==='control'?'../reviewed-v2/site':'../app/dist/editor'
const out=path.resolve(run)
const tags='../../../private/svg/fixtures/tags.svg'
fs.mkdirSync(out)
const json=(file,obj)=>fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n')
const log=(...a)=>{const s=a.join(' ');console.log(s);fs.appendFileSync(out+'/actions.txt',s+'\n')}
async function exercise(b,size,test){
 const w=size[0],mobile=w<600, dir=path.join(out,w+'-'+test)
 fs.mkdirSync(dir)
 const report={test,target,site,size,contexts:[],errors:[],steps:[],downloads:[],checks:[]}
 const write=()=>json(dir+'/report.json',report)
 const check=(name,actual,expected)=>{
  const ok=JSON.stringify(actual)===JSON.stringify(expected)
  report.checks.push({name,actual,expected,ok})
  if(!ok)log(w,test,'CHECK',name,JSON.stringify(actual),'!=',JSON.stringify(expected))
  write()
 }
 let p,e,cdp,events,ctx
 const state=async(name,shot=true)=>{
  const s=await p.evaluate(()=>{
   const te=document.querySelector('#text');const elem=document.querySelector('#elem_id');const idField=[elem?.value,elem?.getAttribute('value'),elem?.shadowRoot?.querySelector('input')?.value,elem?.outerHTML?.slice(0,250)]
   const items=[...document.querySelectorAll('#svgcontent :is(text,rect,circle,path,ellipse,line,polygon,polyline)')].map(el=>{
    const a=Object.fromEntries([...el.attributes].map(att=>[att.name,att.value]))
    const c=getComputedStyle(el)
    return {tag:el.tagName,id:el.id,attrs:a,content:el.textContent,css:[c.fill,c.fillOpacity,c.stroke,c.strokeWidth,c.strokeOpacity,c.opacity,c.textAnchor]}
   })
   const status=id=>document.querySelector(id)?.getAttribute('disabled')??'enabled'
   return {idField,t:performance.now(),viewport:[innerWidth,innerHeight],active:document.activeElement.id||document.activeElement.tagName,input:[te?.value,te?.selectionStart,te?.selectionEnd],items,history:[status('#tool_undo'),status('#tool_redo')],scope:document.querySelector('#palette-scope')?.innerText}
  })
  s.selection=await selection(p)
  report.steps.push({name,...s})
  if(shot)await p.screenshot({path:dir+'/'+name+'.png'})
  write()
  return s
 }
 const close=async()=>{
  if(p){
   if(events)ctx.events=await events.jsonValue()
   await p.context().close()
   p=null;events=null;write()
  }
 }
 const fresh=async(file,first)=>{
  await close()
  ctx={opened:file}
  report.contexts.push(ctx)
  e=await editor(b,site,size,report.errors)
  p=e.page
  p.setDefaultTimeout(5500)
  ctx.storagePrompt=e.storagePrompt
  cdp=await p.context().newCDPSession(p)
  await e.open(file,first)
  // 唯讀記錄可信的 Chromium 事件，不觸發事件、不改輸入或選取範圍。
  events=await p.evaluateHandle(()=>{
   const rows=[]
   for(const kind of ['pointerdown','pointerup','touchend','mouseup','click','dblclick','focusin','focusout','keydown','keyup','input','beforeinput','compositionstart','compositionupdate','compositionend','change']){
    document.addEventListener(kind,ev=>{
     const el=ev.target
     rows.push([+performance.now().toFixed(2),ev.type,el?.id||el?.tagName,ev.isTrusted,ev.key??ev.data??ev.pointerType??null,ev.inputType??null,el?.id==='text'?[el.value,el.selectionStart,el.selectionEnd]:null])
    },{capture:true,passive:true})
   }
   return rows
  })
 }
 const save=async(name,menu)=>{
  const file=dir+'/'+name+'.svg'
  const suggested=await e.save(file,menu)
  report.downloads.push({file:name+'.svg',menu,suggested})
  await state(name+'-after',false)
  return file
 }
 const key=k=>p.keyboard.press(k)
 const at=async(t)=>{const ms=t-performance.now();if(ms>0)await new Promise(done=>setTimeout(done,ms))}
 const ime=async(str,hold=42)=>{
  const set=text=>cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
  await set(str[0]);await p.waitForTimeout(hold)
  await set(str);await p.waitForTimeout(hold)
  await cdp.send('Input.insertText',{text:str})
 }
 const current = id=>p.locator('#svgcontent #'+id)
 const edit=async(id,dbl=false)=>{
  if(dbl)await current(id).dblclick()
  else {await e.act('#tool_text');await e.act('#svgcontent #'+id)}
 }
 const focusCheck=async(name)=>{
  const active=await p.evaluate(()=>document.activeElement.id)
  check(name+' focus',active,'text')
 }
 const posText=(s,id)=>s.items.find(a=>a.id===id)?.content
 const evidence=async(name,expected,id)=>{
  await p.waitForTimeout(400)
  const s=await state(name)
  check(name+' input',s.input[0],expected)
  check(name+' text',posText(s,id),expected)
  check(name+' count',s.items.length,3)
  return s
 }
 const pause=test==='quick'?0:170
 const snapshot=async(name,shot=true)=>{
    const s=await state(name,shot)
    log(target,w,test,name,s.active,'focus ID',JSON.stringify(s.idField.slice(0,3)),JSON.stringify(s.selection),JSON.stringify(s.items.map(x=>[x.id,x.attrs.x??x.attrs.cy])))
    return s
 }
 async function tab(targetName,prefix,limit=32){
   let ids=[],f
   for(let i=1;i<=limit;i++){
    if(pause)await p.waitForTimeout(pause)
    await key('Tab')
    f=await p.evaluate(()=>document.activeElement.id||document.activeElement.tagName)
    ids.push(f)
    const capture=prefix==='2'&&i<=3
    if(capture)await snapshot(prefix+'-tab-'+i,pause>0)
    if(f===targetName)break
   }
   report.steps.push({name:'tab-'+prefix,ids});write()
   log(target,w,test,'tab sequence',JSON.stringify(ids))
   return f===targetName
 }
 const wait=async()=>{await e.settle();if(pause)await p.waitForTimeout(pause)}
 const finger=async(id,name)=>{await e.act('#tool_'+id);await wait();return snapshot(name)}
 const doTest=async()=>{
   await fresh(tags,'tag')
   await snapshot('01-open')
   await e.act('#svgcontent #tag');await wait();await key('ArrowRight');await wait()
   await snapshot('02-right')
   if(test==='direct'){
     await finger('undo','03-undo');await finger('redo','04-redo')
   }else{
     const ok=await tab('tool_undo','1')
     if(!ok){
       await snapshot('03-no-tab-undo')
       await finger('undo','03-undo-fallback');await finger('redo','04-redo-fallback')
     }else{
       await key('Enter');await wait();await snapshot('03-undo')
       const ok2=await tab('tool_redo','1b')
       if(ok2){await key('Space');await wait();await snapshot('04-redo')}
       else await finger('redo','04-redo-fallback')
     }
   }
   await e.act('#svgcontent #seal');await wait();if(test!=='withoutDown')await key('ArrowDown');await wait()
   await snapshot('05-down')
   let reached=false
   if(test==='touch'){
      await finger('undo','06-undo-touch')
      await finger('redo','07-redo-touch')
      await finger('undo','08-undo-touch')
      await e.act('#svgcontent #tag');await wait();await key('ArrowLeft');await wait()
      await snapshot('09-left');await finger('undo','10-undo-touch')
      const f=await save('11-recovery','#tool_save_as')
      await fresh(f,'ribbon');await snapshot('12-open-recovery')
      return
   }
   if(['one','withoutDown','direct'].includes(test)){
      for(let i=1;i<=1;i++){
        await p.waitForTimeout(pause);await key('Tab');await snapshot('2-tab-'+i)
      }
      await p.waitForTimeout(360)
      await snapshot('06-after-one-tab')
      const f=await save('07-after-one-tab','#tool_save')
      await finger('undo','08-undo-id')
      if(test!=='withoutDown')await finger('undo','09-undo-arrow')
      const g=await save('10-recovery','#tool_save_as')
      await fresh(f,'ribbon');await snapshot('11-open-duplicate')
      await fresh(g,'ribbon');await snapshot('12-open-recovery')
      return
   }
   reached=await tab('tool_undo','2')
   await snapshot('06-before-undo')
   if(reached){await key('Space');await wait();await snapshot('07-undo-space')}
   else await finger('undo','07-undo-touch')
   await finger('redo','08-redo-touch')
   const f=await save('09-redo','#tool_save')
   const s=await finger('undo','10-undo-touch')
   if(s.items[1]?.attrs.cy==='50')await finger('undo','11-undo-again')
   const g=await save('12-recovery','#tool_save_as')
   await fresh(f,'ribbon');await snapshot('13-open-redo')
   await fresh(g,'ribbon');await snapshot('14-open-recovery')
 }
 try{await doTest()}
 catch(err){report.exception=err.stack;write();log(target,w,test,'EXCEPTION',err.message);if(p)try{await state('exception')}catch{}}
 finally{await close();write()}
 log(target,w,test,'downloads',report.downloads.length,'errors',report.errors.length)
}
;(async()=>{
 const b=await launch()
 log(target,'Chromium',b.version())
 try{
  for(const size of screens.filter(x=>widths.split(',').includes(String(x[0]))))for(const t of tests.split(',')){
   await exercise(b,size,t)
  }
 }finally{await b.close()}
})().catch(err=>{log(err.stack);process.exitCode=1})
