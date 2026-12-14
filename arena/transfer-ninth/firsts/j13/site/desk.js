'use strict'
const $ = id => document.getElementById(id)
const paths = {
 folder:'M3 19V5h7l2 3h9v11z',
 chevron:'m7 10 5 5 5-5', up:'m7 14 5-5 5 5', down:'m7 10 5 5 5-5',
 undo:'M9 5 3 11l6 6M4 11h10c4 0 6 2 6 6v2',
 redo:'m15 5 6 6-6 6M20 11H10c-4 0-6 2-6 6v2',
 printer:'M6 9V4h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h.5',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 upload:'M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4',
 plus:'M5 12h14M12 5v14', minus:'M5 12h14',
 close:'M6 6l12 12M6 18 18 6', tick:'m4 12 5 5L20 6',
 pen:'m4 20 5-1L21 7l-4-4L5 15zM14 6l4 4',
 more:'M5 12h.2m6.7 0h.2m6.7 0h.2',
 copy:'M8 8h12v13H8zM4 16V4h11', bin:'M4 6h16M7 6l1 15h8l1-15M10 6V3h4v3',
 save:'M6 18H5a4 4 0 0 1-1-7.85A7 7 0 0 1 17 8a5 5 0 0 1 1 10M8 14l3 3 5-6',
 alert:'M12 3 2 21h20zM12 10v4m0 3v.2',
 right:'M4 12h16M14 6l6 6-6 6', left:'M20 12H4m6-6-6 6 6 6'
}
function icon(id){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon" stroke-width="'+(id==='more'?3.5:1.8)+'"><path d="'+paths[id]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon).replace('class="icon"', 'class="icon '+el.className+'"'))
const esc = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const copy = value => structuredClone(value)
const settings = {
 endsPerCm:['Sett','ends/cm','positive'], clothCm:['Cloth per piece','cm','positive'],
 pieces:['Pieces','','integer'], gapCm:['Gap between pieces','cm','zero'],
 loomCm:['Loom waste','cm','zero'], takeUpPct:['Take-up','%','zero']
}
const storageName = 'reed-room:v1:'+ new URL('.',location.href).pathname
let cones, examples, desk, card, plan, selected=-1, single=false, messageTimer
const displayWidth = n=>Number(n.toFixed(3)).toString()
const metres = cm=>(cm/100).toFixed(2)
const nLabel = n => String(n).padStart(2,'0')
function validateNumber(n,kind){
 if(!Number.isFinite(n))return 'Enter a number.'
 if(kind==='integer')return Number.isSafeInteger(n)&&n>=1?'':'Enter a positive whole number.'
 if(kind==='zero')return n>=0?'':'Enter zero or more.'
 return n>0?'':'Enter a number greater than zero.'
}
function validatePlan(p){
 if(p?.schema!=='reed-warp/1')throw Error('Expected a reed-warp/1 JSON card.')
 if(typeof p.name!=='string' || !p.name.trim())throw Error('Add a plan name.')
 const next={schema:p.schema,name:p.name}
 for(const [key,[title,,kind]] of Object.entries({...settings,repeat:['Repeat','','integer']})){
  const error=validateNumber(p[key],kind)
  if(error)throw Error(title+' — '+error)
  next[key]=p[key]
 }
 if(!Array.isArray(p.stripes)||p.stripes.length<1)throw Error('Include at least one stripe.')
 next.stripes=p.stripes.map((s,i)=>{
  if(!s||!Object.hasOwn(cones,s.yarn)||typeof s.yarn!=='string')throw Error('Stripe '+(i+1)+' has an unknown yarn code. Use a code from the studio cones.')
  if(validateNumber(s.ends,'integer'))throw Error('Stripe '+(i+1)+' needs a positive whole number of ends.')
  return {yarn:s.yarn,ends:s.ends}
 })
 return next
}
// Use exact decimal arithmetic here. 213.00 cm must not become 214 cm due to floating point noise.
function fraction(n){
 const [digits,ex='0']=String(n).split('e')
 const decimals=(digits.split('.')[1]?.length||0)-Number(ex)
 return [BigInt(digits.replace('.',''))*10n**BigInt(Math.max(-decimals,0)),10n**BigInt(Math.max(decimals,0))]
}
function endLength(p){
 const [c,C]=fraction(p.clothCm), [t,T]=fraction(p.takeUpPct), [g,G]=fraction(p.gapCm), [w,W]=fraction(p.loomCm)
 const k=BigInt(p.pieces), denom=C*100n*T*G*W
 const numerator=k*c*(T*100n+t)*G*W + ((k-1n)*g*W+w*G)*C*100n*T
 return Number((numerator+denom-1n)/denom)
}
function totals(p){
 const cm=endLength(p)
 let base=0
 const lots=new Map()
 for(const stripe of p.stripes){
  base+=stripe.ends
  lots.set(stripe.yarn,(lots.get(stripe.yarn)||0)+stripe.ends*p.repeat)
 }
 const ends=base*p.repeat
 const rows=Array.from(lots,([code,n])=>({code,n,pull:n*cm,left:cones[code].cm-n*cm}))
 return {base,ends,cm,span:displayWidth(ends/p.endsPerCm),rows,short:rows.filter(r=>r.left<0),total:ends*cm}
}
function save(){
 try{
  localStorage.setItem(storageName,JSON.stringify(desk))
  $('saved').innerHTML=icon('tick')+'Saved locally'
 }catch{
  $('saved').textContent='Not saved · Export JSON'
 }
}
function toast(msg){
 clearTimeout(messageTimer)
 $('message').textContent=msg
 $('message').hidden=false
 messageTimer=setTimeout(()=>$('message').hidden=true,3300)
}
function openCard(index){
 desk.current=index
 card=desk.cards[index]
 plan=card.plan
 selected=-1
 single=false
 $('all').checked=false
 tab('stripes')
 render()
 save()
 window.scrollTo(0,0)
}
function addCard(p){
 desk.cards.push({plan:p,past:[],future:[]})
 openCard(desk.cards.length-1)
}
function edit(change,grouped=false){
 if(!grouped){
  card.past.push(copy(plan))
  if(card.past.length>100)card.past.shift()
 }
 card.future=[]
 change(plan)
 save()
 refresh()
}
function historyStep(back){
 const from=back?card.past:card.future
 const to=back?card.future:card.past
 if(!from.length)return
 to.push(plan)
 plan=card.plan=from.pop()
 selected=-1
 render()
 save()
}
$('undo').onclick=()=>historyStep(true)
$('redo').onclick=()=>historyStep(false)
document.addEventListener('keydown',e=>{
 if($('modal').open||!(e.ctrlKey||e.metaKey)||e.altKey)return
 const key=e.key.toLowerCase()
 if(key==='z'||key==='y'){
  e.preventDefault()
  const focused=document.activeElement
  focused.blur()
  historyStep(key==='z'&&!e.shiftKey)
  if(focused.id)$(focused.id)?.focus({preventScroll:true})
 }
})
function tab(id){
 document.querySelectorAll('[data-tab]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.tab===id))
 document.querySelectorAll('#workspace>section').forEach(el=>el.classList.toggle('active',el.id===id))
}
document.querySelector('nav').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 tab(btn.dataset.tab)
 window.scrollTo(0,0)
}
function numeric(id,title,value,kind){
 return '<input type="text" autocomplete="off" spellcheck="false" id="'+id+'" inputmode="'+(kind==='integer'?'numeric':'decimal')+'" aria-label="'+title+'" value="'+value+'">'
}
function bindNumber(id,kind,read,write){
 const input=$(id)
 let changed=false,problem='',initial=read(),past,future
 // Treat all keystrokes in a single field visit as one reversible edit.
 input.onfocus=()=>{
  changed=false
  initial=read()
  past=card.past.slice()
  future=card.future
  input.select()
 }
 function restore(){
  if(!changed)return
  write(initial)
  card.past=past.slice()
  card.future=future
  changed=false
  save()
  refresh()
 }
 input.oninput=()=>{
  const raw=input.value.trim()
  const n=Number(raw)
  problem=!/^(?:\d+\.?\d*|\.\d+)$/.test(raw)? (kind==='integer'?'Enter a positive whole number.':'Enter a valid amount.'):validateNumber(n,kind)
  input.setAttribute('aria-invalid',String(!!problem))
  input.setCustomValidity(problem)
  if(problem||n===initial){restore();return}
  if(read()===n)return
  edit(()=>write(n),changed)
  changed=true
 }
 input.onblur=()=>{
  if(problem)toast(problem+' Kept '+read()+'.')
  problem=''
  input.setCustomValidity('')
  input.removeAttribute('aria-invalid')
  input.value=read()
  if(input.previousElementSibling?.classList.contains('dec'))input.previousElementSibling.disabled=read()<=1
 }
 input.onkeydown=e=>{
  if(e.key==='Enter')input.blur()
  if(e.key==='Escape'){problem='';restore();input.blur()}
 }
}
function stepper(id,title,value){
 return '<button class="plain dec" aria-label="Decrease '+title+'">'+icon('minus')+'</button>'+numeric(id,title,value,'integer')+'<button class="plain inc" aria-label="Increase '+title+'">'+icon('plus')+'</button>'
}
function bindSteps(id,read,write){
 const input=$(id)
 bindNumber(id,'integer',read,write)
 const move=dir=>{
  const n=read()+dir
  if(n<1||!Number.isSafeInteger(n))return
  input.value=n
  edit(()=>write(n))
 }
 input.previousElementSibling.disabled=read()<=1
 input.previousElementSibling.onclick=()=>move(-1)
 input.nextElementSibling.onclick=()=>move(1)
}
function swatch(code){
 return '<span aria-hidden="true" class="swatch" style="--shade:'+cones[code].hex+'"></span>'
}
function lot(code){
 return swatch(code)+'<span class="shade">'+cones[code].shade+'</span><span class="code">'+code+'</span>'
}
function action(name,i,symbol,description,disabled=false){
 const title=description+' stripe '+(i+1)
 return '<button data-action="'+name+'" class="plain square" aria-label="'+title+'" title="'+title+'" '+(disabled?'disabled':'')+'>'+icon(symbol)+'</button>'
}
function markSelection(i){
 selected=i
 document.querySelectorAll('#list li').forEach((row,n)=>row.classList.toggle('selected',n===i))
 showMarkers()
}
function showStripe(i,focus){
 tab('stripes')
 markSelection(i)
 const li=$('list').children[i]
 if(!li)return
 li.scrollIntoView({block:'nearest'})
 if(focus)li.querySelector(focus)?.focus({preventScroll:true})
}
function renderStripes(){
 $('list').innerHTML=plan.stripes.map(({yarn,ends},i)=>
  '<li class="stripeRow" data-index="'+i+'"><span class="ordinal">'+nLabel(i+1)+'</span>'+
  '<button class="plain yarn" data-action="color" aria-label="Stripe '+(i+1)+' yarn, '+cones[yarn].shade+' '+yarn+'">'+lot(yarn)+icon('chevron')+'</button>'+
  '<div class="steps">'+stepper('ends'+i,'Stripe '+(i+1)+' ends',ends)+'</div>'+
  '<div class="arrows">'+action('up',i,'up','Move up',i===0)+action('down',i,'down','Move down',i===plan.stripes.length-1)+'</div>'+
  action('more',i,'more','Actions for')+'</li>'
 ).join('')
 plan.stripes.forEach((s,i)=>{
  bindSteps('ends'+i,()=>s.ends,n=>{s.ends=n;markSelection(i)})
 })
 markSelection(selected)
}
function render(){
 $('fields').innerHTML=Object.entries(settings).map(([key,[label,unit,kind]])=>
  '<label class="field"><span>'+label+'</span><span class="fieldValue">'+numeric(key,label,plan[key],kind)+'<span>'+unit+'</span></span></label>').join('')
 Object.entries(settings).forEach(([key,[,,kind]])=>bindNumber(key,kind,()=>plan[key],n=>plan[key]=n))
 $('repeatSteps').innerHTML=stepper('repeat','Repeat',plan.repeat)
 bindSteps('repeat',()=>plan.repeat,n=>plan.repeat=n)
 renderStripes()
 refresh()
}
function refresh(){
 const {ends,base,cm,span,total}=totals(plan)
 $('name').textContent=plan.name
 $('rename').title='Rename '+plan.name
 $('rename').setAttribute('aria-label','Rename plan, '+plan.name)
 document.title=plan.name+' · Reed room'
 $('undo').disabled=!card.past.length
 $('redo').disabled=!card.future.length
 $('summary').innerHTML='<span><b>'+span+'</b> cm wide</span><span><b>'+ends+'</b> ends</span><span><b>'+metres(cm)+'</b> m / end</span><span><b>'+metres(total)+'</b> m total</span>'
 $('sequence').textContent=base+' ends × '+plan.repeat+' '+(plan.repeat===1?'repeat':'repeats')+' = '+ends+' ends'
 $('calculation').textContent=plan.pieces+' × '+plan.clothCm+' cm with '+plan.takeUpPct+'% take-up, plus '+(plan.pieces-1)+' × '+plan.gapCm+' cm gap and '+plan.loomCm+' cm loom waste. Rounded up to '+cm+' cm per end.'
 document.querySelectorAll('.dec').forEach(btn=>btn.disabled=Number(btn.nextElementSibling.value)<=1)
 renderStock()
 draw()
}
function renderStock(){
 const {rows,short}=totals(plan)
 if($('all').checked)for(const [code,y] of Object.entries(cones)){
  if(!rows.some(r=>r.code===code))rows.push({code,n:0,pull:0,left:y.cm})
 }
 $('cones').innerHTML=rows.map(({code,pull,left})=>'<tr><td><div class="lot">'+lot(code)+'</div></td><td>'+metres(pull)+'</td><td>'+metres(cones[code].cm)+'</td><td class="'+(left<0?'short':'')+'">'+metres(left)+'</td></tr>').join('')
 $('balance').classList.toggle('short',!!short.length)
 $('balance').innerHTML=short.length?icon('alert')+'<span>'+short.map(({code,left})=>code+' short by '+metres(-left)+' m').join('<br>')+'</span>':icon('tick')+'All yarns in stock'
 $('alerts').textContent=short.length?short.length+' short':''
}
$('all').onchange=renderStock

// Draw in warp coordinates so that boundaries and hit targets share the same scale.
function draw(){
 if(!plan)return
 const canvas=$('warp')
 const {base,ends}=totals(plan)
 const count=single?base:ends
 const density=Math.min(window.devicePixelRatio||1,2)
 const w=canvas.width=Math.round(canvas.clientWidth*density)
 const h=canvas.height=Math.round(canvas.clientHeight*density)
 if(!w||!h)return
 const ctx=canvas.getContext('2d')
 const threads=ctx.createImageData(w,h)
 const data=threads.data
 let stripe=0,limit=plan.stripes[0].ends,previous=0
 const rgb=plan.stripes.map(s=>cones[s.yarn].rgb)
 const pitch=Math.max(2.7*density, Math.min(5.4*density,w/count))
 for(let x=0;x<w;x++){
  const at=((x+.5)/w*count)%base
  if(at<previous){stripe=0;limit=plan.stripes[0].ends}
  previous=at
  while(at>=limit&&stripe<plan.stripes.length-1)limit+=plan.stripes[++stripe].ends
  const tone=rgb[stripe]
  const fibre=0.018*Math.sin(x*17.4)+.018*Math.sin(x*8.79)
  const phase=(x+.5)/pitch
  const sx=Math.cos(phase*Math.PI*2)
  for(let y=0;y<h;y++){
   const weft=(y+.5)/pitch
   const sy=Math.cos(weft*Math.PI*2)
   const warpOver=(Math.floor(phase)+Math.floor(weft))%2===0
   const shade=1+fibre-.078*(warpOver?sx:sy)-.028*(sx+sy)-.044*(warpOver?sy:sx)
   const lint=5*Math.sin(17.2*y+x*7.9)+2*Math.sin(y*9.5+x)+2*Math.cos(y*.7-x*.16)
   const i=(y*w+x)*4
   for(let c=0;c<3;c++)data[i+c]=tone[c]*shade+lint+(warpOver?0:7)
   data[i+3]=255
  }
 }
 ctx.putImageData(threads,0,0)
 // Mark changes of stripe along the lower selvedge, including same-lot neighbours.
 const reps=single?1:plan.repeat
 if(reps*plan.stripes.length<w){
  for(let r=0;r<reps;r++){
   let at=r*base
   plan.stripes.forEach((s,i)=>{
    const x=Math.round(at/count*w)
    if(x){
     ctx.fillStyle='rgba(28,25,18,.45)'
     ctx.fillRect(x-1,h-7*density,1,7*density)
     ctx.fillStyle='rgba(255,255,255,.68)'
     ctx.fillRect(x,h-7*density,1,7*density)
    }
    at+=s.ends
   })
  }
 }
 canvas.setAttribute('aria-label',(single?'One repeat':'Full warp')+', '+count+' ends from left to right. '+plan.stripes.map(s=>s.yarn+' × '+s.ends).join(', '))
 $('single').setAttribute('aria-pressed',single)
 $('full').setAttribute('aria-pressed',!single)
 showMarkers()
}
function showMarkers(){
 const {base}=totals(plan)
 const repeats=single?1:plan.repeat
 const s=plan.stripes[selected]
 const a=s?plan.stripes.slice(0,selected).reduce((n,item)=>n+item.ends,0):0
 const bar=$('markers')
 const max=Math.floor($('warp').clientWidth/45)
 let ranges=''
 if(repeats<=max){
  for(let i=0;i<repeats;i++){
   ranges+='<span class="range">'+(s?'<span class="focus" style="left:'+a/base*100+'%;width:'+s.ends/base*100+'%"></span>':'')+'</span>'
  }
 }
 bar.innerHTML=ranges
 $('previewLabel').innerHTML=s?swatch(s.yarn)+'<span>'+nLabel(selected+1)+' · '+s.yarn+' · '+s.ends+' ends</span>':
  '<span>'+base+' ends × '+repeats+' '+(repeats===1?'repeat':'repeats')+'</span>'
}
$('warp').onclick=e=>{
 const bounds=e.currentTarget.getBoundingClientRect()
 const {base}=totals(plan)
 let end=(e.clientX-bounds.left)/bounds.width*(single?1:plan.repeat)*base%base
 const index=plan.stripes.findIndex(s=>(end-=s.ends)<0)
 if(index>=0)showStripe(index,'.yarn')
}
function previewMode(one){
 single=one
 draw()
 if($('warp').getBoundingClientRect().top<document.querySelector('header').offsetHeight){
  $('warp').scrollIntoView({block:'center'})
 }
}
$('full').onclick=()=>previewMode(false)
$('single').onclick=()=>previewMode(true)
new ResizeObserver(()=>draw()).observe($('warp'))

const modal=$('modal')
function closeModal(){
 modal.close()
 modal.className=''
}
$('close').onclick=closeModal
modal.addEventListener('click',e=>{
 if(e.target!==modal)return
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()
})
function showModal(title,body,kind=''){
 $('modalTitle').textContent=title
 modal.className=kind
 $('content').innerHTML=body
 $('content').scrollTop=0
 if(!modal.open)modal.showModal()
 else $('close').focus()
}
function structural(change,dest,focus){
 edit(p=>change(p.stripes))
 selected=dest
 renderStripes()
 showStripe(dest,focus||'.yarn')
}
function moveStripe(i,j){
 if(i===j||j<0||j>=plan.stripes.length)return
 structural(rows=>rows.splice(j,0,rows.splice(i,1)[0]),j,'[data-action=more]')
}
$('list').addEventListener('focusin',e=>{
 const row=e.target.closest('li')
 if(row)markSelection(Number(row.dataset.index))
})
$('list').onclick=e=>{
 const row=e.target.closest('li')
 if(!row)return
 const i=Number(row.dataset.index)
 markSelection(i)
 const action=e.target.closest('button')?.dataset.action
 switch(action){
  case 'color': chooseYarn(i);break
  case 'up': moveStripe(i,i-1);break
  case 'down': moveStripe(i,i+1);break
  case 'more': actions(i);break
 }
}
function actions(i){
 const size=plan.stripes.length
 const stripe=plan.stripes[i]
 showModal('Stripe '+(i+1),'<div class="pair info">'+lot(stripe.yarn)+'<span class="spacer"></span>'+stripe.ends+' ends</div>'+
 '<div class="pair"><button id="up" class="outline" '+(!i?'disabled':'')+'>'+icon('up')+'Move up</button><button id="down" class="outline" '+(i===size-1?'disabled':'')+'>'+icon('down')+'Move down</button></div>'+
 '<button id="duplicate" class="plain line">'+icon('copy')+'Duplicate stripe</button>'+
 '<button id="remove" class="plain line danger" '+(size===1?'disabled':'')+'>'+icon('bin')+'Delete stripe</button>')
 $('up').onclick=()=>{closeModal();moveStripe(i,i-1)}
 $('down').onclick=()=>{closeModal();moveStripe(i,i+1)}
 $('duplicate').onclick=()=>{closeModal();structural(rows=>rows.splice(i+1,0,copy(stripe)),i+1)}
 $('remove').onclick=()=>{closeModal();structural(rows=>rows.splice(i,1),Math.min(i,size-2))}
}
function chooseYarn(i){
 const add=i==null
 const old=add?null:plan.stripes[i]
 const current=totals(plan)
 const choices=Object.keys(cones).map(code=>{
  const need=current.rows.find(r=>r.code===code)?.pull||0
  const free=cones[code].cm-need+(old?.yarn===code?old.ends*plan.repeat*current.cm:0)
  return '<button type="button" class="plain choice" data-code="'+code+'" aria-pressed="'+(old?.yarn===code)+'">'+lot(code)+'<span class="spacer"></span><span class="availability" data-free="'+free+'"></span></button>'
 }).join('')
 showModal(add?'Add stripe':'Change yarn · Stripe '+(i+1),
  (add?'<label class="field newEnds">Ends'+numeric('newCount','New stripe ends',8,'integer')+'</label>':'')+
  '<div class="choiceTitle"><span>Yarn</span><span>Left after stripe</span></div>'+choices+
  (add?'<button class="primary stretch" id="append" disabled>'+icon('plus')+'Add stripe</button>':''))
 let picked=null
 const count=()=>add?Number($('newCount').value):old.ends
 function forecast(){
  const n=count()
  const error=validateNumber(n,'integer')
  if(add){
   $('newCount').setCustomValidity(error)
   $('newCount').setAttribute('aria-invalid',!!error)
  }
  document.querySelectorAll('.availability').forEach(el=>{
   const cm=Number(el.dataset.free)-n*plan.repeat*current.cm
   el.classList.toggle('short',!error&&cm<0)
   el.textContent=error?'—':metres(cm)+' m'
  })
 }
 forecast()
 function apply(){
  if(!$('newCount').reportValidity()||!picked)return
  const ends=count()
  closeModal()
  structural(rows=>rows.push({yarn:picked,ends}),plan.stripes.length)
 }
 if(add){
  $('newCount').oninput=forecast
  $('newCount').onfocus=()=>$('newCount').select()
  $('append').onclick=apply
 }
 document.querySelectorAll('.choice').forEach(button=>button.onclick=()=>{
  picked=button.dataset.code
  if(add){
   document.querySelectorAll('.choice').forEach(el=>el.setAttribute('aria-pressed',el===button))
   $('append').disabled=false
   return
  }
  closeModal()
  if(picked!==old.yarn)structural(rows=>{rows[i].yarn=picked},i)
 })
}
$('add').onclick=()=>chooseYarn(null)

function nameDialog(mode){
 const title=mode==='rename'?'Rename plan':mode==='copy'?'Duplicate plan':'New plan'
 const label=mode==='rename'?'Save name':mode==='copy'?'Duplicate':'Create plan'
 showModal(title,'<form id="titleForm"><label class="nameField">Plan name<input required id="planName" autocomplete="off" type="text"></label>'+
  '<button class="primary stretch">'+label+'</button></form>')
 const input=$('planName')
 input.value=mode==='new'?'':plan.name+(mode==='copy'?' copy':'')
 input.focus()
 input.select()
 input.oninput=()=>input.setCustomValidity(input.value.trim()?'':'Enter a plan name.')
 $('titleForm').onsubmit=e=>{
  e.preventDefault()
  const name=input.value.trim()
  if(!name)return
  closeModal()
  if(mode==='rename'){
   if(name!==plan.name)edit(p=>p.name=name)
  }else if(mode==='copy')addCard({...copy(plan),name})
  else addCard({schema:'reed-warp/1',name,endsPerCm:8,clothCm:100,pieces:1,gapCm:0,loomCm:50,takeUpPct:0,repeat:1,stripes:[{yarn:'C01',ends:8}]})
 }
}
$('rename').onclick=()=>nameDialog('rename')
function miniature(p){
 const base=totals(p).base
 const pitch=100/Math.min(p.repeat,5)
 let offset=0
 const stops=p.stripes.map(s=>{
  const left=offset
  offset+=pitch*s.ends/base
  return cones[s.yarn].hex+' '+left+'% '+offset+'%'
 }).join(',')
 return '<span class="thumbnail" style="background:repeating-linear-gradient(to right,'+stops+')"></span>'
}
function plans(){
 showModal('Plans',
  '<div class="pair"><button id="new" class="primary">'+icon('plus')+'New plan</button>'+
  '<button id="import" class="outline">'+icon('upload')+'Import JSON</button></div>'+
  '<input type="file" id="file" accept=".json,application/json" hidden><div role="alert" id="failure" hidden></div>'+
  '<h3>On this device</h3>'+
  desk.cards.map(({plan:p},i)=>'<button class="plain line openPlan" data-id="'+i+'">'+miniature(p)+'<span>'+esc(p.name)+'</span>'+(i===desk.current?icon('tick'):'')+'</button>').join('')+
  '<div class="pair details"><button class="plain" id="copyPlan">'+icon('copy')+'Duplicate current</button>'+
  '<button id="deletePlan" class="plain danger">'+icon('bin')+'Delete</button></div>'+
  '<h3>Studio originals</h3>'+examples.map((p,i)=>'<button class="plain line sample" data-id="'+i+'">'+miniature(p)+'<span>'+esc(p.name)+'</span>'+icon('plus')+'</button>').join(''))
 $('new').onclick=()=>nameDialog('new')
 $('copyPlan').onclick=()=>nameDialog('copy')
 $('deletePlan').onclick=()=>{
  showModal('Delete plan?','<p class="warning">Delete “'+esc(plan.name)+'” and its undo history from this device?</p><div class="pair"><button id="cancel" class="outline">Cancel</button><button id="confirm" class="danger primary">Delete plan</button></div>')
  $('cancel').onclick=plans
  $('confirm').onclick=()=>{
   closeModal()
   desk.cards.splice(desk.current,1)
   if(desk.cards.length)openCard(0)
   else addCard(copy(examples[0]))
  }
 }
 document.querySelectorAll('.openPlan').forEach(btn=>btn.onclick=()=>{
  closeModal();openCard(+btn.dataset.id)
 })
 document.querySelectorAll('.sample').forEach(btn=>btn.onclick=()=>{
  closeModal();addCard(copy(examples[+btn.dataset.id]))
 })
 $('import').onclick=()=>$('file').click()
 $('file').onchange=async e=>{
  const input=e.target,file=input.files[0]
  if(!file)return
  input.value=''
  try{
   const parsed=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
   const next=validatePlan(parsed)
   if(!input.isConnected||!modal.open)return
   closeModal()
   addCard(next)
  }catch(err){
   if(!input.isConnected||!modal.open)return
   $('failure').textContent=err instanceof SyntaxError?'Invalid JSON. Choose a reed-warp/1 file.':err.message
   $('failure').hidden=false
  }
 }
}
$('plans').onclick=plans
$('export').onclick=()=>{
 const link=document.createElement('a')
 const blob=new Blob([JSON.stringify(plan,null,2)+'\n'],{type:'application/json'})
 const url=URL.createObjectURL(blob)
 link.href=url
 link.download=plan.name.replace(/[\\/:*?"<>|]/g,'-')+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}

function sheetHTML(){
 const {base,ends,cm,span,total,rows,short}=totals(plan)
 const order=plan.stripes.map(({yarn,ends},i)=>
  '<tr><td>'+nLabel(i+1)+'</td><td><div class="lot">'+lot(yarn)+'</div></td><td>'+ends+'</td><td>'+ends*plan.repeat+'</td></tr>'
 ).join('')
 const amounts=rows.map(({code,n,pull,left})=>
  '<tr><td><div class="lot">'+lot(code)+'</div></td><td>'+n+'</td><td>'+metres(pull)+'</td><td class="'+(left<0?'short':'')+'">'+(left<0?metres(-left):'—')+'</td></tr>'
 ).join('')
 const data=[['Width',span+' cm'],['Sett',plan.endsPerCm+' ends/cm'],['Ends',ends],['Per end',cm+' cm'],['Pieces',plan.pieces],['Cloth each',plan.clothCm+' cm'],['Take-up',plan.takeUpPct+'%'],['Total',metres(total)+' m']]
 return '<div class="paper"><h3>Reed room · Winding sheet</h3><h1>'+esc(plan.name)+'</h1>'+
  '<dl>'+data.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+
  '<h2>Winding order</h2><p>Wind left to right. Work the '+base+'-end sequence <strong>'+plan.repeat+' '+(plan.repeat===1?'time':'times')+'</strong> in total.</p>'+
  '<table><thead><tr><th>#</th><th>Yarn</th><th>Ends</th><th>× '+plan.repeat+'</th></tr></thead><tbody>'+order+'</tbody></table>'+
  '<h2>Yarn to pull</h2><table><thead><tr><th>Yarn</th><th>Ends</th><th>Pull (m)</th><th>Short (m)</th></tr></thead><tbody>'+amounts+'</tbody></table>'+
  '<p>'+ (short.length?short.map(({code,left})=>code+' short by '+metres(-left)+' m').join(' · '):'All yarns in stock.')+'</p></div>'
}
$('sheet').onclick=()=>{
 showModal('Winding sheet','<button id="print" class="primary">'+icon('printer')+'Print / Save PDF</button>'+sheetHTML(),'sheet')
 $('print').onclick=()=>window.print()
}
window.addEventListener('beforeprint',()=>{$('printout').innerHTML=sheetHTML()})
async function start(){
 const [stock,...plans]=await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(async path=>{
  const file=await fetch('inputs/'+path)
  return path.endsWith('.json')?file.json():file.text()
 }))
 cones=Object.fromEntries(stock.trim().split(/\r?\n/).slice(1).map(line=>{
  const [code,shade,hex,metres]=line.split(',')
  const rgb=hex.slice(1).match(/../g).map(pair=>parseInt(pair,16))
  return [code,{shade,hex,rgb,cm:Math.round(Number(metres)*100)}]
 }))
 examples=plans
 let saved
 try{saved=JSON.parse(localStorage.getItem(storageName))}catch{}
 desk=saved||{current:0,cards:examples.map(item=>({plan:copy(item),past:[],future:[]}))}
 openCard(desk.current)
}
start()

