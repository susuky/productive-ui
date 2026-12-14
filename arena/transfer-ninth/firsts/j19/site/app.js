import {studio, validate, fields, problem, measure, metres, fmt} from './model.js'
import {weave, mark, locate, ruler} from './fabric.js'

const $=s=>document.querySelector(s)
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icons={
  chevron:'M6 9l6 6 6-6', undo:'M9 5l-6 6 6 6 M3 11h11q7 0 7 8',
  redo:'M15 5l6 6-6 6 M21 11H10q-7 0-7 8', check:'M4 12l5 5L20 6',
  folder:'M3 19h18l1-12H11L9 4H3a1 1 0 0 0-1 1z',
  sliders:'M3 6h4m4 0h10 M3 18h10m4 0h4 M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  print:'M6 8V3h12v5 M6 17H2V9a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v8h-4 M6 14h12v7H6z M18 11h.1',
  share:'M5 10H3v11h18V10h-2 M12 15V2m-5 5 5-5 5 5',
  in:'M3 16v5h18v-5 M12 15V3m-5 7 5 5 5-5',
  out:'M3 16v5h18v-5 M12 15V3m-5 5 5-5 5 5',
  pencil:'M4 15 16 3a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1z M14 5l5 5',
  copy:'M8 8h13v13H8z M16 5V3H3v13h2',trash:'M3 6h18M5 6l1 15h12l1-15 M9 6V3h6v3M10 10v7m4-7v7',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14', close:'M5 5l14 14M5 19L19 5',
  warning:'M12 3 2 21h20z M12 10v4m0 3v.1', up:'M5 11l7-7 7 7 M12 4v16',down:'M5 13l7 7 7-7M12 20V4',
  more:'M5 12a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0M13 12a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0M21 12a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0',
  right:'M9 6l6 6-6 6'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="icon ${k}"><path d="${icons[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const key='reed-room/1/'+new URL('.',location.href).pathname
const dialog=$('#dialog')
const mobile=matchMedia('(max-width: 939px)')
const newCard=plan=>({plan,past:[],future:[],selected:null,unit:false,tab:'stripes'})
let lots,book,card,p,m,timer,scope={},editing=null
function say(message){
  clearTimeout(timer)
  $('#notice').textContent=message
  timer=setTimeout(()=>$('#notice').textContent='',3100)
}
function save(){
  let saved=true
  try{localStorage.setItem(key,JSON.stringify(book))}catch{saved=false}
  $('#saveState').hidden=!saved
  $('#saveError').hidden=saved
}
function swatch(code){
  return `<span aria-hidden="true" class="swatch" style="--yarn:${lots.get(code).hex}"></span>`
}
function yarn(code){
  return swatch(code)+'<span class="identity"><b>'+lots.get(code).name+'</b> <span class="code">'+code+'</span></span>'
}
function tinyWarp(plan){
  return '<span class="tinyWarp" aria-hidden="true">'+plan.stripes.map(s=>`<i style="background:${lots.get(s.yarn).hex};flex:${s.ends}"></i>`).join('')+'</span>'
}
function stepper(i,n){
  const label=i<0?'Repeats':'Ends for stripe '+(i+1)
  return `<span class="stepper">
    <button class="plain" data-do="less" data-i="${i}" aria-label="Decrease ${label.toLowerCase()}" ${n===1?'disabled':''}>${icon('minus')}</button>
    <input type="text" inputmode="numeric" autocomplete="off" aria-label="${label}" data-step="${i}" value="${n}">
    <button class="plain" data-do="more" data-i="${i}" aria-label="Increase ${label.toLowerCase()}">${icon('plus')}</button></span>`
}
function stripes(){
  $('#repeats').innerHTML=`<div><b>Repeats</b> <span id="perRepeat"></span></div>${stepper(-1,p.repeat)}`
  $('#stripes').innerHTML=p.stripes.map(({yarn:code,ends},i)=>`
    <li data-index="${i}">
      <button data-do="select" class="index plain" data-i="${i}" aria-label="Highlight stripe ${i+1}">${i+1}</button>
      <button data-do="yarn" data-i="${i}" class="plain yarn" aria-label="Change yarn for stripe ${i+1}, ${lots.get(code).name} ${code}">${yarn(code)}${icon('chevron')}</button>
      ${stepper(i,ends)}
      <button class="plain square" data-do="actions" data-i="${i}" aria-label="Stripe ${i+1} actions" title="Move, duplicate or remove stripe ${i+1}">${icon('more')}</button>
    </li>`).join('')
}
function select(i){
  card.selected=i
  document.querySelectorAll('[data-index]').forEach(el=>{
    const on=Number(el.dataset.index)===i
    el.classList.toggle('selected',on)
    el.querySelector('.index').setAttribute('aria-pressed',on)
  })
  $('#readout').textContent=i==null?'':'#'+(i+1)+' · '+p.stripes[i].yarn+' · '+p.stripes[i].ends+' ends'
  mark($('#markers'),p,m,i,card.unit)
}
function draw(){
  weave($('#warp'),p,lots,card.unit)
  ruler(card.unit?m.base/p.endsPerCm:m.width,$('#ruler'))
  mark($('#markers'),p,m,card.selected,card.unit)
}
function tabs(){
  const stock=card.tab==='stock'
  $('.workspace').classList.toggle('showStock',stock)
  $('[data-do="stock"]').setAttribute('aria-pressed',stock)
  $('[data-do="stripes"]').setAttribute('aria-pressed',!stock)
}
function inventory(){
  const summary=m.short.length?icon('warning')+m.short.length+' short':icon('check')+'In stock'
  for(const id of ['#stockState','#stockBadge']){
    $(id).innerHTML=summary
    $(id).className=m.short.length?'badge short':'badge'
  }
  const rows=m.rows.slice()
  if($('#allLots').checked){
    for(const lot of lots.values())if(!rows.some(r=>r.code===lot.code))rows.push({...lot,ends:0,need:0,balance:lot.stock})
  }
  $('#stockRows').innerHTML=`<table aria-label="Cone inventory in metres"><thead><tr>
    <th>Yarn &amp; lot</th><th class="endsCol">Ends</th><th>Need (m)</th><th>Stock (m)</th><th>Balance (m)</th>
    </tr></thead><tbody>${rows.map(r=>`
    <tr class="${r.balance<0?'deficit':''}">
      <th scope="row"><span class="lot">${yarn(r.code)}</span></th>
      <td class="endsCol">${r.ends}</td><td>${metres(r.need)}</td><td>${metres(r.stock)}</td>
      <td>${r.balance<0?'<strong>Short '+metres(-r.balance)+'</strong>':metres(r.balance)}</td>
    </tr>`).join('')}</tbody></table>`
}
function update(rebuild=true){
  card=book.cards[book.current]
  p=card.plan
  m=measure(p,lots)
  if(rebuild){
    document.title=p.name+' · Reed room'
    $('#planName').textContent=p.name
    $('#name').setAttribute('aria-label',p.name+', rename plan')
    stripes()
  }
  $('#metrics').innerHTML=[['Width',fmt(m.width)+' <small>cm</small>'],['Ends',m.count],['Length / end',m.perEnd+' <small>cm</small>'],['Total yarn',metres(m.total)+' <small>m</small>']].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')
  $('#perRepeat').innerHTML=m.base+' ends<span class="each"> each</span>'
  $('[data-do="wide"]').setAttribute('aria-pressed',!card.unit)
  $('[data-do="unit"]').setAttribute('aria-pressed',card.unit)
  for(const [k,list] of [['undo',card.past],['redo',card.future]]){
    const el=$('#'+k), label=(k==='undo'?'Undo':'Redo')+(list.length?' '+list.at(-1).label:'')
    el.disabled=!list.length
    el.setAttribute('aria-label',label)
    el.title=label
  }
  select(card.selected)
  tabs()
  inventory()
  draw()
  $('#paper').innerHTML=sheet()
}
function snapshot(label){
  return {plan:p,selected:card.selected,label}
}
function change(next,label,i=card.selected,live=false){
  validate(next,lots)
  if(JSON.stringify(p)===JSON.stringify(next))return
  if(!live||!editing.started){
    card.past.push(snapshot(label))
    card.future=[]
    if(live)editing.started=true
  }
  card.plan=next
  card.selected=i
  update(!live)
  save()
}
function historyAction(redo){
  const [a,b]=redo?[card.future,card.past]:[card.past,card.future]
  if(!a.length)return
  const state=a.pop()
  b.push(snapshot(state.label))
  card.plan=state.plan
  card.selected=state.selected
  update()
  save()
  say((redo?'Redid ':'Undid ')+state.label)
  const el=$('#'+(redo?'redo':'undo'))
  if(el.disabled)$('#'+(redo?'undo':'redo')).focus({preventScroll:true})
}
function adjust(i,n,live=false){
  const next=structuredClone(p)
  if(i<0)next.repeat=n
  else next.stripes[i].ends=n
  change(next,i<0?'repeat count':'stripe '+(i+1)+' ends',i<0?card.selected:i,live)
}
function focusRow(i,action='yarn',scroll=true){
  const el=$('[data-do="'+action+'"][data-i="'+i+'"]')
  if(!el)return
  el.focus({preventScroll:true})
  if(scroll)el.scrollIntoView({block:'nearest'})
}
function editInput(el){
  if(!editing)editing={started:false,initial:el.value,future:card.future}
  const i=Number(el.dataset.step), n=Number(el.value)
  let message=problem(i<0?'Repeats':'Ends',n)
  if(!message){
    try{
      adjust(i,n,true)
      el.previousElementSibling.disabled=n===1
    }catch(e){message=e.message}
  }
  el.setCustomValidity(message)
  el.setAttribute('aria-invalid',Boolean(message))
  if(message)say(message+' Using the last valid count.')
  else $('#notice').textContent=''
}
function finishInput(el){
  const i=Number(el.dataset.step),n=i<0?p.repeat:p.stripes[i].ends
  if(!el.validity.valid)say('Kept '+n+'. '+el.validationMessage)
  el.value=n
  el.removeAttribute('aria-invalid')
  el.setCustomValidity('')
  if(editing?.started&&JSON.stringify(card.past.at(-1)?.plan)===JSON.stringify(p)){
    card.past.pop()
    card.future=editing.future
    update(false)
    save()
  }
  editing=null
}
function choose(index){
  book.current=index
  update()
  save()
  window.scrollTo(0,0)
}
function addCard(next){
  validate(next,lots)
  book.cards.push(newCard(next))
  choose(book.cards.length-1)
}

function sheet(){
  let running=0
  return `
    <div class="sheetTitle"><div><b>REED ROOM &nbsp; / &nbsp; WINDING SHEET</b><h2>${esc(p.name)}</h2></div>${tinyWarp(p)}</div>
    <div class="sheetMetrics">
    ${[['Width',fmt(m.width)+' cm'],['Sett',p.endsPerCm+' ends/cm'],['Total ends',m.count],['Length per end',m.perEnd+' cm']].map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')}
    </div>
    <p>${p.pieces} × ${p.clothCm} cm cloth · ${p.takeUpPct}% take-up · ${p.gapCm} cm between pieces · ${p.loomCm} cm loom waste</p>
    <h3>Wind left to right · ${p.repeat} ${p.repeat===1?'repeat':'repeats'}</h3>
    <p>Wind the full sequence ${p.repeat} ${p.repeat===1?'time':'times'}, ${m.base} ends each. Start each repeat at stripe 1.</p>
    <table><thead><tr><th>#</th><th>Yarn &amp; lot</th><th>Ends</th><th>In repeat</th></tr></thead>
    <tbody>${p.stripes.map((s,i)=>{
      const start=running+1
      running+=s.ends
      return `<tr><td>${i+1}</td><th scope="row"><span class="lot">${yarn(s.yarn)}</span></th><td>${s.ends}</td><td>${start}–${running}</td></tr>`
    }).join('')}</tbody></table>
    <h3>Yarn to pull · ${metres(m.total)} m</h3>
    <table><thead><tr><th>Yarn &amp; lot</th><th>Ends</th><th>Pull (m)</th><th>Stock (m)</th><th>Short (m)</th></tr></thead>
    <tbody>${m.rows.map(r=>`<tr><th scope="row"><span class="lot">${yarn(r.code)}</span></th><td>${r.ends}</td><td>${metres(r.need)}</td><td>${metres(r.stock)}</td><td>${r.balance<0?'<b>'+metres(-r.balance)+'</b>':'—'}</td></tr>`).join('')}</tbody></table>
    <p class="sheetShort">${m.short.length?'Shortfalls · '+m.short.map(r=>r.code+' needs '+metres(-r.balance)+' m more').join(' · '):'All yarn in stock.'}</p>`
}
function download(){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)+'\n'],{type:'application/json'}))
  link.download=p.name.replace(/[\\/:*?"<>|]/g,'-')+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
const button=(action,label,symbol,cls='outline',extra='')=>`<button type="button" class="${cls}" data-do="${action}" ${extra}>${symbol?icon(symbol):''}${label}</button>`
const footer=(label,other='')=>`<div class="dialogFoot">${other}${button('close','Cancel',null,'plain')}<button class="primary" type="submit">${label}</button></div>`
const alertBox='<p role="alert" class="error" id="problem" hidden></p>'
function open(title,html,kind,i,cls=''){
  scope={kind,i}
  dialog.className=cls
  dialog.innerHTML=`<div class="dialogTop"><h2 id="dialogTitle">${title}</h2>${button('close','','close','plain square','aria-label="Close"')}</div>
    <div class="dialogContent">${html}</div>`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  const focus=dialog.querySelector('[data-start]')||dialog.querySelector('button:not(:disabled)')
  focus?.focus({preventScroll:true})
  if(focus?.tagName==='INPUT')focus.select()
}
function close(){
  if(dialog.open)dialog.close()
  scope={}
}
function plans(){
  open('Plans'+($('#saveError').hidden?'<span class="savedNote">Saved locally</span>':''),`
    <div class="choices">${button('new','New plan','plus','primary')}${button('import','Import JSON','in')}</div>
    <div class="planList">${book.cards.map(({plan},i)=>{
      const info=measure(plan,lots)
      return `<button class="plain plan" data-do="choose" data-i="${i}" ${i===book.current?'aria-current="true"':''}>${tinyWarp(plan)}
      <span><b>${esc(plan.name)}</b><small>${fmt(info.width)} cm · ${info.count} ends · ${info.perEnd} cm/end</small></span>
      ${icon(i===book.current?'check':'right')}</button>`
    }).join('')}</div>
    <div class="dialogFoot">${button('copy','Duplicate current plan','copy','plain')}</div>`,'plans')
}
function naming(kind){
  const [title,name,label]={
    new:['New plan','','Create plan'],
    rename:['Rename plan',p.name,'Save name'],
    copy:['Duplicate plan',p.name+' copy','Create copy']
  }[kind]
  open(title,`<form><label>Plan name<input data-start name="name" required value="${esc(name)}" autocomplete="off"></label>
    ${kind==='new'?'<p>Start with 8 ends of Chalk C01. Adjust the sett and length in Warp Setup.</p>':''}
    ${alertBox}${footer(label)}</form>`,kind)
}
function setup(){
  open('Warp setup',`<form novalidate>
    <div class="fieldGrid">${Object.entries(fields).map(([key,[label,unit,type]])=>`
    <label>${label}<span class="withUnit"><input inputmode="${type==='integer'?'numeric':'decimal'}" name="${key}" type="text" value="${p[key]}" autocomplete="off">${unit?'<span>'+unit+'</span>':''}</span></label>`).join('')}</div>
    <div id="estimate"></div>${alertBox}${footer('Apply setup')}</form>`,'setup')
  estimate()
}
function readSetup(){
  const next=structuredClone(p)
  for(const field of Object.keys(fields)){
    const el=dialog.querySelector('[name="'+field+'"]')
    const n=el.value.trim()?Number(el.value):NaN
    const msg=problem(field,n)
    if(msg){
      el.setAttribute('aria-invalid',true)
      throw Error(msg)
    }
    el.removeAttribute('aria-invalid')
    next[field]=n
  }
  return validate(next,lots)
}
function estimate(){
  const el=$('#estimate')
  try{
    const out=measure(readSetup(),lots)
    el.innerHTML='<b>'+fmt(out.width)+' cm wide · '+out.perEnd+' cm per end</b><br>'+metres(out.total)+' m total · '+(out.short.length?out.short.map(r=>r.code+' short '+metres(-r.balance)+' m').join(', '):'All yarn in stock')
    $('#problem').hidden=true
  }catch(e){el.textContent=e.message}
}
function palette(i,add=false){
  const current=add?'C01':p.stripes[i].yarn
  const title=add?'Add stripe':'Stripe '+(i+1)+' · Choose yarn'
  const grid=[...lots.values()].map(lot=>`
    <button class="plain pick" data-do="pick" data-code="${lot.code}" type="button" aria-pressed="${current===lot.code}" ${!add&&current===lot.code?'data-start':''}>
      ${swatch(lot.code)}<span><b>${lot.name}</b><small>${lot.code} · ${metres(lot.stock)} m</small></span>${icon('check')}
    </button>`).join('')
  const count=add?`<label class="addCount">Ends<input name="ends" data-start inputmode="numeric" value="8" autocomplete="off"></label>`:''
  open(title,`<form>${count}<div class="picks">${grid}</div>${alertBox}${add?footer('Add stripe'):''}</form>`,add?'add':'yarn',i)
  scope.code=current
}
function actions(i){
  const s=p.stripes[i]
  const buttons=[['up','Move up','up',i===0],['down','Move down','down',i===p.stripes.length-1],['duplicate','Duplicate stripe','copy'],['insert','Insert after','plus'],['remove','Remove stripe','trash',p.stripes.length===1]]
  open('Stripe '+(i+1),`<div class="lot summary">${yarn(s.yarn)} <b>${s.ends} ends</b></div>
    <div class="menu">${buttons.map(([action,label,symbol,off])=>button(action,label,symbol,'plain',off?'disabled':'')).join('')}</div>`,'actions',i,'small')
}
function reorder(action,i){
  const next=structuredClone(p)
  let to=i
  const list=next.stripes
  const verbs={up:'move',down:'move',duplicate:'duplicate',remove:'remove'}
  if(action==='duplicate'){
    list.splice(i+1,0,{...list[i]})
    to++
  }else if(action==='remove'){
    list.splice(i,1)
    to=Math.min(to,list.length-1)
  }else{
    to+=action==='up'?-1:1
    list.splice(to,0,list.splice(i,1)[0])
  }
  close()
  change(next,verbs[action]+' stripe '+(i+1),to)
  focusRow(to,'actions')
  if(action==='remove')say('Stripe '+(i+1)+' removed. Undo to restore it.')
}
function share(){
  open('Share plan',`<div class="menu">${button('export','Export JSON','out','plain')}${button('sheet','Winding sheet','print','plain')}${button('import','Import JSON','in','plain')}</div>`,'share',null,'small')
}
function importPlan(){
  open('Import JSON',`
    <form><p>Open a reed-warp/1 card as a new plan.</p>
    <input type="file" accept=".json,application/json" aria-label="Choose JSON file" id="file">
    <label>Or paste JSON<textarea rows="6" spellcheck="false" name="json"></textarea></label>
    ${alertBox}${footer('Import plan')}</form>`,'import')
  const here=scope
  $('#file').addEventListener('change',async e=>{
    const file=e.target.files[0]
    if(!file)return
    try{
      const value=await file.text()
      if(here===scope){
        dialog.querySelector('textarea').value=value
        importValue(value)
      }
    }catch(e){if(here===scope)warn(e.message)}
  })
}
function importValue(value){
  try{
    addCard(JSON.parse(value))
    close()
    say('Imported '+p.name)
  }catch(e){warn(e instanceof SyntaxError?'Invalid JSON. Check the file or edit the pasted card.':e.message)}
}
function warn(message){
  const el=dialog.open&&$('#problem')
  if(!el){say(message);return}
  el.textContent=message
  el.hidden=false
  el.scrollIntoView({block:'nearest'})
}
function submit(e){
  e.preventDefault()
  const v=new FormData(e.target), {kind,i}=scope
  let focus=null
  try{
    if(kind==='import')return importValue(v.get('json'))
    if(kind==='setup')change(readSetup(),'warp setup')
    if(['rename','copy','new'].includes(kind)){
      const name=v.get('name').trim()
      if(!name)throw Error('Enter a plan name.')
      if(kind==='rename')change({...p,name},'rename plan')
      if(kind==='copy')addCard({...structuredClone(p),name})
      if(kind==='new')addCard({schema:'reed-warp/1',name,endsPerCm:8,clothCm:100,pieces:1,gapCm:0,loomCm:50,takeUpPct:8,repeat:1,stripes:[{yarn:'C01',ends:8}]})
    }
    if(kind==='add'){
      const ends=Number(v.get('ends'))
      const msg=problem('Ends',ends)
      if(msg)throw Error(msg)
      const next=structuredClone(p)
      next.stripes.splice(i,0,{yarn:scope.code,ends})
      card.tab='stripes'
      change(next,'add stripe '+(i+1),i)
      focus=i
    }
    close()
    if(focus!==null)focusRow(focus)
  }catch(e){warn(e.message)}
}
function execute(control){
  const action=control.dataset.do,i=Number(control.dataset.i)
  $('#notice').textContent=''
  switch(action){
    case 'save':save();break
    case 'close':close();break
    case 'plans':plans();break
    case 'choose':close();choose(i);break
    case 'new':case 'copy':case 'rename':naming(action);break
    case 'undo':case 'redo':historyAction(action==='redo');break
    case 'wide':case 'unit':
      card.unit=action==='unit';update(false);save();break
    case 'stripes':case 'stock':
      card.tab=action
      tabs()
      save()
      if(action==='stock'&&mobile.matches){
        const last=$('#stockRows tbody tr:last-child')
        const scroll=Math.max(0,last.getBoundingClientRect().bottom-innerHeight+12)
        window.scrollBy(0,Math.min(scroll,Math.max(0,$('.tabs').getBoundingClientRect().top-60)))
      }
      break
    case 'setup':setup();break
    case 'add':palette(p.stripes.length,true);break
    case 'insert':palette(scope.i+1,true);break
    case 'select':select(card.selected===i?null:i);save();break
    case 'yarn':palette(i);break
    case 'pick':{
      const code=control.dataset.code
      if(scope.kind==='add'){
        scope.code=code
        dialog.querySelectorAll('.pick').forEach(b=>b.setAttribute('aria-pressed',control===b))
      }else{
        const j=scope.i,next=structuredClone(p)
        next.stripes[j].yarn=code
        close()
        change(next,'stripe '+(j+1)+' yarn',j)
        select(j)
        save()
        focusRow(j)
      }
      break
    }
    case 'less':case 'more':{
      const n=(i<0?p.repeat:p.stripes[i].ends)+(action==='more'?1:-1)
      adjust(i,n)
      focusRow(i,n===1?'more':action,false)
      break
    }
    case 'actions':actions(i);break
    case 'duplicate':case 'remove':case 'up':case 'down':reorder(action,scope.i);break
    case 'share':share();break
    case 'export':close();download();break
    case 'import':importPlan();break
    case 'sheet':
      open('Winding sheet',`<div class="sheetView">${sheet()}</div><div class="dialogFoot">${button('print','Print sheet','print','primary')}</div>`,'sheet',null,'sheetDialog')
      break
    case 'print':window.print();break
  }
}
function listen(){
  dialog.addEventListener('submit',submit)
  dialog.addEventListener('cancel',()=>scope={})
  dialog.addEventListener('input',()=>{if(scope.kind==='setup')estimate()})
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-do]')
    if(!el||el.disabled)return
    try{execute(el)}catch(err){warn(err.message)}
  })
  $('#allLots').addEventListener('change',inventory)
  $('#warp').addEventListener('click',e=>{
    $('#notice').textContent=''
    const rect=e.target.getBoundingClientRect()
    const i=locate((e.clientX-rect.left)/rect.width,p,m.base,card.unit)
    card.tab='stripes'
    tabs()
    select(card.selected===i?null:i)
    save()
    if(card.selected!==null)focusRow(i,'select')
  })
  document.addEventListener('focusin',e=>{
    if(e.target.matches('[data-step]')){
      editing={started:false,initial:e.target.value,future:card.future}
      e.target.select()
    }
  })
  document.addEventListener('input',e=>{if(e.target.matches('[data-step]'))editInput(e.target)})
  document.addEventListener('focusout',e=>{if(e.target.matches('[data-step]'))finishInput(e.target)})
  document.addEventListener('keydown',e=>{
    if(dialog.open)return
    if(e.target.matches('input,textarea')){
      if(e.target.matches('[data-step]')){
        if(e.key==='Escape'&&editing){
          e.target.value=editing.initial
          editInput(e.target)
        }
        if(e.key==='Enter'||e.key==='Escape')e.target.blur()
      }
      return
    }
    if((e.metaKey||e.ctrlKey)&&['z','y'].includes(e.key.toLowerCase())){
      e.preventDefault()
      historyAction(e.shiftKey||e.key.toLowerCase()==='y')
    }
  })
  new ResizeObserver(draw).observe($('#fabric'))
}
async function start(){
  const data=await studio()
  lots=data.lots
  try{book=JSON.parse(localStorage.getItem(key))}catch{}
  if(!book)book={cards:data.plans.map(newCard),current:0}
  update()
  save()
  listen()
}
start().catch(e=>{say(e.message);console.error(e)})
