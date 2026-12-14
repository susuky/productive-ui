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


 if(key==='palette'){
   const dock=async()=>{if(!await p.locator('#palette-dock').isVisible())await act('#palette-toggle')}
   const write=async(sel,v)=>{await act(sel);await seq('Control+a');await k.type(v)}
   const capture=async l=>{
     const a=await get(l)
     a.palette=await p.evaluate(()=>{const list=document.querySelector('#palette-list');return [[...list.options].map(e=>e.text),list.value,[...document.querySelectorAll('#palette-swatches button')].map(e=>e.dataset.color)]})
     const answer=[a.palette,a.els.bay?.fill,a.els.bay?.geo.x,a.filename]
     console.log(w,l,JSON.stringify(answer).slice(0,145),a.undo,a.redo)
     return answer
   }
   const upload=async file=>{let [fc]=await Promise.all([p.waitForEvent('filechooser'),act('#palette-import')]);await fc.setFiles(path.resolve(file));await settle()}
   const order=[]
   await selected();await dock();order.push(await capture('original'));await act('#palette-new');await write('#palette-name','Blue Harbor');await write('[aria-label="Hex color 1"]','#8E3572');await act('#palette-add');await write('[aria-label="Hex color 2"]','#22BA9E');await act('#palette-add');await write('[aria-label="Hex color 3"]','#472CB8');await act('#palette-save')
   order.push(await capture('new'));eq('palette new',order.at(-1)[0][2],['#8E3572','#22BA9E','#472CB8'])
   await act('[data-color="#22BA9E"]');order.push(await capture('fill'));eq('fill swatch',order.at(-1)[1],'rgb(34, 186, 158)')
   await act('#palette-edit');console.log('edit buttons',await p.locator('#palette-dialog button').evaluateAll(es=>es.map(e=>e.id||e.title)));await write('#palette-name','Sail Light');await act('#palette-save');order.push(await capture('rename'))
   await act('#palette-edit');await write('[aria-label="Hex color 1"]','#4929E2');await act('#palette-save');order.push(await capture('recolor'))
   await hit('bay');await seq('ArrowRight');order.push(await capture('move'));eq('move X',order.at(-1)[2],15)
   await act('#palette-edit');await act('[aria-label="Move color 3 up"]');await act('#palette-save');order.push(await capture('reorder'))
   await act('#palette-edit');await act('[aria-label="Remove color 2"]');await act('#palette-save');order.push(await capture('remove'));eq('swatches sorted',order.at(-1)[0][2],['#4929E2','#22BA9E'])
   const download=stem+'-export.json';let [d]=await Promise.all([p.waitForEvent('download'),act('#palette-export')]);await d.saveAs(download);info.paletteDownload={file:download,suggested:d.suggestedFilename()}
   await act('#palette-edit');await act('#palette-save');eq('noop palette',await capture('noop'),order.at(-1))
   await upload(download);order.push(await capture('import duplicate'));await shot('duplicate')
   for(let i=order.length-2;i>=0;i--){await undo();eq('undo '+i,await capture('undo '+i),order[i])}
   for(let i=1;i<order.length;i++){await redo();eq('redo '+i,await capture('redo '+i),order[i])}
   await act('#palette-toggle');const file=await transfer('mixed')
   await fresh(file);await dock();await upload(download);await capture('new context');await hit('bay');await act('[data-color="#4929E2"]');const colored=await capture('imported fill');eq('imported fill',colored[1],'rgb(73, 41, 226)');await act('#palette-toggle')
   const painted=await transfer('imported');await fresh(painted);await hit('bay');await seq('ArrowLeft');const after=await get('new edit');eq('new color reopened',after.els.bay.fill,'rgb(73, 41, 226)');eq('continued editing',after.els.bay.geo.x,14)
 }


 }catch(e){info.exception=e.stack;console.log('STOP',stem,e.message.slice(0,350));try{await get('error');await shot('error')}catch{}}
 finally{await close();fs.writeFileSync(stem+'.json',JSON.stringify(info,null,1));console.log(stem,checks.length,'checks',errors)}
}
;(async()=>{b=await launch();try{await Promise.all(screens.map(async size=>{for(let key of cases)await run(size,key)}))} finally{await b.close()}})()

