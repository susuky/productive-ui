const {launch,screens,editor,editorContext,openEditorPage,selection,snapshot,site,errors,fs,path,assert,put,saveData,map,peek,image}=require('./base.cjs')
async function suite(key,tests,views=screens){
 const b=await launch()
 try{for(const [name,run] of Object.entries(tests)) await Promise.all(views.map(async screen=>{
 const w=screen[0], m=w<600, prefix=key+'-'+name+'-'+w, dir=prefix+'/', all=[], downloads=[], notes=[], faults=[], contexts=[]
 fs.mkdirSync(prefix)
 let s,p,c,cdp,n=0
 async function fresh(reuse=false){
 if(p&&!p.isClosed())await p.close()
 if(!reuse){c=await editorContext(b,site,screen,faults);contexts.push(c)}
 s=await openEditorPage(c);p=s.page;cdp=await c.newCDPSession(p);p.setDefaultTimeout(4400)
 p.on('dialog',d=>{notes.push(['dialog',d.message()]);d.accept(d.type()==='prompt'?'Customs':undefined)})
 notes.push(['open-page',contexts.length,w,await p.evaluate(()=>[innerWidth,innerHeight,navigator.maxTouchPoints]),s.storagePrompt])
 }
 const tap=(sel,options={})=>s.act(sel,options)
 const keypress=k=>p.keyboard.press(k), type=t=>p.keyboard.type(t), insert=t=>p.keyboard.insertText(t)
 const field=async(sel,v,end)=>{await tap(sel);await keypress('Control+a');await type(String(v));if(end)await keypress(end)}
 const prop=(id,v,end='Enter')=>field('#'+id+' input',v,end)
 const choose=async(file,first='drum')=>s.open(file,first)
 const xy=async(x,y)=>m?p.touchscreen.tap(Math.round(x),Math.round(y)):p.mouse.click(x,y)
 const at=async(x,y)=>{let r=await p.locator('#svgcontent').evaluate(el=>{let a=el.getScreenCTM();return{x:a.e,y:a.f}});await xy(r.x+x,r.y+y)}
 const drag=async([x1,y1],[x2,y2],count=9)=>{
 const send=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x:Math.round(x),y:Math.round(y)}]})
 if(m){await send('touchStart',x1,y1);for(let j=1;j<=count;j++){await send('touchMove',x1+(x2-x1)*j/count,y1+(y2-y1)*j/count);await p.waitForTimeout(15)}await send('touchEnd')}
 else {await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x2,y2,{steps:count});await p.mouse.up()}
 }
 const draw=async(a,b)=>{let r=await p.locator('#svgcontent').evaluate(el=>{let a=el.getScreenCTM();return{x:a.e,y:a.f}});return drag([r.x+a[0],r.y+a[1]],[r.x+b[0],r.y+b[1]])}
 const shot=async tag=>image(p,dir+tag)
 const state=async(tag,snap=true)=>{
 const a=await peek(p)
 const details=await p.evaluate(()=>{
 const root=document.querySelector('#svgcontent'),txt=document.querySelector('#text'),sel=document.querySelector('#palette-list'), f=Array.from(document.querySelectorAll('p')).find(e=>e.textContent.trim().endsWith('.svg'))
 const shape=Array.from(root.querySelectorAll('rect,circle,line,path,g,text,ellipse,tspan')).map(el=>{let b=el.getBBox(),r=el.getBoundingClientRect(),s=getComputedStyle(el), pts=[]
 if(el.tagName==='text'){for(let j=0;j<el.getNumberOfChars();j++){let q=el.getStartPositionOfChar(j);pts.push([q.x,q.y])}}
 return {id:el.id,kind:el.tagName,...(el.tagName==='text'||el.tagName==='tspan'?{text:el.textContent,pts}:{}),rect:[b.x,b.y,b.width,b.height],screen:[r.x,r.y,r.width,r.height],fill:s.fill,stroke:s.stroke,attr:Object.fromEntries(Array.from(el.attributes).filter(a=>!['style','id'].includes(a.name)).map(a=>[a.name,a.value]))}})
 return {size:[root.width.baseVal.value,root.height.baseVal.value],layers:[...root.querySelectorAll('.layer>title')].map(x=>x.textContent),shape,file:f?.textContent??null,filenameP:[...document.querySelectorAll('p')].map(e=>e.innerText).filter(Boolean),pal:sel.selectedOptions[0]?.textContent,swatches:[...document.querySelectorAll('#palette-swatches button')].map(e=>e.getAttribute('aria-label')).slice(0,6),cursor:[txt.value,txt.selectionStart,txt.selectionEnd],toolbar:[...document.querySelectorAll('div,section')].filter(x=>x.scrollLeft).map(x=>[x.id,x.scrollLeft]),focus:document.activeElement.id}
 })
 let rec={tag,context:contexts.length,...a,...details}
 all.push(rec);saveData(dir+'trace.jsonl',rec)
 if(snap)await shot(tag)
 return rec
 }
 const save=async(tag,as=false)=>{let file=dir+tag+'.svg';let suggested=await s.save(file,as?'#tool_save_as':'#tool_save');let d={tag,file,suggested,mode:as?'SaveAs':'Save'};downloads.push(d);saveData(dir+'downloads.jsonl',d);return file}
 const history=async(type,tag,doShot=true)=>{await tap('#tool_'+type);await s.settle();if(tag)return state(tag,doShot)}
 const undo=(...a)=>history('undo',...a),redo=(...a)=>history('redo',...a)
 const inspect=async(tag)=>{put(dir+tag+'.txt',await map(p));put(dir+tag+'.aria',await p.locator('body').ariaSnapshot());return state(tag)}
 const ime=t=>cdp.send('Input.imeSetComposition',{text:t,selectionStart:t.length,selectionEnd:t.length})
 const ok=(name,v,detail)=>{notes.push({name,pass:!!v,detail});if(!v)console.log('CHECK',prefix,name,detail)}
 const data={w,m,dir,notes,downloads,all,faults,fresh,tap,key:keypress,type,field,prop,choose,xy,at,drag,draw,shot,state,save,undo,redo,inspect,ime,insert,ok,get p(){return p},get cdp(){return cdp},settle:()=>s.settle()}
 try {await fresh();await run(data)}
 catch(e){console.log('STOP',prefix,e.message.slice(0,270));notes.push({error:e.stack});if(p&&!p.isClosed())await inspect('first-error').catch(e=>{notes.push({captureError:e.message})})}
 finally{for(const c of contexts)await c.close();put(dir+'case.json',{prefix,notes,downloads,faults,steps:all.map(x=>x.tag)})}
 }))}finally{await b.close()}
}
function by(s,id){return s.shape.find(x=>x.id===id)}
module.exports={suite,by,put}

