const {launch,editor,screens,selection,snapshot}=require('../replay-support/editor.cjs')
const fs=require('node:fs'),path=require('node:path')
const site='../reviewed-v18/site'
let b
const suite={}
const root=process.argv[2], cases=process.argv.slice(3)
fs.mkdirSync(root,{recursive:true})
async function run(size,key){
 const w=size[0],mobile=w!==1440,stem=root+'/'+w+'-'+key,errors=[],steps=[],checks=[],files=[]
 const info={w,key,size,errors,steps,checks,files}
 let p,k,s,act,settle,open,save,context
 const close=async()=>{if(context)await context.close()}
 const fresh=async(file='Dawn.svg',id='bay')=>{
  await close()
  let e=await editor(b,site,size,errors)
  ;({page:p,settle,act,open,save}=e);context=p.context();p.setDefaultTimeout(2600)
  k=p.keyboard;s=await context.newCDPSession(p)
  if(file)await open(file,id)
 }
 const el=id=>p.locator('#svgcontent #'+id)
 const hit=async (id,pos={},shift=false)=>{const opt=shift?{modifiers:['Shift']}:{};if(pos.x!=null)opt.position=pos; await act('#svgcontent #'+id,opt)}
 const tap=async(x,y)=>mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y)
 const touch=async(type,x,y)=>s.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:type==='End'?[]:[{x,y}]})
 const drag=async(x,y,dx,dy,n=9)=>{
 if(mobile){await touch('Start',x,y);for(let i=1;i<=n;i++)await touch('Move',x+dx*i/n,y+dy*i/n);await touch('End')}
 else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:n});await p.mouse.up()}
 }
 const shot=async name=>p.screenshot({path:stem+'-'+name+'.png'})
 const get=async label=>{
 let a=await p.evaluate(label=>{
 const c=window.svgEditor.svgCanvas, mgr=c.undoMgr, svg=document.querySelector('#svgcontent'),els={}
 for(const e of svg.querySelectorAll('rect,circle,path,line,text,tspan,g,ellipse,polygon,polyline')){
  const r=e.getBoundingClientRect(),b=e.getBBox(),style=getComputedStyle(e)
  els[e.id||e.localName+Object.keys(els).length]={attr:Object.fromEntries([...e.attributes].map(x=>[x.name,x.value])),txt:e.textContent,box:[b.x,b.y,b.width,b.height],rect:[r.x,r.y,r.width,r.height],fill:style.fill,stroke:style.stroke,glyph:e.localName==='text'?Array.from({length:e.getNumberOfChars()},(_,i)=>{const pt=e.getStartPositionOfChar(i).matrixTransform(e.getScreenCTM()).matrixTransform(svg.getScreenCTM().inverse());return [+pt.x.toFixed(3),+pt.y.toFixed(3)]}):null,geo:e.localName==='rect'?Object.fromEntries(['x','y','width','height','rx','ry'].map(k=>[k,e[k].baseVal.value])):null}
 }
 let f=document.activeElement;while(f.shadowRoot?.activeElement)f=f.shadowRoot.activeElement
 return {label,viewport:[innerWidth,innerHeight],selection:c.getSelectedElements().filter(Boolean).map(x=>x.id).sort(),focus:f.getRootNode().host?.id||f.id||f.localName,field:f.value,start:f.selectionStart,end:f.selectionEnd,undo:mgr.getUndoStackSize(),redo:mgr.getRedoStackSize(),next:mgr.getNextUndoCommandText(),els,xml:svg.outerHTML,doc:[svg.getAttribute('width'),svg.getAttribute('height')],layers:[...svg.querySelectorAll('g.layer > title')].map(e=>e.textContent),filename:document.querySelector('#title_panel p')?.innerText}
 },label); steps.push(a);return a}
 const ck=(label,pass,actual,expected)=>{checks.push({label,pass:!!pass,actual,expected});if(!pass)console.log('FAIL',stem,label,JSON.stringify({actual,expected}).slice(0,300))}
 const eq=(label,a,d)=>ck(label,JSON.stringify(a)===JSON.stringify(d),a,d)
 const closeTo=(l,a,d,t=.05)=>ck(l,Math.abs(a-d)<=t,a,d)
 const transfer=async(name,action='#tool_save_as')=>{let file=stem+'-'+name+'.svg';const suggested=await save(file,action);files.push({file,suggested,action,step:steps.at(-1).label});return file}
 const seq=async(...keys)=>{for(const key of keys)await k.press(key)}
 const undo=()=>act('#tool_undo'),redo=()=>act('#tool_redo')
 const comp=async (str,cancel=false)=>{for(const text of ['ㄧ','ㄧㄠ','ㄧㄠˇ'])await s.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});if(cancel)await s.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0});else await s.send('Input.insertText',{text:str})}


 const input=id=>p.locator('#'+id+' input')
 const field=async(id,val,commit='Enter',mode='type')=>{
   const ft=input(id); await act('#'+id+' input');await seq('Control+a')
   if(mode==='paste'){await k.insertText(val);await seq('Control+a','Control+c');await k.type('0');await seq('Control+a','Control+v');eq('clipboard '+val,await ft.inputValue(),val)}
   else if(mode==='insert')await k.insertText(val);else await k.type(val)
   if(commit==='click')await hit('flag')
   else if(commit.startsWith('button'))await act('#'+id+' #'+commit.substring(6)+'Button button')
   else if(commit)await seq(commit)
 }
 const edit=async (id='pilot',pos={x:8,y:10})=>{const options=pos?{position:pos}:{};if(mobile){await act('#tool_text');await act('#svgcontent #'+id,options)}else await el(id).dblclick(options);await settle()}
 const selected=async(id='bay')=>{if(!(await selection(p)).includes(id)){await hit(id);await settle()}}
 const history=async(l,fn,src,dst)=>{
   const a=await get(l);eq(l+' result',fn(a),dst)
   await undo();const u=await get(l+' undo');eq(l+' undo',fn(u),src)
   await redo();const r=await get(l+' redo');eq(l+' redo',fn(r),dst);return r
 }
 const z='Control+z',y='Control+y',r='Control+Shift+z'
 try{
 await fresh(key==='docs'?null:'Dawn.svg'); const base=await get('initial');eq('viewport',base.viewport,size)


 if(key==='attrs'){
  const name=s=>s.els.quay9?.attr.id||s.els.bay?.attr.id
  await selected();await field('elem_id','flag','Enter');let d=await get('dupe');eq('duplicate id',name(d),'bay');eq('dupe history',d.undo,base.undo)
  await selected();await field('elem_id','quay9','Tab');await history('rename',name,'bay','quay9')
  await selected('quay9');await field('elem_class','harbor42','Enter');await history('class',s=>s.els.quay9?.attr.class||'','','harbor42')
  await selected('quay9');await field('selected_x','16.842','Tab');await hit('flag');await seq('ArrowDown');let a=await get('flag key');closeTo('other key',a.els.flag.box[1],10);closeTo('x saved',a.els.quay9.geo.x,16.842)
  await edit();await seq('End');await k.type('hp');let e=await get('text again');eq('input after attrs',e.els.pilot.txt,'Junohp')
  await seq('Escape');await act('#tool_select');await hit('quay9');eq('selection for angle',await selection(p),['quay9']);await field('angle','37.5','Enter');const tr=s=>s.els.quay9.attr.transform||''
  const rot=await get('rot');ck('rotate',tr(rot).includes('37.5'),tr(rot),'37.5');await history('rotation',tr,'',tr(rot));await shot('rotate')
  let f=await transfer('attributes');await fresh(f,'quay9');const q=await get('attrs fresh');eq('id',name(q),'quay9');eq('class',q.els.quay9.attr.class,'harbor42');eq('rotation',tr(q),tr(rot))
 }
 if(key==='toolbar'){
  await selected();await seq('ArrowDown');let n=await get('moved');closeTo('move',n.els.bay.geo.y,12)
  if(mobile){
   const r=await p.locator('#tool_redo').boundingBox(),t=p.locator('#tools_top')
   const shown=await t.evaluate(e=>e.scrollLeft)
   await drag(r.x+r.width/2,r.y+r.height/2,-104,0,11);await settle()
   const after=await get('swipe');eq('swipe geometry',after.els.bay.geo,n.els.bay.geo);eq('swipe history',after.undo,n.undo)
   let end=await t.evaluate(e=>e.scrollLeft);ck('swipe scroll',end>shown,[shown,end],'>')
   await shot('swipe')
  }
  await undo();let u=await get('click undo');eq('body undo',u.focus,'body');closeTo('undo y',u.els.bay.geo.y,11)
  await redo();let a=await get('click redo');eq('body redo',a.focus,'body');closeTo('redo y',a.els.bay.geo.y,12)
  await selected();await seq('ArrowRight');let j=await get('key after pointer');closeTo('nudge',j.els.bay.geo.x,15)
  const find=async(id)=>{const seen=[];for(let i=0;i<85;i++){await seq('Tab');const f=await p.evaluate(()=>document.activeElement.id);seen.push(f);if(f===id)break}info.tabs=seen;eq('tab '+id,seen.at(-1),id)}
  await find('tool_undo');await seq('Enter');let h=await get('kbd undo');eq('focus undo',h.focus,'tool_undo');closeTo('kbd undo',h.els.bay.geo.x,14)
  await seq('Tab');let v=await get('next focus');eq('tab redo',v.focus,'tool_redo');await seq('Space');let q=await get('kbd redo');eq('focus redo',q.focus,'tool_redo');closeTo('kbd redo',q.els.bay.geo.x,15)
  await seq('Escape');eq('returned',(await get('leave toolbar')).focus,'body');await selected();await seq('ArrowDown');let m=await get('escape');eq('back canvas',m.focus,'body');closeTo('escape arrow',m.els.bay.geo.y,13)
 }
 if(key==='draw'){
  info.prompts=[];p.on('dialog',async dialog=>{info.prompts.push(dialog.message());await dialog.accept('Lantern')})
  await act('se-text#sidepanel_handle');await p.locator('#layerlist').waitFor();await act('#layer_new');await settle();let a=await get('layer');eq('layers',a.layers,['Layer 1','Lantern']);await shot('layers');await act('se-text#sidepanel_handle')
  const box=await p.locator('#svgcontent').boundingBox()
  await act('#tools_rect');await drag(box.x+33,box.y+50,45,26);await settle();let d=await get('draw rect')
  await act('#tool_line');await drag(box.x+69,box.y+107,46,23);await settle();let e=await get('draw line');await shot('drawn')
  const counts=async()=>p.locator('#svgcontent g.layer').last().evaluate(e=>[e.querySelectorAll('rect').length,e.querySelectorAll('line').length])
  eq('draw',await counts(),[1,1]);await undo();eq('line undo',await counts(),[1,0]);await redo();eq('redo',await counts(),[1,1]);await get('layer art')
  const f=await transfer('layers');await fresh(f);eq('layers persisted',(await get('open layers')).layers,['Layer 1','Lantern']);eq('shapes persisted',await counts(),[1,1])
 }

 if(key==='docs'){
  const ident=s=>[s.filename,s.doc,s.layers,Object.keys(s.els).sort()]
  await open('Dawn.svg','bay');const a=await get('A');await undo();eq('blank',ident(await get('blank')),ident(base));await redo();eq('redo A',ident(await get('redo A')),ident(a))
  await act('#main_button');const c=p.waitForEvent('filechooser');await act('#tool_open');await (await c).setFiles([]);await settle();const no=await get('cancel');eq('cancel file',ident(no),ident(a));eq('cancel undo',no.undo,a.undo)
  await shot('cancel');await hit('bay');await seq('ArrowDown');await undo();await get('after cancel edit');await act('#main_button');await shot('menu');const [fc]=await Promise.all([p.waitForEvent('filechooser'),act('#tool_open')]);await fc.setFiles(path.resolve('Quay.svg'));await el('post').waitFor();await settle();let other=await get('B');eq('B layers',other.layers,['Purple','Bridge']);await selected('post');await shot('active-B');let fB=await transfer('B','#tool_save');eq('Save B name',files.at(-1).suggested,'Quay.svg')
  await undo();eq('undo to A',ident(await get('back A')),ident(a));await selected('bay');let fA=await transfer('backA');eq('SaveAs A name',files.at(-1).suggested,'Dawn.svg')
  await redo();eq('redo B',ident(await get('back B')),ident(other));await selected('post');await transfer('backB');eq('SaveAs B name',files.at(-1).suggested,'Quay.svg')
  await fresh(fA);await selected();await seq('ArrowRight');closeTo('reopened A edit',(await get('A edit')).els.bay.box[0],15)
  await fresh(fB,'post');await selected('post');await seq('ArrowDown');closeTo('reopened B edit',(await get('B edit')).els.post.box[1],92)
 }



 }catch(e){info.exception=e.stack;console.log('STOP',stem,e.message.slice(0,350));try{await get('error');await shot('error')}catch{}}
 finally{await close();fs.writeFileSync(stem+'.json',JSON.stringify(info,null,1));console.log(stem,checks.length,'checks',errors)}
}
;(async()=>{b=await launch();try{await Promise.all(screens.map(async size=>{for(let key of cases)await run(size,key)}))} finally{await b.close()}})()

