const {launch,screens,editor,openEditorPage,selection,snapshot}=require('../replay-support/editor.cjs')
const fs=require('node:fs')
const root='../reviewed-v11/site'
const runid=process.env.BATCH||'r1'
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), n=a=>String(a||'').trim().split(/[\s,]+/).map(Number)
const delayFrame=async p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r())))
const fields=(s,id)=>s.items.find(el=>el.id===id)
const geom=el=>el&&[el.x,el.y,el.transform,el.children]
async function state(p) {
return p.evaluate(()=>{
const c=window.svgEditor.svgCanvas, root=document.getElementById('svgcontent')
const attr=el=>Object.fromEntries([...el.attributes].filter(a=>a.name!=='style').map(a=>[a.name,a.value]))
const items=[...root.querySelectorAll('text,rect,circle,path,ellipse,line,g:not(.layer)')].map(el=>({
 tag:el.localName,...attr(el),...(el.localName==='text'?{str:el.textContent,children:[...el.children].map(ch=>({...attr(ch),str:ch.textContent})),glyphs:[...Array(el.getNumberOfChars()).keys()].map(i=>{const q=el.getStartPositionOfChar(i).matrixTransform(root.getScreenCTM().inverse().multiply(el.getScreenCTM()));return [q.x,q.y]})}:{}),paint:getComputedStyle(el).fill}))
const focus=[];let a=document.activeElement
while(a){focus.push(a.id||a.localName);a=a.shadowRoot?.activeElement}
const txt=document.getElementById('text')
return {viewport:[innerWidth,innerHeight],title:document.getElementById('title_panel').textContent.trim(),size:[root.getAttribute('width'),root.getAttribute('height')],
layers:[...root.querySelectorAll('g.layer>title')].map(el=>el.textContent),layerList:document.getElementById('layerlist')?.textContent.trim(),
undo:c.undoMgr.getUndoStackSize(),redo:c.undoMgr.getRedoStackSize(),next:c.undoMgr.getNextUndoCommandText(),mode:c.getMode(),
selection:c.getSelectedElements().filter(Boolean).map(x=>x.id).sort(),focus,caret:[txt.selectionStart,txt.selectionEnd],items}
})
}
async function start(b,size,name,fn){
const [w,h]=size,m=w<600, key=runid+'-'+name+'-'+w,trace={key,errors:[],events:[],checks:[],downloads:[]}
const log=(label,item)=>trace.events.push({label,item})
const saveLog=()=>fs.writeFileSync('checks/'+key+'.json', JSON.stringify(trace,null,1))
const check=(test,ok,info)=>{trace.checks.push({test,ok:!!ok,info});if(!ok) console.log('FAIL',key,test,JSON.stringify(info)?.slice(0,350))}
const resources=[]
const fresh=async(file='data/Quill.svg',id='brick',oldContext=null)=>{
 const e=oldContext?await openEditorPage(oldContext):await editor(b,root,size,trace.errors), {page:p,act:A,settle,open:open0,save}=e
 const context=p.context(); resources.push(context)
 p.setDefaultTimeout(3500)
 const menuClosed=async()=>await p.waitForFunction(()=>document.elementFromPoint(innerWidth/2,innerHeight/2)?.id!=='main_button')
 const open=async(file,id)=>{await open0(file,id);await menuClosed()}
 const cdp=await context.newCDPSession(p),K=p.keyboard,press=s=>K.press(s)
 const pt=async(x,y)=>m?await p.touchscreen.tap(x,y):await p.mouse.click(x,y)
 const doClick=async(s)=>{await A('#'+s);await settle()}
 const capture=async(label)=>{const st=await state(p);log(label,st);return st}
 const image=label=>p.screenshot({path:'screens/'+key+'-'+label+'.png'})
 const download=async(label,action='#tool_save_as')=>{
 let file='native/'+key+'-'+label+(action==='#palette-export'?'.json':'.svg')
 let filename
 if(action==='#palette-export'){
 const got=p.waitForEvent('download'); await A(action); const d=await got;await d.saveAs(file);filename=d.suggestedFilename()
 }else {await menuClosed();filename=await save(file,action);await menuClosed()}
 trace.downloads.push({file,filename,action,label});saveLog();return {file,filename}
 }
 const drag=async(x1,y1,x2,y2)=>{
 if(m){
 const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1,force:1}]})
 await send('touchStart',x1,y1)
 for(let i=1;i<=8;i++)await send('touchMove',x1+(x2-x1)*i/8,y1+(y2-y1)*i/8)
 await send('touchEnd')
 }else{await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x2,y2,{steps:8});await p.mouse.up()}
 await settle()
 }
 const hit=async(id,offset=0)=>{
 const pts=await p.locator('#svgcontent #'+id).evaluate((e,i)=>{
 if(e.localName==='text'){let q=e.getExtentOfChar(i),pt=new DOMPoint(q.x+q.width/2,q.y+q.height/2).matrixTransform(e.getScreenCTM());return [pt.x,pt.y]}
 const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},offset)
 return pts
 }
 const select=async(id,offset)=>{await pt(...await hit(id,offset));await settle()}
 const text=async(id,offset=0)=>{await A('#tool_text');await pt(...await hit(id,offset));const s=await state(p);if(!s.focus.includes('text')||s.mode!=='textedit')throw Error('進入文字 '+id+' 失敗 '+JSON.stringify([s.focus,s.mode,s.selection]))}
 const field=async(selector,v,done='Enter')=>{await A(selector);await press('Control+a');await K.insertText(v); if(done)await press(done); await settle()}
 const attr=async(id,v,done='Enter')=>await field('#'+id+' input',v,done)
 const btn=async(id,method='tap')=>{if(method==='key'){const t=p.locator('#tool_'+id); await t.focus();await press('Enter');await settle()}else await doClick('tool_'+id)}
 const undo=method=>btn('undo',method),redo=method=>btn('redo',method)
 const e2={...e,p,context,cdp,A,K,press,pt,doClick,capture,image,download,drag,hit,select,text,field,attr,btn,undo,redo}
 Object.assign(trace,{lastPage:resources.length})
 if(file)await open(file,id)
 return e2
}
try{await fn({fresh,w,h,m,check,trace,log,key});console.log('END',key,trace.checks.filter(z=>z.ok).length+'/'+trace.checks.length,'errors',trace.errors.length,'files',trace.downloads.length)}
catch(e){trace.driverError=String(e.stack||e);console.log('DRIVER',key,trace.driverError.slice(0,780));let p=resources.at(-1)?.pages().at(-1);if(p){try{log('出錯現場',await state(p));await p.screenshot({path:'screens/'+key+'-error.png'})}catch(e){trace.error2=String(e)}}}
finally{saveLog();for(let c of new Set(resources))await c.close().catch(()=>{})}
}
async function run(scenarios){
const b=await launch()
try{await Promise.all(screens.filter(([w])=>!process.env.WIDTH||Number(process.env.WIDTH)===w).map(async size=>{
for(let [name,fn] of Object.entries(scenarios))if(!process.env.CASES||process.env.CASES.split(',').includes(name))await start(b,size,name,fn)
}))}finally{await b.close()}
}
module.exports={run,eq,n,fields,geom,state,delayFrame}
