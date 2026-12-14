const {run,file,write,fs,path}=require('./base.cjs')
async function bind(env,initial='lantern.svg'){
 const {p,c,cd,click,key,shot,dump,loc,touch,width,label,log,old}=env
 const keys=async (...a)=>{for(const k of a.flat())await key(k)}
 const type=t=>p.keyboard.type(t)
 const paste=async t=>{await p.evaluate(t=>navigator.clipboard.writeText(t),t);await key('Control+v')}
 const track=async()=>{await p.evaluate(()=>{for (const topic of ['compositionstart','compositionupdate','compositionend','beforeinput','input','select','keydown'])document.addEventListener(topic,e=>{
  const el=e.composedPath()[0]
  if(el?.localName==='input'||e.key?.match(/Shift|Control|Meta|Escape/))console.debug('observed:'+JSON.stringify([e.type,e.isTrusted,el.id,e.key||e.data,e.inputType,e.isComposing,el.value,el.selectionStart,el.selectionEnd,el.selectionDirection]))
 },true)})}
 const raw=[]
 p.on('console',m=>{if(m.type()==='debug'&&m.text().startsWith('observed:'))raw.push(JSON.parse(m.text().slice(9)))})
 const snap=async (name,details=false)=>{
  const data=await p.evaluate(details=>{
   let q=s=>document.querySelector(s), att=(node,n)=>node?.getAttribute(n), ab=(e)=>Object.fromEntries([...(e?.attributes||[])].map(a=>[a.name,a.value]))
   let el=document.activeElement,focus=[]
   while(el){focus.push(el.id||el.localName);el=el.shadowRoot?.activeElement}
   const doc=q('#svgcontent'),tx=q('#text'),names=['word','lines','drift','map'], item=e=>[e.id,e.textContent,ab(e),[...e.children].map(ch=>[ch.textContent,ab(ch)])]
   const geometry=[...doc.querySelectorAll('rect, circle, path, line, ellipse, g')].map(e=>[e.id,e.localName,ab(e)])
   const text=[...doc.querySelectorAll('text')].map(item)
   const info={focus,value:tx?.value,sel:[tx?.selectionStart,tx?.selectionEnd,tx?.selectionDirection],cursor:ab(q('#text_cursor')),highlight:ab(q('#text_selectblock')),file:q('#title_panel')?.textContent.trim(),dims:[att(doc,'width'),att(doc,'height')],layers:[...doc.querySelectorAll('g.layer > title')].map(t=>t.textContent),geometry,text,tools:['undo','redo'].map(s=>ab(q('#tool_'+s))),palette:[q('#palette-list')?.selectedOptions[0]?.textContent,q('#palette-scope')?.textContent,att(q('#palette-multi'),'aria-pressed'),[...document.querySelectorAll('#palette-swatches button')].slice(0,5).map(e=>e.title||e.textContent.trim())]}
   if(details){
    const box=e=>{if(!e)return null;let {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height]}
    info.boxes=Object.fromEntries(['text_cursor','text_selectblock',...names].map(n=>[n,box(q('#'+n))]))
    info.glyphs=Object.fromEntries([...doc.querySelectorAll('text')].map(e=>[e.id,Array.from({length:e.getNumberOfChars()},(_,i)=>{const {x,y,width,height}=e.getExtentOfChar(i);return [x,y,width,height]})]))
    info.fields=Object.fromEntries([...document.querySelectorAll('se-spin-input,se-input')].filter(e=>e.getBoundingClientRect().width).map(e=>[e.id,[e.getAttribute('value'),(e.shadowRoot?.querySelector('elix-number-spin-box')?.shadowRoot?.querySelector('#input')?.shadowRoot?.querySelector('input')||e.shadowRoot?.querySelector('elix-input')?.shadowRoot?.querySelector('input'))?.value,e.getAttribute('min'),e.getAttribute('max')]]))
   }
   return info
  },details)
  if(raw.length)data.events=raw.splice(0)
  log(name,data)
  return data
 }
 const menu=async id=>{await click('#main_button');await click('#tool_'+id)}
 const accept=async()=>{if(await loc('#storage_ok').isVisible())await click('#storage_ok')}
 const pick=async(select,name)=>{
  const f=p.waitForEvent('filechooser',{timeout:3200}).catch(()=>null)
  await select()
  const chosen=await f
  if(!chosen)throw Error('missing file chooser for '+name)
  await chosen.setFiles(name?file(name):[])
 }
 const open=async name=>{await pick(()=>menu('open'),name);if(name){await p.waitForFunction(n=>document.querySelector('#title_panel')?.textContent.includes(n),path.basename(name),{timeout:1900}).catch(()=>{});await p.waitForTimeout(65)}else await p.waitForTimeout(100)}
 const download=async (action,name)=>{
   const d=p.waitForEvent('download',{timeout:3600}).catch(()=>null);await action()
   const result=await d;if(!result)throw Error('missing download '+name)
   await result.saveAs(file(name));log('download',{name,actual:result.suggestedFilename()});return name
 }
 const save=async(n='result',as=true)=>download(()=>menu(as?'save_as':'save'),label+'-'+n+'.svg')
 const transfer=async(name,fn)=>{const f=await env.fresh();try{const g=await bind({...env,...f},name);await fn(g)}finally{await f.c.close()}}
 const tool=async (id)=>click('#tool_'+id)
 const hist=async (redo=false)=>tool(redo?'redo':'undo')
 const edit=async (s)=>{if(touch){await tool('text');await click(s)}else await loc(s).dblclick();if(!await p.evaluate(()=>document.activeElement.id==='text'))throw Error('not editing '+s)}
 const ime=async t=>cd.send('Input.imeSetComposition',{text:t,selectionStart:t.length,selectionEnd:t.length})
 const commit=async t=>cd.send('Input.insertText',{text:t})
 const point=async (x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y)
 const drag=async (x,y,xx,yy)=>{
    if(touch){
     const dispatch=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1,radiusX:2,radiusY:2}]})
     await dispatch('touchStart',x,y)
     for(let i=1;i<=10;i++)await dispatch('touchMove',x+(xx-x)*i/10,y+(yy-y)*i/10)
     await dispatch('touchEnd')
    }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(xx,yy,{steps:10});await p.mouse.up()}
 }
 const field=async id=>click('#'+id+' input')
 const put=async (selector,val,mode='type')=>{await click(selector);await key('Control+a');if(mode==='paste')await paste(val);else if(mode==='whole')await commit(val);else await type(val)}
 const set=async (id,val,end='Enter',mode='type')=>{await put('#'+id+' input',val,mode);if(end)await (end.startsWith('#')?click(end):key(end))}
 const cycle=async (label,details=false)=>{await snap(label,details);await hist();await snap(label+':undo',details);await hist(true);await snap(label+':redo',details)}
 await accept();await track();if(initial)await open(initial)
 return {...env,snap,menu,open,pick,download,save,transfer,tool,hist,edit,ime,commit,keys,type,paste,point,drag,field,put,set,cycle}
}
async function suite(tasks){
 const widths=(process.env.WIDTHS||'1440,390,320').split(',').map(Number)
 const cases=(process.env.CASES||Object.keys(tasks).join(',')).split(',')
 const old=!!Number(process.env.UPSTREAM_RUN||0)
 const prefix=process.env.PREFIX||''
 for(const test of cases)await Promise.all(widths.map(width=>run(async env=>{
   const g=await bind(env,tasks[test].initial===undefined?'lantern.svg':tasks[test].initial)
   await tasks[test](g)
   await g.snap('finish')
 },{width,old,label:prefix+(old?'origin-':'')+test+'-'+width})))
}
module.exports={bind,suite,run,file,write,fs}

