const {run,util,screens,art}=require('./baseline/util.cjs')
const mode=process.argv[2]||'post'
const trial=Number(process.argv[3]||1)
run(async e=>{
 const {p,open,shape,field,act,record,key,k,loc,sel,hist,focus,ss,say,errors}=util(e)
 const trace=[]
 p.on('console',m=>{if(m.text().startsWith('observed:'))trace.push(JSON.parse(m.text().slice(9)))})
 await open(art,'fir')
 await p.evaluate(()=>{
   function snapshot(ev){
     let input=document.activeElement
     while(input?.shadowRoot?.activeElement)input=input.shadowRoot.activeElement
     const changed=ev.changedTouches?.[0]||ev
     const toolbar=document.getElementById('tools_top')
     const info={type:ev.type,ms:ev.timeStamp,key:ev.key,ctrl:ev.ctrlKey,meta:ev.metaKey,target:ev.target.id,active:document.activeElement.id,val:input?.value,sel:[input?.selectionStart,input?.selectionEnd],x:changed.clientX,y:changed.clientY,scroll:toolbar.scrollLeft,detail:ev.detail,trusted:ev.isTrusted}
     console.debug('observed:'+JSON.stringify(info))
   }
   for(const ev of ['pointerdown','pointerup','touchstart','touchend','click','dblclick','keydown','keyup','focusin','focusout','beforeinput','input','selectionchange'])window.addEventListener(ev,snapshot,true)
 })
 const status=async label=>{
   const input=await loc('#elem_id input').evaluate(t=>{const b=t.getBoundingClientRect();return [t.value,t.selectionStart,t.selectionEnd,b.x,b.width,document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.id]})
   const s={sel:await sel(),h:await hist(),active:(await focus())[0],input}
   record(label,s)
   return s
 }
 try{
   await shape('fir');await field('elem_id','lake','Tab')
   const dup=await status('dup')
   await act('#elem_id input');await key('Meta+a')
   await k.type('fir247');await key('Enter');const renamed=await status('rename')
   if(renamed.sel[0]!=='fir247')await ss('mismatch')
   say('renamed',renamed.sel,dup.active,dup.input)
   const compact=trace.filter(x=>x.type==='keydown'&&['a','f'].includes(x.key)).map(x=>[x.target,x.val,x.key,...x.sel]);say('key',compact)
 }finally{record('events',{trace,errors})}
},{sizes:screens,name:'meta-field-'+mode+trial,base:mode==='pre'?'../../../reviewed-v24/site':undefined})
