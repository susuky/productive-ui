const {launch,editorContext,openEditorPage,screens,selection,snapshot}=require('../replay-support/editor.cjs'),fs=require('fs'),path=require('path')
const site='../reviewed-v17/site', original='../../../../v5-input-research/svg-edit/prepared/build/dist/editor', base='../../../../v5-input-research/svg-edit/prepared/private-review/fixtures', harbor='../../../inputs/svg-palettes/samples/harbor.svg'
async function run(name, test, sizes=screens){
 const b=await launch()
 try{await Promise.all(sizes.filter(s=>!process.env.ONLY||s[0]==process.env.ONLY).map(async size=>{
 const w=size[0],phone=w<600,id=name+w,folder=process.env.OUT||'raw',errors=[],all=[], dir=folder+'/'+id
 fs.mkdirSync(dir,{recursive:true})
 const out=dir+'/steps.jsonl';fs.writeFileSync(out,'')
 const log=(step,data)=>{fs.appendFileSync(out,JSON.stringify({step,data})+'\n')}
 let curr
 async function fresh(file='coast.svg',first='quay',root=site,reuse){
  const c=reuse||await editorContext(b,root,size,errors);if(!reuse)all.push(c)
  c.setDefaultTimeout(3000)
  const e=await openEditorPage(c),p=e.page,k=p.keyboard,cdp=await c.newCDPSession(p)
  curr=p;p.on('dialog',async d=>{log('browserPrompt',d.message());await d.accept()})
  const loc=s=>typeof s==='string'?p.locator(s):s
  const click=(s,options={})=>phone?loc(s).tap(options):loc(s).click(options)
  const pick=async(s,shift=false,pos)=>{await click('#svgcontent #'+s,{modifiers:shift?['Shift']:[],position:pos});return selection(p)}
  const shot=n=>p.screenshot({path:dir+'/'+n+'.png'})
  const state=async(tag,extra={})=>{const d=await p.evaluate(()=>{
   const c=window.svgEditor.svgCanvas,root=document.querySelector('#svgcontent'),q=s=>document.querySelector(s),a=document.activeElement,items={}
   for(const el of root.querySelectorAll('rect,circle,g,line,path,text,tspan,ellipse,polygon')){
    const r=el.getBBox(),style=getComputedStyle(el)
    const chars=el.localName==='text'?Array.from({length:el.getNumberOfChars()},(_,i)=>{const v=el.getStartPositionOfChar(i);const xy=new DOMPoint(v.x,v.y).matrixTransform(root.getScreenCTM().inverse().multiply(el.getScreenCTM()));return [+xy.x.toFixed(3),+xy.y.toFixed(3)]}):null
    items[el.id]={attr:Object.fromEntries([...el.attributes].filter(v=>!['style'].includes(v.name)).map(v=>[v.name,v.value])),box:[r.x,r.y,r.width,r.height],fill:style.fill,stroke:style.stroke,opacity:style.fillOpacity,sw:style.strokeWidth,...(chars?{chars,text:el.textContent,xml:el.outerHTML}:{})}
   }
   const fields={}
   for(const host of document.querySelectorAll('se-spin-input,se-input')){
    if(!host.id||!host.getBoundingClientRect().width)continue
    let inner=host.shadowRoot?.querySelector('elix-number-spin-box,elix-input')
    fields[host.id]=inner?.shadowRoot?.querySelector('input')?.value??inner?.value
   }
   const select=q('#palette-list')
   return {viewport:[innerWidth,innerHeight],file:q('#filename')?.textContent||q('#tools_top')?.innerText?.slice(0,100),size:[root.getAttribute('width'),root.getAttribute('height')],layers:[...root.querySelectorAll('g.layer>title')].map(x=>x.textContent),items,sel:c.getSelectedElements().filter(Boolean).map(el=>el.id).sort(),mode:c.getMode(),focus:a.id||a.tagName,entry:q('#text')?.value,caret:[q('#text')?.selectionStart,q('#text')?.selectionEnd],fields,h:[c.undoMgr.getUndoStackSize(),c.undoMgr.getRedoStackSize(),c.undoMgr.getNextUndoCommandText()],pal:[select?.value,[...(select?.options||[])].map(x=>x.textContent),[...document.querySelectorAll('#palette-dock button[data-color]')].map(x=>x.textContent)],scroll:q('#tools_top')?.scrollLeft}
  });log(tag,{...d,...extra});return d}
  const cycle=async(tag)=>{await click('#tool_undo');await state(tag+' undo');await click('#tool_redo');await state(tag+' redo')}
  const field=t=>'#'+t+' input', type=async(s,str,method='typed')=>{await click(s);await k.press('Control+a')
   if(method==='paste')await k.press('Control+v');else if(method==='whole')await k.insertText(str);else await k.type(str)}
  const draft=(target,str,method)=>type(field(target),str,method)
  const save=async(n,how='#tool_save_as')=>{const file=dir+'/'+n+'.svg',name=await e.save(file,how);log('download '+n,{name,file,how});return file}
  const point=async(x,y)=>p.locator('#svgcontent').evaluate((el,xy)=>{const pt=new DOMPoint(...xy).matrixTransform(el.getScreenCTM());return [pt.x,pt.y]},[x,y])
  const tap=async(x,y)=>{const pair=await point(x,y);if(phone)await p.touchscreen.tap(...pair);else await p.mouse.click(...pair)}
  const drag=async(from,to,absolute=false)=>{const [x,y]=absolute?from:await point(...from),[xx,yy]=absolute?to:await point(...to),touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
   if(phone){await touch('touchStart',x,y);for(let i=1;i<=9;i++)await touch('touchMove',x+(xx-x)*i/9,y+(yy-y)*i/9);await touch('touchEnd')}
   else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(xx,yy,{steps:9});await p.mouse.up()}}
  if(file)await e.open(file,first)
  log('context',{file,first,root,reuse:!!reuse,storagePrompt:e.storagePrompt,w,phone,viewport:await p.evaluate(()=>[innerWidth,innerHeight])})
  return {...e,p,k,click,pick,loc,shot,cycle,cdp,c,state,field,type,draft,save,point,tap,drag,close:()=>c.close()}
 }
 try{await test({w,phone,id,dir,log,fresh,size});console.log(id,'done',errors.length)}
 catch(err){log('aborted',{error:err.stack});console.log(id,'FAIL',err.stack.slice(0,800));await curr?.screenshot({path:dir+'/aborted.png'}).catch(()=>{})}
 finally{log('errors',errors);for(const c of all)await c.close().catch(()=>{})}
 }))}finally{await b.close()}
}
module.exports={run,screens,original,site,base,harbor,snapshot,openEditorPage,selection,fs,path}
