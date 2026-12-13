const {launch,screens,editor,selection}=require('../../../replay-support/editor.cjs')
const fs=require('node:fs')
const site='../../../app/dist/editor'
const out=process.argv[2] || 'explore'
fs.mkdirSync(out)
const file=(name)=>out+'/'+name
const dump=(name,v)=>fs.writeFileSync(file(name+'.json'),JSON.stringify(v,null,2))
const errors=[]
async function main(fn,sizes=screens){
 const browser=await launch()
 try{await Promise.all(sizes.map(async size=>{
   const w=size[0], mobile=w<600, log=[], write=(...v)=>{log.push(v);dump(w+'-log',log)}
   try{
    const start=async()=>{
     const e = await editor(browser,site,size,errors)
     const {page:p,act,settle}=e; p.setDefaultTimeout(3000)
     const key=async k=>{await p.keyboard.press(k);await settle()}
     const controls=()=>p.evaluate(()=>{const a=[];function read(r){for(const el of r.querySelectorAll('*')){if(el.shadowRoot) read(el.shadowRoot)
      const {x,y,width,height}=el.getBoundingClientRect()
      if(width<1||height<1||getComputedStyle(el).visibility==='hidden'||el.closest('svg'))continue
      if(el.id || el.title || el.role || /^(INPUT|BUTTON|SELECT)$/.test(el.tagName))a.push([el.tagName,el.id,el.title ||el.getAttribute('aria-label')||el.getAttribute('data-title')|| el.value||el.role||el.innerText?.slice(0,25),...[x,y,width,height].map(Math.round)])
     }}read(document);return a})
     const shot=async name=>{await settle();await p.screenshot({path:file(w+'-'+name+'.png')})}
     const snapshot=async name=>{
      await settle()
      const obj=await p.evaluate(()=>{
       const a=document.querySelector('#svgcontent'), b=el=>{const z=el.getBoundingClientRect();return [z.x,z.y,z.width,z.height]}
       const shape=el=>({type:el.localName,attrs:Object.fromEntries([...el.attributes].filter(x=>x.name!=='style').map(x=>[x.name,x.value])),text:['tspan','text','title'].includes(el.localName)?el.textContent:null,screen:b(el),children:[...el.children].map(shape)})
       const c=window.svgEditor.svgCanvas
       let f=document.activeElement, path=[]
       while(f){path.push([f.tagName,f.id,f.value,f.selectionStart,f.selectionEnd,b(f)]);f=f.shadowRoot?.activeElement}
       return {tree:shape(a),work:b(document.querySelector('#workarea')),focus:path,selected:c.getSelectedElements().filter(Boolean).map(el=>el.id),history:[c.undoMgr.getUndoStackSize(),c.undoMgr.getRedoStackSize(),c.undoMgr.getNextUndoCommandText()]}
      })
      dump(w+'-'+name,obj)
      return obj
     }
     return {...e,p,key,shot,snapshot,controls,close:()=>p.context().close(),write}
    }
    await fn({start,w,write,mobile,size})
   }catch(e){write('stopped',e.stack);console.log(w,e.stack.slice(0,1300))}
 }))}
 finally{await browser.close();dump('errors',errors)}
}
module.exports={main,file,dump,screens}
