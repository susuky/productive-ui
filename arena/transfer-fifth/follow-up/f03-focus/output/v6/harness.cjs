const { launch, screens, editor } = require('../../replay-support/editor.cjs')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const roots = {v6:'../../app/dist/editor',v5:'../../reviewed-v5/site'}
const out = process.env.EVIDENCE || 'captures'
const run = async (b, version, sizeIndex, kind, route) => {
 const [width,height]=screens[sizeIndex], dir=path.join(out,version,String(width),kind)
 fs.mkdirSync(dir,{recursive:true})
 const errors=[], events=[], row={version,width,height,kind,errors,events}
 const log=()=>fs.writeFileSync(path.join(dir,'events.json'),JSON.stringify(row,null,2))
 let session
 const read=async (step, capture=false) => {
  const {page:p,settle}=session;await settle()
  let s=await p.evaluate(()=>{
   const c=window.svgEditor.svgCanvas,h=c.undoMgr, fields={}
   let a=document.activeElement, focus=a.id||a.tagName,chain=[]
   while(a){chain.push([a.id||a.tagName,a.value??null,a.selectionStart??null,a.selectionEnd??null]);a=a.shadowRoot?.activeElement}
   for(const id of ['elem_id','elem_class','selected_x','selected_y','circle_cx','circle_cy','angle','stroke_width','opacity','rect_width','rect_height','circle_r','text']){
    let el=document.getElementById(id)
    if(!el||!el.getBoundingClientRect().width)continue
    const host=el;while(el.shadowRoot?.querySelector('elix-input,elix-number-spin-box,input,[id="input"],[id="inner"]'))el=el.shadowRoot.querySelector('elix-input,elix-number-spin-box,input,[id="input"],[id="inner"]')
    fields[id]=[host.value,el.value,Math.round(host.getBoundingClientRect().x)]
   }
   const children=[...document.querySelectorAll('#svgcontent g > :is(rect,circle,path,text)')].map(e=>{const st=getComputedStyle(e),{x,y,width,height}=e.getBBox();return {id:e.id,cls:e.getAttribute('class'),type:e.localName,text:e.textContent,fill:st.fill,alpha:st.fillOpacity,stroke:st.stroke,sw:st.strokeWidth,opacity:st.opacity,box:[x,y,width,height],transform:e.getAttribute('transform')}})
   const top = document.getElementById('tools_top')
   const sticky = document.getElementById('history_panel').getBoundingClientRect()
   const state = {scroll:top.scrollLeft, width:top.clientWidth, max:top.scrollWidth-top.clientWidth, stickyRight:sticky.right}
   if (['elem_id','elem_class','angle','selected_x','selected_y','rect_width','rect_height'].includes(focus)){
    const host=document.activeElement
    let el=host
    while(el.shadowRoot?.activeElement)el=el.shadowRoot.activeElement
    const r=el.getBoundingClientRect(), h=host.getBoundingClientRect()
    const hits=[]
    for(let x=Math.ceil(r.left);x<r.right;x++)if(document.elementFromPoint(x,r.top+r.height/2)===host)hits.push(x)
    state.hit={box:[r.left,r.right],host:[h.left,h.right],left:hits.at(0),right:hits.at(-1),uncovered:hits.length,total:Math.ceil(r.right)-Math.ceil(r.left)}
   }
   return {toolbar:state,focus,chain,fields,selected:c.getSelectedElements().filter(Boolean).map(x=>x.id).sort(),mode:c.getMode(),undo:h.getUndoStackSize(),redo:h.getRedoStackSize(),next:h.getNextUndoCommandText(),children}
  })
  s={step,...s};events.push(s)
  if(capture)await p.screenshot({path:path.join(dir,step+'.png')})
  return s
 }
 const begin=async(file='bay.svg',first='teak')=>{
  if(session)await session.page.context().close()
  session=await editor(b,roots[version],[width,height],errors)
  session.page.setDefaultTimeout(5000)
  await session.open(file,first)
  return read('open-'+path.basename(file))
 }
 const ctrl={
  width,height,dir,row,read,begin,
  get p(){return session.page},
  act:async(sel,step=sel,cap=false)=>{await session.act(sel);return read(step,cap)},
  shape:async(id,step='select-'+id)=>{await session.shape(id);return read(step)},
  history:async(op,step=op,cap=false)=>ctrl.act('#tool_'+op,step,cap),
  key:async(k,step=k,cap=false)=>{await session.page.keyboard.press(k);return read(step,cap)},
  via:async(target,k='Tab')=>{
   for(let n=0;n<36;n++){const s=await ctrl.key(k);if(s.focus===target)return s}
   throw new Error('Did not reach '+target)
  },
  save:async(name)=>{
   const dest=path.join(dir,name+'.svg')
   const nativeName=await session.save(dest,'#tool_save')
   const state=await read('saved-'+name);state.file=dest;state.nativeName=nativeName
   return dest
  },
  insert:async(text,step='insert-'+text)=>{await session.page.keyboard.insertText(text);return read(step)},
  ime:async(part,complete,tag)=>{
   const cdp=await session.page.context().newCDPSession(session.page)
   await cdp.send('Input.imeSetComposition',{text:part,selectionStart:part.length,selectionEnd:part.length});await read(tag+'-composing')
   await cdp.send('Input.insertText',{text:complete});await cdp.detach();return read(tag+'-committed')
  },
  clickAt:async(x,y)=>width<600?session.page.touchscreen.tap(x,y):session.page.mouse.click(x,y)
 }
 try{await route(ctrl);row.completed=true}catch(e){row.error=e.stack;console.error(version,width,kind,e.message);try{await read('interrupted',true)}catch{}}
 finally{if(session)await session.page.context().close();log()}
 console.log(version,width,kind,row.error?'STOP':'done',errors.length,'errors',events.length,'steps')
}
const batch=async(jobs)=>{
 const b=await launch()
 try{
  const queue=jobs.slice()
  const worker=async()=>{while(queue.length)await run(b,...queue.shift())}
  await Promise.all([worker(),worker(),worker()])
 }finally{await b.close()}
}
module.exports={run,batch,assert}

