const {launch,editor,screens,snapshot}=require('../../../private/svg/editor.cjs')
const fs=require('node:fs'), path=require('node:path')
const site=process.env.SITE||'../app/dist/editor'
const root=process.env.OUT||'first'
fs.mkdirSync(root,{recursive:true})
let browser
const setBrowser=b=>{browser=b}
const write=(name,val)=>fs.writeFileSync(path.join(root,name+'.json'),JSON.stringify(val,null,2)+'\n')
async function create(size,label,file='sample.svg',first='block77'){
 const name=label+'-'+size[0],errors=[],actions=[]
 const r=await editor(browser,site,size,errors),p=r.page
 const flush=()=>write(name,{name,size,site,file,errors,actions,chrome:browser.version(),playwright:require('playwright/package.json').version})
 const pause=(delay=190)=>p.waitForTimeout(delay)
 const focus=()=>p.evaluate(()=>{let e=document.activeElement,t=[];while(e){t.push({id:e.id,tag:e.tagName,value:e.value,start:e.selectionStart,end:e.selectionEnd});e=e.shadowRoot?.activeElement}return t})
 const report=async(label,show=true,shot=false,wait=190)=>{
  if(wait)await pause(wait)
  const {history,selected}=await snapshot(p)
  const obj=await p.evaluate(()=>Array.from(document.querySelectorAll('#svgcontent :is(rect,circle,path,text)')).map(n=>({tag:n.localName,attrs:Object.fromEntries(n.getAttributeNames().map(k=>[k,n.getAttribute(k)])),text:n.textContent})))
  const f=await focus()
  const info={step:label,history,selected,focus:f,objects:obj}
  actions.push(info);flush()
  if(show)console.log(name,label,selected.join('+')||'-',history.undo+'/'+history.redo,history.nextUndo,f[0].id||f[0].tag,f.at(-1).value,JSON.stringify(obj.map(x=>x.tag==='text'?x.attrs.id+':'+x.text:x.attrs.id+(x.attrs.class?'('+x.attrs.class+')':'')+(x.tag==='circle'?':'+x.attrs.cx:''))))
  if(shot)await p.screenshot({path:path.join(root,name+'-'+label+'.png')})
  return info
 }
 const step=(label,more={})=>{actions.push({action:label,...more});flush()}
 const key=async k=>{step('key',{k});await p.keyboard.press(k)}
 const button=async sel=>{step('button',{sel});await r.act(sel);await r.settle()}
 const shape=async (id,shift=false)=>{step('select',{id,shift});await r.shape(id,shift)}
 const point=async (x,y,double=false)=>{
  const mobile=size[0]<600
  const xy=await p.evaluate(([x,y])=>{const pt=new DOMPoint(x,y).matrixTransform(document.getElementById('svgcontent').getScreenCTM());return [Math.round(pt.x),Math.round(pt.y)]},[x,y])
  step('point',{mobile,x,y,xy,double})
  if(mobile){await p.touchscreen.tap(...xy);if(double)await p.touchscreen.tap(...xy)}
  else if(double)await p.mouse.dblclick(...xy)
  else await p.mouse.click(...xy)
 }
 const tabs=async(target,reverse=false)=>{
  const seen=[]
  for(let j=0;j<40;j++){let f=await focus();seen.push(f[0].id||f[0].tag);if(f[0].id===target){step('focus reached',{target,seen});return f}await p.keyboard.press(reverse?'Shift+Tab':'Tab')}
  throw Error('Tab did not reach '+target+' via '+seen.join(','))
 }
 const save=async(label='saved')=>{
  const out=path.join(root,name+'-'+label+'.svg')
  const suggested=await r.save(out);step('download',{suggested,out})
  return out
 }
 const close=async()=>{flush();await p.context().close()}
 const error=async e=>{step('error',{message:e.stack});console.log(name,e.message.slice(0,500));await p.screenshot({path:path.join(root,name+'-problem.png')}).catch(()=>{})}
 try{if(file){await r.open(file,first);await report('opened',false)}}catch(e){await error(e);await close();throw e}
 return {...r,p,name,size,report,pause,focus,step,key,button,shape,point,tabs,save,close,error}
}
async function flow(size,label,fn,file,first){
 let r
 try{r=await create(size,label,file,first);return await fn(r)}
 catch(e){if(r)await r.error(e);else console.log(label,size[0],e.message.slice(0,400));process.exitCode=1}
 finally{if(r)await r.close()}
}
const run=async fn=>{let b=await launch();setBrowser(b);try{await fn(b)}finally{await b.close()}}
module.exports={run,screens,flow,create,root}
