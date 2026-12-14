const native=require('./native-picker.cjs');
const {launch,screens,editor,snapshot}=require('../helpers/editor.cjs')
const fs=require("fs"),path=require("path")
const A='inputs/Pine-Ridge.svg',B='inputs/Sky-Berries.svg',U='inputs/original.svg',N='inputs/current.svg'
const SITE='../site'
function saveData(filename,obj){fs.writeFileSync(filename,JSON.stringify(obj,null,1))}
const state=()=>{let c=window.svgEditor.svgCanvas,root=document.getElementById("svgcontent"),f=document.activeElement,chain=[];while(f){chain.push(f.id||f.localName);if(!f.shadowRoot?.activeElement)break;f=f.shadowRoot.activeElement}
let t=document.querySelector("#text"),a=x=>Object.fromEntries([...x.attributes].map(v=>[v.name,v.value])), rect=e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}, style=e=>[getComputedStyle(e).fill,getComputedStyle(e).stroke],s=document.querySelector('#palette-list')
return {screen:[innerWidth,innerHeight],size:[root.getAttribute('width'),root.getAttribute('height')],name:document.querySelector('#title_panel')?.innerText,view:rect(root),layers:Array.from(root.querySelectorAll(':scope>g'),g=>[g.querySelector('title')?.textContent,g.style.pointerEvents]),focus:chain,active:[f?.value,f?.selectionStart,f?.selectionEnd,f?.selectionDirection],selected:c.getSelectedElements().filter(Boolean).map(e=>e.id),history:[c.undoMgr.getUndoStackSize(),c.undoMgr.getRedoStackSize(),c.undoMgr.getNextUndoCommandText()],palette:[s?.value,s?.selectedOptions?.[0]?.textContent,Array.from(s?.options||[],e=>e.text),Array.from(document.querySelectorAll('[title^="Fill with "]'),e=>e.title.split(" ")[2]).slice(0,8)],text:[t.value,t.selectionStart,t.selectionEnd,t.selectionDirection],objects:Object.fromEntries(Array.from(root.querySelectorAll('g[id],rect,line,circle,path,ellipse,text,tspan'),e=>[e.id,{...a(e),...(e.tagName.match(/text|tspan/)?{content:e.textContent}:{}),paint:style(e),bounds:rect(e)}])),cursor:[...document.querySelectorAll('[id*="cursor"],[id*="text_select"],[id*="text_sel"],[id*="caret"]')].map(e=>[e.id,rect(e),e.getAttribute("visibility")])}}
async function session(b,size,name,fn,site=SITE){
let [width,height]=size,dir='runs/'+name+'/'+width,errors=[],events=[],out={dir,size,errors,steps:[],checks:[],downloads:[]}
fs.mkdirSync(dir,{recursive:true})
let h
try{
h=await editor(b,site,size,errors);let {page:p,act,settle}=h
p.setDefaultTimeout(2300);let mobile=width<600,cdp=await p.context().newCDPSession(p),k=p.keyboard,key=x=>k.press(x),loc=s=>p.locator(s),read=()=>p.evaluate(state)
p.on('console',m=>{let t=m.text();if(t.startsWith('EV:'))events.push(JSON.parse(t.slice(3)))})
p.on('dialog',async d=>{events.push([Date.now(),'dialog',d.type(),d.message()]);await d.accept('Iris Coast')})
await p.evaluate(()=>{for(let n of ['focusin','focusout','keydown','beforeinput','input','keyup','change','cancel','click','dblclick','pointerdown','pointerup','touchstart','touchend','compositionstart','compositionupdate','compositionend','selectionchange'])document.addEventListener(n,e=>{
let p=e.composedPath(),f=p[0];if(n==='selectionchange') {f=document.activeElement;while(f?.shadowRoot?.activeElement)f=f.shadowRoot.activeElement}
console.debug('EV:'+JSON.stringify([Math.round(performance.now()*10)/10,n,e.isTrusted,p.slice(0,7).map(x=>x.id||x.tagName).filter(Boolean).join('/'),e.key||e.data||e.pointerType||'',e.inputType||e.detail||'',f?.value,f?.selectionStart,f?.selectionEnd,f?.selectionDirection,e.clientX,e.clientY,e.ctrlKey,e.metaKey,e.shiftKey]))
},true)})
let shot=async tag=>p.screenshot({path:dir+'/'+tag+'.png'})
let mark=async(tag,pic=false)=>{let s=await read();out.steps.push({tag,ev:events.length,...s});if(pic)await shot(tag);return s},check=(tag,actual,expect,pass=JSON.stringify(actual)===JSON.stringify(expect))=>{out.checks.push({tag,actual,expect,pass});return pass}
let touch=async (type,point,mods=0)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:point?[{x:point[0],y:point[1],radiusX:1,radiusY:1}]:[],modifiers:mods})
let point=async([x,y],times=1,shift=false)=>{if(shift)await k.down('Shift');try{if(mobile)for(let i=0;i<times;i++){await touch('Start',[x,y],shift?8:0);await touch('End',null,shift?8:0)}else await p.mouse.click(x,y,{clickCount:times})}finally{if(shift)await k.up('Shift')}}
let drag=async(a,z,steps=9)=>{if(mobile){await touch('Start',a);for(let i=1;i<=steps;i++)await touch('Move',a.map((v,j)=>v+(z[j]-v)*i/steps));await touch('End')}else{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...z,{steps});await p.mouse.up()}}
let abs=async(x,y)=>loc('#svgcontent').evaluate((e,[x,y])=>{let p=new DOMPoint(x,y).matrixTransform(e.getScreenCTM());return[p.x,p.y]},[x,y])
let shape=async(id,shift=false)=>act('#svgcontent #'+id,shift?{modifiers:['Shift']}:{})
let enter=async(selector,value,how="type")=>{if(how==="paste"){let pad=await p.context().newPage();await pad.setContent('<textarea></textarea>');if(mobile)await pad.locator("textarea").tap();else await pad.locator("textarea").click();await pad.keyboard.insertText(value);await pad.keyboard.press("Control+a");await pad.keyboard.press("Control+c");await pad.close()}await act(selector);await key("Control+a");if(how==="paste"){await key('Control+v')}else if(how==="insert")await k.insertText(value);else await k.type(value)}
let field=async(id,value,finish="Enter",how="type")=>{await enter('#'+id+' input',value,how);if(typeof finish==='function')await finish();else if(finish)await key(finish)}
let currentFile=null;
let pick=async(sel,file)=>{let copy=null;if(file){copy=path.resolve(dir,'opened-inputs',path.basename(file));fs.mkdirSync(path.dirname(copy),{recursive:true});fs.copyFileSync(path.resolve(file),copy)}await act(sel);await native.choose('read',copy,dir,events);if(copy)currentFile=copy}
let open=async(file=A,id='jetty')=>{await act('#main_button');await pick('#tool_open',file);if(file&&id)await loc('#svgcontent #'+id).waitFor({state:'attached'})}
let download=async(tag,action='#tool_save_as',after)=>{let name=(await p.locator('#title_panel').innerText()).trim();if(action.startsWith('#tool_'))await act('#main_button');let target=currentFile,previous=target&&fs.existsSync(target)?fs.statSync(target).mtimeMs:null;if(action==='#tool_save_as'){target=path.resolve(dir,'native-saved',tag,name);fs.mkdirSync(path.dirname(target),{recursive:true});previous=null}await act(action);if(action==='#tool_save_as'){await native.choose('write',target,dir,events);currentFile=target}await native.written(target,previous);let file=dir+'/'+tag+'.svg';fs.copyFileSync(target,file);out.downloads.push({tag,name,file,event:events.length,transfer:'native-file-system-access',nativePath:target});if(after)await after();return file}
let undo=()=>act('#tool_undo'),redo=()=>act('#tool_redo')
let im=async words=>{for(let text of words)await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})}
let ime=async (v,al='ㄖ')=>{await im([al,al+'ㄨ']);if(v)await cdp.send('Input.insertText',{text:v});else await im([''])}
let api={...h,p,loc,events,out,dir,errors,size,width,height,mobile,cdp,k,key,read,shot,mark,check,point,drag,abs,shape,enter,field,pick,open,download,undo,redo,im,ime}
check('viewport', (await read()).screen,size)
await fn(api)
}catch(e){out.stop=e.stack?.slice(0,1640)||String(e);try{out.stopState=await h.page.evaluate(state);await h.page.screenshot({path:dir+'/stopped.png'})}catch{}}
finally{
if(h)await h.page.context().close().catch(()=>{})
saveData(dir+'/data.json',out);fs.writeFileSync(dir+'/events.json',JSON.stringify(events));console.log(name,width,out.checks.length,'checks',out.checks.filter(c=>!c.pass).map(c=>c.tag).join(','),out.stop?.split('\n').slice(0,2).join(' ')||'',errors.length?'errors:'+errors.length:'')
}return out}
async function run(tasks){let b=await launch();try{for(let [name,fn] of Object.entries(tasks)){if(process.argv[2]&&!new RegExp(process.argv[2]).test(name))continue;let sizes=screens.filter(([w])=>!process.argv[3]||process.argv[3].includes(String(w)));if(process.env.SERIAL)for(let s of sizes)await session(b,s,name,fn);else await Promise.all(sizes.map(s=>session(b,s,name,fn)))}}finally{await b.close()}}
module.exports={launch,screens,editor,snapshot,fs,path,A,B,U,N,SITE,state,run,session,saveData}
