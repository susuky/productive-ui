// 執行前切到 independent-v3/。只用既有 editor.cjs 開啟靜態檔與原生操作。
const {launch,editor,screens,selection} = require('../../../private/svg/editor.cjs')
const fs=require('node:fs'), path=require('node:path')
const {performance}=require('node:perf_hooks')
const [run='first', target='candidate', widths='1440,390,320', tests='lime,ime,custom,caption,double,history,palette,tint']=process.argv.slice(2)
const site=target==='control'?'../reviewed-v2/site':'../app/dist/editor'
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
   const te=document.querySelector('#text')
   const items=[...document.querySelectorAll('#svgcontent :is(text,rect,circle,path,ellipse,line,polygon,polyline)')].map(el=>{
    const a=Object.fromEntries([...el.attributes].map(att=>[att.name,att.value]))
    const c=getComputedStyle(el)
    return {tag:el.tagName,id:el.id,attrs:a,content:el.textContent,css:[c.fill,c.fillOpacity,c.stroke,c.strokeWidth,c.strokeOpacity,c.opacity,c.textAnchor]}
   })
   const status=id=>document.querySelector(id)?.getAttribute('disabled')??'enabled'
   return {t:performance.now(),viewport:[innerWidth,innerHeight],active:document.activeElement.id||document.activeElement.tagName,input:[te?.value,te?.selectionStart,te?.selectionEnd],items,history:[status('#tool_undo'),status('#tool_redo')],scope:document.querySelector('#palette-scope')?.innerText}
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
 const blankText=async(mode)=>{
  await fresh('../native-text.svg','caption')
  await state('01-source')
  await e.act('#tool_text')
  const r=await current('back').boundingBox()
  const x=Math.round(r.x+120),y=Math.round(r.y+127)
  ctx.insertion=[x,y]
  if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
  const t=performance.now()
  if(mode==='lime'){
   for(const [i,k] of ['Shift+l','i','m','e'].entries()){await at(t+80+130*i);await key(k)}
  }else if(mode==='ime'){
   await at(t+60)
   await ime('繁中',37)
   await at(performance.now()+330)
   await key('Shift+q')
  }else{
   for(const [i,k] of ['Shift+o','r','b','i','t','s'].entries()){await at(t+55+i*81);await key(k)}
   await key('Home');await key('ArrowRight');await key('ArrowRight')
   await ime('臺灣',52);await key('ArrowRight');await key('Shift+1')
  }
  const expected={lime:'Lime',ime:'繁中Q',custom:'Or臺灣b!its'}[mode]
  const id=await p.locator('#svgcontent text:not(#caption)').first().getAttribute('id')
  report.created=id
  await focusCheck('start')
  await evidence('02-created',expected,id)
  const a=await save('03-write',mode==='ime'?'#tool_save_as':'#tool_save')
  await fresh(a,'caption')
  const opened=await state('04-reopened')
  check('receiver reads',posText(opened,id),expected)
  await edit(id)
  await focusCheck('reopen')
  await key('End');await key('ArrowLeft')
  if(mode==='lime')await key('Shift+x')
  else if(mode==='ime')await ime('續編')
  else await key('7')
  const suffix=mode==='lime'?'X':mode==='ime'?'續編':'7'
  const next=expected.slice(0,-1)+suffix+expected.slice(-1)
  await evidence('05-continued',next,id)
  const f=await save('06-write-again',mode==='ime'?'#tool_save':'#tool_save_as')
  await fresh(f,'caption')
  const s=await state('07-reopened-again')
  check('second receiver reads',posText(s,id),next)
 }
 const caption=async(double)=>{
  const src=path.join(out,w+'-lime','03-write.svg')
  await fresh(src,'caption')
  const s=await state('01-source')
  await edit('caption',double)
  await focusCheck('caption')
  await key('Home')
  for(let i=0;i<3;i++)await key('ArrowRight')
  if(double)await key('Shift+z');else await ime('潮汐',40)
  const expected=double?'HarZbor':'Har潮汐bor'
  await evidence('02-caption',expected,'caption')
  const file=await save('03-caption',double?'#tool_save_as':'#tool_save')
  await fresh(file,'caption')
  const reopened=await state('04-reopened')
  check('caption visible',posText(reopened,'caption'),expected)
  check('other text',reopened.items.filter(x=>x.id!=='caption'),s.items.filter(x=>x.id!=='caption'))
 }
 const history=async()=>{
  await fresh(tags,'tag')
  const coords=s=>[s.items.find(x=>x.id==='tag').attrs.x,s.items.find(x=>x.id==='seal').attrs.cy]
  const move=async(name,id,k,expected)=>{
   await e.act('#svgcontent #'+id);await e.settle()
   check(name+' selected',await selection(p),[id])
   await key(k);await e.settle()
   const s=await state(name)
   check(name+' positions',coords(s),expected)
  }
  const navigate=async(name,id,k,expected)=>{
   const trail=[]
   for(let i=0;i<36;i++){
    await key('Tab')
    const a=await p.evaluate(()=>document.activeElement.id||document.activeElement.tagName)
    trail.push(a)
    if(a===id)break
   }
   report.steps.push({name:name+'-tab',trail})
   check(name+' tab target',trail.at(-1),id)
   if(trail.at(-1)===id)await key(k)
   await e.settle();const s=await state(name)
   check(name+' positions',coords(s),expected)
  }
  const finger=async(name,id,expected)=>{
   await e.act('#'+id);await e.settle()
   check(name+' positions',coords(await state(name)),expected)
  }
  await state('01-source')
  await move('02-right','tag','ArrowRight',['17','49'])
  await navigate('03-undo','tool_undo','Enter',['16','49'])
  await navigate('04-redo','tool_redo','Space',['17','49'])
  await move('05-down','seal','ArrowDown',['17','50'])
  await navigate('06-undo','tool_undo','Space',['17','49'])
  if(mobile){
   await finger('07-touch-redo','tool_redo',['17','50'])
   await finger('08-touch-undo','tool_undo',['17','49'])
   await move('09-left','tag','ArrowLeft',['16','49'])
   await finger('10-touch-undo','tool_undo',['17','49'])
  }
  const f=await save('11-position','#tool_save_as')
  await fresh(f,'tag')
  check('positions on receiver',coords(await state('12-reopened')),['17','49'])
 }
 const palette=async(tint)=>{
  await fresh(tint?'./tint.svg':tags,'tag')
  const src=await state('01-source')
  await e.act('#svgcontent #tag');await e.act('#palette-toggle')
  await p.waitForTimeout(280)
  await e.act('#palette-multi');await e.act('#svgcontent #seal');await e.settle()
  check('two selected',await selection(p),['seal','tag'])
  await state('02-multi')
  await e.act('#palette-swatches [aria-label="Fill with #3F3F3F"]')
  await e.settle()
  await state('03-apply')
  if(await p.locator('#palette-dock').isVisible())await e.act('#palette-toggle')
  await p.waitForTimeout(300)
  const compare=async(name,painted)=>{
   await e.settle()
   const s=await state(name)
   const paint=x=>['tag','seal'].includes(x.id)&&painted?['rgb(63, 63, 63)',...x.css.slice(1)]:x.css
   check(name+' css',s.items.map(x=>x.css),src.items.map(paint))
   check(name+' ids',s.items.map(x=>x.id),src.items.map(x=>x.id))
  }
  await compare('04-filled',true)
  await e.act('#tool_undo');await compare('05-undo',false)
  await e.act('#tool_redo');await compare('06-redo',true)
  const f=await save('07-painted',tint?'#tool_save':'#tool_save_as')
  await fresh(f,'tag');await compare('08-reopened',true)
 }
 try{
  if(['lime','ime','custom'].includes(test))await blankText(test)
  else if(['caption','double'].includes(test))await caption(test==='double')
  else if(test==='history')await history()
  else await palette(test==='tint')
 }catch(err){
  report.exception=err.stack;write()
  log(w,test,'EXCEPTION',err.message)
  if(p)try{await state('exception')}catch{}
 }finally{await close();write()}
 log(w,test,'checked',report.checks.length,'failed',report.checks.filter(x=>!x.ok).length,'downloads',report.downloads.length,'errors',report.errors.length)
}
;(async()=>{
 const b=await launch()
 log(target,'Chromium',b.version())
 try{
  for(const size of screens.filter(x=>widths.split(',').includes(String(x[0]))))for(const t of tests.split(',')){
   if(t==='double'&&size[0]<600)continue
   await exercise(b,size,t)
  }
 }finally{await b.close()}
})().catch(err=>{log(err.stack);process.exitCode=1})

