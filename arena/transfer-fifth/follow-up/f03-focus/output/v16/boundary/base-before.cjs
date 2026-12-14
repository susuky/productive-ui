const {launch,editor,screens,selection,snapshot,openEditorPage}=require('../../../replay-support/editor.cjs')
const fs=require('node:fs'),path=require('node:path')
const site='../../../reviewed-v15/site'
const cases={}
const add=(name,fn)=>cases[name]=fn
const close=(x,y,tol=.01)=>Math.abs(x-y)<tol
const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
async function one(browser,size,name,run){
 const [w,h]=size,m=w<600,dir=run+'/'+w+'/'+name
 fs.mkdirSync(dir,{recursive:true})
 const t={size,name,checks:[],actions:[],errors:[],downloads:[],states:[],screens:[]},contexts=[]
 const check=(label,ok,actual,expected)=>{let row={label,ok:!!ok,actual,expected};t.checks.push(row);if(!ok)console.log(w,name,label,JSON.stringify(actual)?.slice(0,230),'vs',JSON.stringify(expected)?.slice(0,120));return ok}
 const same=(l,x,y)=>check(l,eq(x,y),x,y)
 let ev,e,p,cdp
 const log=(...row)=>t.actions.push(row)
 const S=s=>p.locator(s)
 const act=async(s,opts={})=>{log(m?'tap':'click',s,opts);await e.act(s,opts)}
 const K=async(...ks)=>{log('keys',...ks);for(let k of ks)await p.keyboard.press(k)}
 const type=async s=>{log('type',s);await p.keyboard.type(s)}
 const settle=()=>e.settle()
 const shot=async f=>{t.screens.push(f+'.png');await p.screenshot({path:dir+'/'+f+'.png'})}
 const stat=async label=>{
 let obj=await p.evaluate(()=>{
 const a=document.activeElement,svg=document.getElementById('svgcontent'),c=window.svgEditor.svgCanvas,M=c.undoMgr,b=document.querySelector('#text'),dock=document.querySelector('#palette-dock'),pl=document.querySelector('#palette-list')
 const shape={}
 for(let el of svg.querySelectorAll('*:is(text,tspan,rect,circle,path,g,ellipse,line)')){
 let box=el.getBBox(),style=getComputedStyle(el);let obj={text:/^(text|tspan)$/.test(el.localName)?el.textContent:undefined,attr:Object.fromEntries([...el.attributes].map(x=>[x.name,x.value])),bbox:[box.x,box.y,box.width,box.height],fill:style.fill,stroke:style.stroke}
 if(el.localName==='text'){obj.glyphs=Array.from({length:el.getNumberOfChars()},(_,i)=>{let q=el.getStartPositionOfChar(i).matrixTransform(svg.getScreenCTM().inverse().multiply(el.getScreenCTM()));return[q.x,q.y]});obj.xml=el.outerHTML}
 shape[el.id||'layer']=obj
 }
 return {sel:c.getSelectedElements().filter(Boolean).map(el=>el.id).sort(),f:a?.id||a?.tagName,mode:c.getMode(),input:[b.value,b.selectionStart,b.selectionEnd],title:document.querySelector('#title_panel').innerText.trim(),doc:[svg.getAttribute('width'),svg.getAttribute('height'),svg.getAttribute('viewBox'),[...svg.querySelectorAll(':scope > g > title')].map(e=>e.textContent)],hist:[M.getUndoStackSize(),M.getRedoStackSize(),M.getNextUndoCommandText()],pal:pl&&[pl.value,[...pl.options].map(o=>o.value),[...dock.querySelectorAll('button[data-color]')].map(o=>o.dataset.color)],shape}
 });if(label){obj.label=label;t.states.push(obj)}return obj}
 const sel=()=>selection(p)
 const target=async (id,shift=false,pos)=>{await act('#svgcontent #'+id,{...(shift?{modifiers:['Shift']}:{}),...(pos?{position:pos}:{})});await settle()}
 const focus=()=>p.evaluate(()=>document.activeElement?.id||document.activeElement?.tagName)
 const edit=async id=>{await act('#tool_text');await act('#svgcontent #'+id);same('text-focus-'+id,await focus(),'text')}
 const get=(s)=>S('#'+s+' input').inputValue()
 const field=async (id,v,key='Enter',method='type')=>{await act('#'+id+' input');await K('Control+a');if(method==='type')await type(v);else if(method==='paste'){log('clipboard',v);let clip=await p.context().newPage();await clip.goto('data:text/plain,'+encodeURIComponent(v));await clip.keyboard.press('Control+a');await clip.keyboard.press('Control+c');await clip.close();await p.bringToFront();await K('Control+v')}else{log('insertText',v);await p.keyboard.insertText(v)}if(key)await K(key)}
 const menu=async()=>{await act('#main_button');await settle();if(!await S('#tool_open').isVisible()){log('menu closed on first click, repeat');await shot('menuClosed-'+t.downloads.length);await act('#main_button')}}
 const enter=async (file,id)=>{log('menu: Open',file,id);await menu();const [ch]=await Promise.all([p.waitForEvent('filechooser'),act('#tool_open')]);await ch.setFiles(path.resolve(file));await S('#svgcontent #'+id).waitFor();await settle();return stat('open '+file)}
 const fresh=async (file,id,sameStorage=false)=>{log(sameStorage?'new tab':'new context',w,h);e=sameStorage?await openEditorPage(p.context()):await editor(browser,site,size,t.errors);p=e.page;if(!sameStorage)contexts.push(p.context());p.setDefaultTimeout(4500);cdp=await p.context().newCDPSession(p);let a=await p.evaluate(()=>[innerWidth,innerHeight,navigator.language,devicePixelRatio,navigator.maxTouchPoints>0]);same('CSS/locale/DPR/touch',a,[w,h,'en-US',1,m]);return file?enter(file,id):stat('blank')}
 const save=async (tag,as=true)=>{let s=as?'#tool_save_as':'#tool_save';log('menu',s,tag);let file=dir+'/'+tag+'.svg',n;await menu();let [d]=await Promise.all([p.waitForEvent('download'),act(s)]);await d.saveAs(file);n=d.suggestedFilename();await settle();t.downloads.push({file,name:n,action:s});return file}
 const hist=async (redo=false,keys=false)=>{if(keys)await K(redo?'Control+y':'Control+z');else await act(redo?'#tool_redo':'#tool_undo');await settle();return stat(redo?'redo':'undo')}
 const ime=async (pre,final)=>{log('CDP Input.imeSetComposition',pre,final);for(let text of pre)await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});if(final)await cdp.send('Input.insertText',{text:final});else await cdp.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0})}
 const point=async (x,y,shift=false)=>{log(m?'touch':'mouse',x,y,shift);if(shift)await p.keyboard.down('Shift');if(m)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);if(shift)await p.keyboard.up('Shift')}
 const drag=async (x,y,u,v)=>{log(m?'touch drag':'drag',x,y,u,v);if(m){let send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await send('touchStart',x,y);for(let i=1;i<=8;i++)await send('touchMove',x+(u-x)*i/8,y+(v-y)*i/8);await send('touchEnd')}else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(u,v,{steps:8});await p.mouse.up()}await settle()}
 const origin=async()=>S('#svgcontent').evaluate(el=>{let c=el.getScreenCTM();return [c.e,c.f,c.a,c.d]})
 const at=async(x,y)=>{let [a,b,c,d]=await origin();return point(a+x*c,b+y*d)}
 const fixture='Pebble.svg',music='Beat.svg'
 try{await cases[name]({t,w,h,m,dir,log,check,same,act,menu,K,type,stat,shot,settle,S,sel,target,focus,edit,get,field,fresh,enter,save,hist,ime,point,drag,origin,at,fixture,music,p:()=>p,cdp:()=>cdp})}
 catch(e){t.exception=e.stack;console.log(w,name,'exception',e.message.slice(0,330));if(p&&!p.isClosed()){try{await shot('interruption');await stat('interruption')}catch{}}}
 finally{for(let c of contexts)await c.close();fs.writeFileSync(dir+'/record.json',JSON.stringify(t,null,1));console.log(w,name,'end',t.checks.length,'fail',t.checks.filter(c=>!c.ok).length,'errors',t.errors.length)}
}
async function run(){
 const [dir,...names]=process.argv.slice(2);if(!dir||fs.existsSync(dir))throw new Error('Use an unused run directory');fs.mkdirSync(dir)
 await Promise.all(screens.filter(([w])=>!process.env.SIZE||process.env.SIZE==w).map(async size=>{const b=await launch();try{for(let name of (names.length?names:Object.keys(cases)))await one(b,size,name,dir)}finally{await b.close()}}))
}
module.exports={add,run,close,eq,fs}
