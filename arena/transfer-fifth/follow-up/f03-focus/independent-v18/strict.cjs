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


 if(key==='native'){
  await selected();await get('before preference');await act('#main_button');await act('#tool_editor_prefs');await p.locator('#base_unit').selectOption('in');await act('#tool_prefs_save');await settle()
  const tests=[['rect_rx','0.185in','ArrowDown',17.76],['rect_rx','0.003in','ArrowDown',.288],['rect_rx','0.135','ArrowDown',12.96],['rect_rx','1.135in','ArrowDown',12.96],['rect_rx','0.185in','buttondown',17.76],['rect_rx','0.125in','Enter',12],['rect_width','24.15px','ArrowUp',120.15],['rect_height','26.38px','ArrowUp',122.38],['selected_x','15.43px','ArrowUp',111.43]]
  let i=0;const saves=[]
  for(const [id,val,action,expect] of tests){
    i++;const attr={rect_rx:'rx',rect_width:'width',rect_height:'height',selected_x:'x'}[id];const prop=s=>s.els.bay.geo[attr]
    await selected();let before=await get('before '+i);await field(id,val,action);let a=await get([id,val,action].join(' '));a.shown=await input(id).inputValue();closeTo(a.label,prop(a),expect,.012);console.log(w,i,a.label,prop(a),expect,a.shown)
    if(a.undo>before.undo){await undo();const u=await get('undo '+i);eq('undo '+i,prop(u),prop(before));await redo();const d=await get('redo '+i);eq('redo '+i,prop(d),prop(a))}
    const file=await transfer('p'+i);saves.push({file,attr,expect,i})
  }
  for(const {file,attr,expect,i} of saves){await fresh(file,'flag');const a=await get('reopen '+i);closeTo('reopen '+i,a.els.bay.geo[attr],expect,.012)}
 }


 if(['numeric','corners','limits','bases'].includes(key)){
  const names={rx:'rect_rx',height:'rect_height',width:'rect_width',x:'selected_x',y:'selected_y'}
  const geo=(s,k)=>s.els.bay.geo[k]
  const tests={
   numeric:[['height','0.355in','Tab',34.08,'paste'],['x','2.17mm','Enter',2.17*96/25.4],['y','6.7%','click',.067*161,'insert'],['width','2.07cm','Enter',2.07*96/2.54],['height','2.35pc','buttonup',38.6],['x','-6.24pt','ArrowDown',-9.32],['width','81.74px','ArrowUp',82.74,'paste'],['x','0','Enter',0],['y','-2.45','buttonup',-1.45],['x','7.25mm','Escape',0],['x','17.38px','Tab',17.38]],
   corners:[['rx','4.15%','Tab',.0415*228,'paste'],['rx','7.85px','ArrowDown',6.85],['rx','2.12mm','Enter',2.12*96/25.4],['rx','.318cm','click',.318*96/2.54],['rx','0.152in','buttondown',.152*96-1,'insert'],['rx','5.625pt','buttonup',8.5],['rx','.455pc','ArrowUp',8.28],['rx','10.47','Enter',10.47],['rx','0','Tab',0]],
   limits:[['rx','0.186mm','ArrowDown',.186*96/25.4],['rx','0.375pt','buttondown',.5],['rx','62.47pc','ArrowUp',999.52],['rx','999.345px','buttonup',999.345],['height','0.313px','ArrowDown',.313],['height','0.009cm','Tab',.009*96/2.54],['height','0.446','Tab',.446],['height','0','Enter',0],['height','0.42mm','ArrowDown',0.42*96/25.4],['height','-3.52','Enter',34],['height','21.62','Enter',21.62],['width','-15.7px','Tab',71],['width','.43px','ArrowDown',.43]],
   bases:[['rx','0.26','Enter',.26*96/2.54,'type','cm'],['rx','3.39','Tab',3.39*96/25.4,'type','mm'],['rx','.157','click',.157*96,'insert','in'],['rx','6.96','Enter',6.96*96/72,'type','pt'],['rx','0.47','Enter',.47*16,'type','pc'],['rx','9.55px','Enter',9.55,'type','mm'],['rx','.32cm','ArrowUp',.32*96/2.54+96/25.4,'type','mm'],['rx','1.8mm','buttonup',1.8*96/25.4+96/2.54,'type','cm']]
  }[key]
  const saved=[]
  let n=0
  for(const [attr,val,commit,expect,mode='type',unit] of tests){
   n++;if (n>1)await fresh();
   if(unit){await selected();await get('open settings '+unit);await act('#main_button');await act('#tool_editor_prefs');await p.locator('#base_unit').selectOption(unit);await act('#tool_prefs_save');await settle()}
   await selected();const l=[attr,val,commit,unit||'px'].join(' '),bef=await get('before '+l)
   await field(names[attr],val,commit,mode);const a=await get(l);a.shown=await input(names[attr]).inputValue();closeTo(l,geo(a,attr),expect,.012)
   if(attr==='rx')closeTo(l+' ry',geo(a,'ry'),expect,.012)
   if(geo(bef,attr)!==expect){
    eq(l+' commits',a.undo,bef.undo+1)
    await undo();const u=await get('undo '+l);closeTo(l+' undo',geo(u,attr),geo(bef,attr),.012)
    await redo();const rr=await get('redo '+l);closeTo(l+' redo',geo(rr,attr),expect,.012)
   } else eq(l+' no change',a.undo,bef.undo)
   let file=await transfer('v'+n)
   saved.push({l,attr,file,expect})
  }
  for(const {file,l,expect,attr} of saved){await fresh(file,'flag');const a=await get('reopen '+l);closeTo('reopen '+l,geo(a,attr),expect,.012);if(attr==='rx')closeTo('reopen '+l+' ry',geo(a,'ry'),expect,.012)}
 }


 }catch(e){info.exception=e.stack;console.log('STOP',stem,e.message.slice(0,350));try{await get('error');await shot('error')}catch{}}
 finally{await close();fs.writeFileSync(stem+'.json',JSON.stringify(info,null,1));console.log(stem,checks.length,'checks',errors)}
}
;(async()=>{b=await launch();try{await Promise.all(screens.map(async size=>{for(let key of cases)await run(size,key)}))} finally{await b.close()}})()

