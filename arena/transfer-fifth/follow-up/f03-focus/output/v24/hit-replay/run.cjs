const fs=require('fs'),path=require('path'),e=require('../../../replay-support/editor.cjs')
const upstream='/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor',site='../../../app/dist/editor'
async function run(name,test,sizes=e.screens,dir=site){
await Promise.all(sizes.map(async(size)=>{
 const w=size[0],m=w<600,tag=name+'-'+w,errors=[],actions=[],downloads=[],out='runs/'+tag+'.json',log={tag,dir,size,errors,actions,downloads,start:new Date()}
 const store=()=>fs.writeFileSync(out,JSON.stringify(log))
 const record=(label,o)=>{actions.push({label,...o});store();return o}
 let b,ctx,p,k,api,cdp
 const init=async(restart=true)=>{
 if(restart){if(b)await b.close(); b=await e.launch();ctx=await e.editorContext(b,dir,size,errors)}
 else await p.close()
 api=await e.openEditorPage(ctx);p=api.page;k=p.keyboard;cdp=await ctx.newCDPSession(p);p.setDefaultTimeout(3100)
 p.on('dialog',async d=>{record('native-dialog',{msg:d.message()});await d.accept()})
 p.on('console',msg=>{if(msg.text().startsWith('review-ime'))record('browser-input',{event:msg.text()})})
 record('launch',{restart,prompt:api.storagePrompt,viewport:await p.evaluate(()=>[innerWidth,innerHeight])})
 }
 const ui=async (sel,opt={})=>{const el=typeof sel=='string'?p.locator(sel):sel; m?await el.tap(opt):await el.click(opt)}
 const shot=async n=>p.screenshot({path:'shots/'+tag+'-'+n+'.png',timeout:5000})
 const settle=()=>api.settle(), open=async(file='Atoll 77.svg',id='ice')=>{await api.open(file,id);record('open '+file,{id})}
 const save=async(n,mode='save_as')=>{let file='files/'+tag+'-'+n+'.svg',original=await api.save(file,'#tool_'+mode);downloads.push({file,original,mode});store();return file}
 const keys=async (...ks)=>{for(let key of ks) await k.press(key)}
 const type=s=>k.type(s),insert=s=>k.insertText(s),ime=s=>cdp.send('Input.imeSetComposition',{text:s,selectionStart:s.length,selectionEnd:s.length}),commit=s=>cdp.send('Input.insertText',{text:s})
 const input=async (sel,value,how='keys')=>{await ui(sel);await keys('Control+a');if(how==='keys')await type(value);else if(how==='insert')await insert(value);else if(how==='paste'){await insert(value);await keys('Control+a','Control+c','Backspace','Control+v')}}
 const field=async(id,val,how)=>input('#'+id+' input',val,how)
 const pick=async(id,shift=false)=>{await ui('#svgcontent #'+id,shift?{modifiers:['Shift']}:{});await settle()}
 const dbl=async id=>{let sel=p.locator('#svgcontent #'+id);if(m){await sel.tap();await sel.tap()}else await sel.dblclick();await settle()}
 const undo=async()=>{await ui('#tool_undo');await settle()},redo=async()=>{await ui('#tool_redo');await settle()}
 const point=async(x,y)=>m?p.touchscreen.tap(x,y):p.mouse.click(x,y)
 const drag=async (x,y,a,b)=>{if(!m){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(a,b,{steps:9});await p.mouse.up()}else{const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await touch('touchStart',x,y);for(let n=1;n<=9;n++) await touch('touchMove',x+(a-x)*n/9,y+(b-y)*n/9);await touch('touchEnd')}await settle()}
 const state=async(label,focus='')=>{const o=await p.evaluate(focus=>{
 let c=window.svgEditor.svgCanvas,d=document.querySelector('#svgcontent'),q=(s,el=document)=>el.querySelector(s),t=q('#text'),pal=q('#palette-list'),active=document.activeElement
 let history=[c.undoMgr.getUndoStackSize(),c.undoMgr.getRedoStackSize(),c.undoMgr.getNextUndoCommandText()],sel=c.getSelectedElements().filter(Boolean).map(el=>el.id).sort(),node=x=>x&&Object.fromEntries([...x.attributes].map(a=>[a.name,a.value]))
 let props={}; for(let id of ['rect_width','rect_height','rect_rx','selected_x','selected_y','angle','opacity','elem_class','elem_id','stroke_width']) {let x=q('#'+id);if(x?.offsetWidth)props[id]=x.shadowRoot?.querySelector('elix-input,elix-number-spin-box')?.shadowRoot?.querySelector('input,[part~=input]')?.value}
 let shape={};for(let el of d.querySelectorAll('rect,circle,path,g[id],line,ellipse,text,tspan')) {let cs=getComputedStyle(el);shape[el.id]={...node(el),ink:cs.fill,edge:cs.stroke};if(el.localName==='text')shape[el.id].value=el.textContent}
 let ob={history,sel,props,shape,active:active.id||active.tagName,doc:[d.getAttribute('width'),d.getAttribute('height'),q('#title_panel')?.textContent?.trim(),[...d.querySelectorAll('.layer title')].map(t=>t.textContent)],pal:pal&&[pal.value,...Array.from(document.querySelectorAll('#palette-swatches [data-color]')).map(v=>v.dataset.color).slice(0,7)],names:pal&&[...pal.options].map(o=>o.value)}
 if(focus){let el=q('#'+focus,d);ob.text=[t.value,t.selectionStart,t.selectionEnd,t.selectionDirection];ob.caret=node(q('#text_cursor'));ob.marks=Array.from(document.querySelectorAll('#selectorParentGroup rect, #selectorParentGroup path, #selectorParentGroup polygon')).filter(el=>el.getAttribute('display')!=='none').map(node);if(el){ob.xml=el.outerHTML;ob.chars=Array.from({length:el.getNumberOfChars()},(_,i)=>{let b=el.getExtentOfChar(i);return [b.x,b.y,b.width,b.height]})}}
 return ob
 },focus);return record(label,o)}
 try{await init();await test({m,w,size,tag,errors,actions,downloads,record,init,get p(){return p},ui,shot,settle,open,save,keys,type,insert,ime,commit,input,field,pick,dbl,undo,redo,point,drag,state,get cdp(){return cdp}});log.done=true}
 catch(ex){log.failure=ex.stack;console.log(tag,ex.message.slice(0,500));if(p)try{await shot('failed');await state('failure')}catch{}}
 finally{if(b)await b.close();log.stop=new Date();store();console.log(tag,actions.length,downloads.length,errors.length,log.done)}
}))
}
module.exports={run,upstream,e}
