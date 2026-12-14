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
  els[e.id||e.localName+Object.keys(els).length]={attr:Object.fromEntries([...e.attributes].map(x=>[x.name,x.value])),txt:e.textContent,box:[b.x,b.y,b.width,b.height],rect:[r.x,r.y,r.width,r.height],fill:style.fill,stroke:style.stroke}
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


 if(key==='text'){
  await edit();let a=await get('editing');eq('text focus',a.focus,'text')
  await seq('End');await comp('咬');await comp('舀');await comp('',true)
  const str=s=>s.els.pilot?.txt
  a=await get('組字');eq('兩次提交後取消',str(a),'Juno咬舀');eq('two commits',a.undo,base.undo+2)
  await seq(z);await k.type('vq');a=await get('撤銷後連打');eq('undo type',str(a),'Juno咬vq')
  await seq('ArrowLeft');await k.type('k');a=await get('游標');eq('insert',str(a),'Juno咬vkq')
  await seq(z,y,'End');await k.type('wb');a=await get('重做後連打');eq('redo type',str(a),'Juno咬vkqwb')
  await seq(z,r,'Home');await k.type('Fm');a=await get('重做後開頭');eq('Shift redo type',str(a),'FmJuno咬vkqwb')
  await seq('End');await comp('窈');await seq(z,'Escape');await edit();await seq(y);await k.type('A');a=await get('重入後重做');ck('reopen redo',str(a)?.includes('窈')&&str(a)?.includes('A'),str(a),'contains 窈 and A')
  await shot('text');await seq('Escape');let file=await transfer('text');await fresh(file);eq('new context',str(await get('reopened')),str(a));await edit();await seq('End');await k.type('X');eq('continue',str(await get('continued')),str(a)+'X')
 }

 if(key==='newtext'){
   const box=await p.locator('#svgcontent').boundingBox();await act('#tool_text');await tap(box.x+70,box.y+101);await k.type('Z5mo');await seq('ArrowLeft','Backspace');await comp('咬');await comp('舀');await comp('',true)
   let a=await get('new');const id=a.selection[0], txt=s=>s.els[id]?.txt;eq('new text',txt(a),'Z5咬舀o');await seq(z);eq('new undo',txt(await get('new undo')),'Z5咬o');await seq(y);eq('new redo',txt(await get('new redo')),'Z5咬舀o')
   await undo();eq('button undo',txt(await get('button undo')),'Z5咬o');await redo();eq('button redo',txt(await get('button redo')),'Z5咬舀o')
   await seq(z);eq('canvas undo',txt(await get('canvas undo')),'Z5咬o');await seq(r);eq('canvas redo',txt(await get('canvas redo')),'Z5咬舀o')
   await seq(z,y);eq('canvas redo Y',txt(await get('canvas redo Y')),'Z5咬舀o')
   let file=await transfer('created');await fresh(file);eq('reopen',txt(await get('created again')),'Z5咬舀o')
 }
 if(key==='docs'){
  const ident=s=>[s.filename,s.doc,s.layers,Object.keys(s.els).sort()]
  await open('Dawn.svg','bay');const a=await get('A');await undo();eq('blank',ident(await get('blank')),ident(base));await redo();eq('redo A',ident(await get('redo A')),ident(a))
  await act('#main_button');const c=p.waitForEvent('filechooser');await act('#tool_open');await (await c).setFiles([]);await settle();const no=await get('cancel');eq('cancel file',ident(no),ident(a));eq('cancel undo',no.undo,a.undo)
  await open('Quay.svg','post');let other=await get('B');eq('B layers',other.layers,['Purple','Bridge']);let fB=await transfer('B','#tool_save');eq('Save B name',files.at(-1).suggested,'Quay.svg')
  await undo();eq('undo to A',ident(await get('back A')),ident(a));let fA=await transfer('backA');eq('SaveAs A name',files.at(-1).suggested,'Dawn.svg')
  await redo();eq('redo B',ident(await get('back B')),ident(other));await transfer('backB');eq('SaveAs B name',files.at(-1).suggested,'Quay.svg')
  await fresh(fA);await selected();await seq('ArrowRight');closeTo('reopened A edit',(await get('A edit')).els.bay.box[0],15)
  await fresh(fB,'post');await selected('post');await seq('ArrowDown');closeTo('reopened B edit',(await get('B edit')).els.post.box[1],92)
 }


 }catch(e){info.exception=e.stack;console.log('STOP',stem,e.message.slice(0,350));try{await get('error');await shot('error')}catch{}}
 finally{await close();fs.writeFileSync(stem+'.json',JSON.stringify(info,null,1));console.log(stem,checks.length,'checks',errors)}
}
;(async()=>{b=await launch();try{await Promise.all(screens.map(async size=>{for(let key of cases)await run(size,key)}))} finally{await b.close()}})()

