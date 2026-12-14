const fs=require('node:fs'),path=require("node:path"),h=require('../replay-support/editor.cjs')
process.chdir(__dirname)
const site='../reviewed-v26/site', upstream='/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor'
const run=async(suite,jobs,sizes=h.screens)=>{
 const b=await h.launch()
 try{for(const size of sizes){for (let [name,fn] of Object.entries(jobs)){
 const dir=suite+'/'+size[0]+'/'+name;fs.mkdirSync(dir,{recursive:true})
 const log={size,name,dir,errors:[],events:[],steps:[],downloads:[],checks:[]}
 const write=()=>fs.writeFileSync(dir+'/trace.json',JSON.stringify(log,null,1))
 let handle
 try{handle=await setup(b,size,dir,log);await fn(handle);log.done=true}
 catch(e){log.abort=e.stack||e.message;await handle?.shot('abort').catch(()=>{});await handle?.snap('中止').catch(()=>{})}
 finally{await handle?.close();write();console.log(dir,log.abort?.split('\n')[0]||'',log.checks.filter(a=>!a.ok).map(c=>c.what).join(','),log.steps.length,log.downloads.length,log.errors.length)}
 }}}finally{await b.close()}
}
async function setup(b,size,dir,log){
 const [w,ht]=size,m=w<600
 let e,p,c,cdp,session=0
 const close=async()=>{if(c)await c.close();c=undefined}
 const goto=async(file='lagoon.svg',id='reef',base=site,same=false)=>{
  if(!same){await close();c=await h.editorContext(b,base,size,log.errors)}
  e=await h.openEditorPage(c);p=e.page;session++
  p.setDefaultTimeout(4300);cdp=await c.newCDPSession(p)
  p.on("console",msg=>{let t=msg.text();if(t.startsWith('review:'))log.events.push([session,...JSON.parse(t.slice(7))])})
  await p.evaluate(()=>{
   for (const name of ['pointerdown','pointerup','touchstart','touchend','click','focusin','focusout','keydown','beforeinput','input','change','paste','cut','compositionstart','compositionend','compositionupdate','select','cancel']) {
    document.addEventListener(name,ev=>{
     const a=ev.composedPath()[0]
     console.debug('review:'+JSON.stringify([Math.round(ev.timeStamp*10)/10,ev.type,ev.isTrusted,ev.target.id,a.localName,ev.key||ev.data||ev.pointerType||'',ev.inputType||'',a.value,a.selectionStart,a.selectionEnd,a.selectionDirection,document.activeElement.id,ev.ctrlKey,ev.metaKey,ev.shiftKey]))
    },{capture:true,passive:true})
   }
  })
  if(file)await open(file,id)
 }
 const q=s=>p.locator(s),act=(s,o)=>e.act(s,o),settle=()=>e.settle(),key=k=>p.keyboard.press(k),type=t=>p.keyboard.type(t),shot=async n=>{await p.screenshot({path:dir+'/'+n+'.png'})}
 const menu=async action=>{if(!await q(action).isVisible())await act('#main_button');if(!await q(action).isVisible()){await settle();if(!await q(action).isVisible())await act('#main_button')}}
 const open=async (file,id)=>{await menu('#tool_open');const [ch]=await Promise.all([p.waitForEvent('filechooser'),act('#tool_open')]);await ch.setFiles(file?path.resolve(file):[]);if(id)await q('#svgcontent #'+id).waitFor({state:'attached'});await settle()}
 const save=async (tag,action='as',immediate)=>{let sel=action==='json'?'#palette-export':action==='as'?'#tool_save_as':'#tool_save'
  if(action!=='json'){await act('#main_button');await settle();if(!await q(sel).isVisible())await act('#main_button')}
  let [dl]=await Promise.all([p.waitForEvent('download'),act(sel)])
  if(immediate)await immediate()
  let file=dir+'/'+tag+(action==='json'?'.json':'.svg');await dl.saveAs(file)
  log.downloads.push({file,action,name:dl.suggestedFilename()});return file}
 const by=(id,opts={})=>act('#svgcontent #'+id,opts)
 const pos=async (id,char,side=.48)=>q('#svgcontent #'+id).evaluate((n,[i,s])=>{
    let b=n.getExtentOfChar(i),pt=new DOMPoint(b.x+s*b.width,b.y+.45*b.height).matrixTransform(n.getScreenCTM());return [pt.x,pt.y]
 },[char,side])
 const tap=(x,y)=>m?p.touchscreen.tap(x,y):p.mouse.click(x,y)
 const hit=async(id,i,s)=>tap(...await pos(id,i,s))
 const edit=async(id,i=1,s=.55)=>{let [x,y]=await pos(id,i,s);if(m){await tap(x,y);await tap(x,y)}else await p.mouse.dblclick(x,y)}
 const drag=async ([x,y],[a,d],steps=12)=>{if(m){await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});for(let i=1;i<=steps;i++)await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+(a-x)*i/steps,y:y+(d-y)*i/steps}]});await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]})}else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(a,d,{steps});await p.mouse.up()}}
 const state=async()=>p.evaluate(()=>{
   let a=document.activeElement,f=[a.id||a.tagName]
   while(a?.shadowRoot?.activeElement){a=a.shadowRoot.activeElement;f.push(a.id||a.tagName)}
   const t=document.getElementById("text"),root=document.querySelector('#svgcontent'),canvas=window.svgEditor.svgCanvas,H=canvas.undoMgr, pal=document.querySelector('#palette-list')
   const attrs=n=>Object.fromEntries([...n.attributes].map(a=>[a.name,a.value]))
   const shapes={}
   for(let n of root.querySelectorAll('text,tspan,circle,rect,path,g,line,ellipse')) {
    const css=getComputedStyle(n), bb=n.getBBox()
    shapes[n.id||n.localName]={...attrs(n),box:[bb.x,bb.y,bb.width,bb.height],fillCSS:css.fill,strokeCSS:css.stroke,txt:/text|tspan/.test(n.localName)?n.textContent:undefined}
   }
   let inputs={}
   for(let id of ['elem_id','elem_class','rect_width','rect_height','rect_rx','selected_x','selected_y','angle','opacity','blur']){let n=document.getElementById(id);if(!n?.getClientRects().length)continue;while(n?.shadowRoot)n=n.shadowRoot.querySelector("input, elix-input, elix-number-spin-box, [part=input]");if(n)inputs[id]=n.value}
   const caret=Array.from(document.querySelectorAll('[id*=cursor],[id*=text_select],[id*=textsel],[id*=text_select] rect')).filter(n=>n.getClientRects().length).map(n=>[n.id,attrs(n)])
   return {v:[innerWidth,innerHeight],name:document.querySelector('#title_panel')?.innerText,dimensions:[root.getAttribute("width"),root.getAttribute("height")],layers:Array.from(root.querySelectorAll(':scope > g > title')).map(n=>n.textContent),f,focus:[a.value,a.selectionStart,a.selectionEnd,a.selectionDirection],t:[t.value,t.selectionStart,t.selectionEnd,t.selectionDirection],caret,shapes,inputs,sel:canvas.getSelectedElements().filter(Boolean).map(n=>n.id).sort(),h:[H.getUndoStackSize(),H.getRedoStackSize(),H.getNextUndoCommandText()],palette:[pal?.selectedOptions[0]?.textContent,Array.from(pal?.options||[]).map(o=>o.textContent),Array.from(document.querySelectorAll("button[data-color]")).slice(0,5).map(n=>n.dataset.color)]}
 })
 const snap=async(label,more={})=>{const a={session,label,...more,...await state()};log.steps.push(a);return a}
 const check=(what,ok,actual,expected)=>log.checks.push({what,ok:!!ok,actual,expected})
 const field=async (id,txt,commit='Enter',method='type',mod='Control')=>{
   await act('#'+id+' input');await key(mod+'+a')
   if(method==='insert')await p.keyboard.insertText(txt)
   else if(method==='paste')await key('Control+v')
   else await type(txt)
   if(commit==='away')await by('kite')
   else if(commit?.startsWith('#'))await act('#'+id+' '+commit)
   else if(commit)await key(commit)
 }
 const ime=text=>cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
 const imeCommit=text=>cdp.send('Input.insertText',{text})
 const step=async (what,k)=>{await key(k);return snap(what)}
 const history=async (what,mode='tool',redo='Control+y')=>{let hist=[];for(const k of ['undo','redo']){if(mode==='tool')await act('#tool_'+k);else await key(k==='undo'?mode+'+z':redo);hist.push(await snap(what+'/'+k))}return hist}
 return {get p(){return p},get cdp(){return cdp},dir,m,w,ht,log,check,goto,close,open,save,q,act,by,tap,drag,pos,edit,hit,settle,key,type,shot,snap,state,step,field,ime,imeCommit,history,menu}
}
module.exports={run,site,upstream,h}
