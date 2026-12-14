const {launch,editor,screens,selection,snapshot}=require('../replay-support/editor.cjs')
const fs=require('node:fs'),path=require('node:path')
const fixed='../reviewed-v18/site'
let b
const suite={}
const root=process.argv[2], cases=process.argv.slice(3)
fs.mkdirSync(root,{recursive:true})
async function run(size,key){
 const site=key.endsWith('-v18')?fixed:'/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor'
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

 if(key==='canvas'||key==='canvas-v18'||key==='spinner'||key==='spinner-v18'){
  const spin=key.startsWith('spinner')
  await selected();await get('open preferences');await act('#main_button');await act('#tool_editor_prefs');await p.locator('#base_unit').selectOption('in');await act('#tool_prefs_save');await settle()
  await selected();const source=await get('inches');eq('document after preferences',source.doc,['228','161'])
  if(spin){await field('rect_rx','1.135in','ArrowDown');const a=await get('1.135in ArrowDown');a.shown=await input('rect_rx').inputValue();console.log(w,key,'draft',a.els.bay.geo.rx,a.shown);closeTo('rx',a.els.bay.geo.rx,12.96,.012);await seq('Tab');await get('after Tab')}
  await shot('before');const f=await transfer(spin?'stepped':'inches');console.log(w,key,fs.readFileSync(f,'utf8').split('\n')[1])
  await fresh(f,'flag');const a=await get('reopened');console.log(w,key,a.doc,a.els.bay.geo);eq('dimensions',a.doc,source.doc);await shot('reopened')
 }

 }catch(e){info.exception=e.stack;console.log('STOP',stem,e.message.slice(0,350));try{await get('error');await shot('error')}catch{}}
 finally{await close();fs.writeFileSync(stem+'.json',JSON.stringify(info,null,1));console.log(stem,checks.length,'checks',errors)}
}
;(async()=>{b=await launch();try{await Promise.all(screens.map(async size=>{for(let key of cases)await run(size,key)}))} finally{await b.close()}})()

