import {fields,fresh,problem,check,measure} from './warp.js'
import {preview,paint} from './fabric.js'

const $=id=>document.getElementById(id)
const paths={
  plus:'M5 12h14M12 5v14', minus:'M5 12h14', x:'M6 6l12 12M18 6 6 18',
  undo:'M8 4 3 9l5 5M4 9h10a5.5 5.5 0 0 1 0 11h-3',
  redo:'M16 4l5 5-5 5m4-5H10a5.5 5.5 0 0 0 0 11h3',
  folder:'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20',
  check:'m4 12 5 5L20 6', chev:'M6 9l6 6 6-6',
  download:'M4 15v5h16v-5M12 3v12l-5-5m5 5 5-5',
  upload:'M4 15v5h16v-5M12 15V3L7 8m5-5 5 5',
  print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  pen:'m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z',
  up:'M12 20V4m-7 7 7-7 7 7', down:'M12 4v16m-7-7 7 7 7-7',
  copy:'M8 8h12v13H8zM4 16V3h11',
  trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
  more:'M5 12h1m5.5 0h1m5.5 0h1',
  ruler:'M3 6h18v12H3zM7 6v5m5-5v3m5-3v5',
  warning:'M12 3 2 21h20zM12 10v4m0 3v.2',
  reset:'M3 4v6h6M4 10a8.5 8.5 0 1 1 .5 6',
  zoom:'M15 15l6 6M4 10a6 6 0 1 0 12 0 6 6 0 0 0-12 0m3 0h6m-3-3v6',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m11-5v5h-5'
}
const icon=name=>'<svg class="i i-'+name+'" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="'+paths[name]+'"/></svg>'
document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:3})
const metres=cm=>(cm/100).toFixed(2)
const cm=n=>number(n)+' <small>cm</small>'
const chip=lot=>'<span class="chip" style="--shade:'+lot.hex+'"></span>'
const lotLabel=lot=>'<span class="lot">'+chip(lot)+'<span>'+lot.shade+' <small>'+lot.yarn+'</small></span></span>'
const narrow=matchMedia('(max-width: 800px)')
const source=async path=>(await fetch('./data/'+path)).text()
const [csv,...examples]=await Promise.all([source('cones.csv'),...['breakwater.json','dusk.json'].map(f=>source(f).then(JSON.parse))])
const cones=new Map(csv.trim().split(/\r?\n/).slice(1).map(row=>{
  const [yarn,shade,hex,metres]=row.split(',')
  return [yarn,{yarn,shade,hex,have:Math.round(Number(metres)*100)}]
}))
const memory='reed-room/1:'+new URL('.',location.href).pathname
const record=(plan,origin=null)=>({plan,origin,undo:[],redo:[]})
let state={cards:examples.map((p,i)=>record(p,i)),index:0}
try {
  const stored=JSON.parse(localStorage.getItem(memory))
  if (stored) state=stored
} catch {}
const active=()=>state.cards[state.index]
let m,group=null,timer,failedSave=false
const work=()=>active().plan
function message(s) {
  clearTimeout(timer)
  $('message').textContent=s
  timer=setTimeout(()=>$('message').textContent='',4200)
}
function save(){
  try{
    localStorage.setItem(memory,JSON.stringify(state))
    if(failedSave) {
      $('save').innerHTML=icon('check')+'<span>Saved</span>'
      $('save').classList.remove('failed')
    }
    failedSave=false
  }catch{
    failedSave=true
    $('save').classList.add('failed')
    $('save').textContent='Unsaved'
    message('Storage full. Export JSON to keep this plan.')
  }
}
function commit(next,key=null){
  const issue=check(next,cones)
  if(issue){message(issue);return false}
  const card=active()
  if(!key||group!==key){
    card.undo.push(card.plan)
    if(card.undo.length>100) card.undo.shift()
  }
  card.redo=[]
  card.plan=next
  group=key
  save()
  return true
}
function history(from,to) {
  const card=active()
  if(!card[from].length)return
  const id=document.activeElement.id
  card[to].push(card.plan)
  card.plan=card[from].pop()
  group=null
  save()
  render()
  if($(id)&&!$(id).disabled) $(id).focus({preventScroll:true})
}
$('undo').onclick=()=>history('undo','redo')
$('redo').onclick=()=>history('redo','undo')
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||!(e.ctrlKey||e.metaKey)||e.altKey)return
  if(['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault()
    if(e.shiftKey||e.key.toLowerCase()==='y') history('redo','undo')
    else history('undo','redo')
  }
})
function tab(name){
  $('panels').dataset.view=name
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===name)))
  document.querySelectorAll('.panel').forEach(s=>s.classList.toggle('current',s.id===name))
  if(narrow.matches&&$('tabs').getBoundingClientRect().top<=60) $('tabs').scrollIntoView({block:'start'})
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab))
$('availability').onclick=()=>{
  tab('stock')
  $('stock').focus({preventScroll:true})
  $('stock').scrollIntoView({block:'nearest'})
}
function reveal(i,control='yarn'){
  tab('stripes')
  const row=$('row-'+i)
  if(!row)return
  const target=row.querySelector('[data-field="'+control+'"]')||$('yarn-'+i)
  target.focus({preventScroll:true})
  row.scrollIntoView({block:'nearest'})
}
const fabric=preview({canvas:$('fabric'),selected:$('selected'),ruler:$('ruler'),tip:$('tip'),zoom:$('zoom'),pick:reveal,icon})
function stat(){
  const p=work()
  document.title=p.name+' · Reed room'
  $('total').textContent=number(m.ends)
  $('width').innerHTML=cm(m.width)
  $('length').innerHTML=cm(m.length)
  $('motif').textContent=number(m.motif)
  $('result').textContent=number(m.length)+' cm'
  $('math').innerHTML=[
    ['Cloth × '+p.pieces,m.cloth],['Take-up ('+p.takeUpPct+'%)',m.takeUp],
    ['Gaps × '+(p.pieces-1),m.gaps],['Loom waste',p.loomCm],['Before rounding',m.raw]
  ].map(([name,n])=>'<div><dt>'+name+'</dt><dd>'+number(n)+' cm</dd></div>').join('')
  const short=m.short.length
  const label=short?short+' yarn'+(short>1?'s':'')+' short':'In stock'
  $('availability').className=short?'short':'ok'
  $('availability').innerHTML=icon(short?'warning':'check')+label
  $('availability').setAttribute('aria-label',label+' · Check stock')
  document.querySelector('.dot').hidden=!short
}
function stock(){
  const lots=m.lots.slice()
  if($('all').checked) for(const lot of cones.values()) {
    if(!lots.some(l=>l.yarn===lot.yarn))lots.push({...lot,pull:0,ends:0,left:lot.have})
  }
  $('stock-lines').innerHTML=lots.map(lot=>'<tr class="'+(lot.left<0?'deficit':lot.ends?'':'unused')+'"><th scope="row">'+lotLabel(lot)+'</th><td>'+lot.ends+'</td><td>'+metres(lot.pull)+'</td><td>'+metres(lot.have)+'</td><td>'+metres(lot.left)+'</td></tr>').join('')
  $('stock-foot').innerHTML='<tr><th scope="row">Total</th><td>'+m.ends+'</td><td>'+metres(m.pull)+'</td><td colspan="2"></td></tr>'
  $('stock-note').className=m.short.length?'short':'ok'
  $('stock-note').innerHTML=icon(m.short.length?'warning':'check')+'<span>'+(m.short.length?m.short.map(l=>'<b>'+l.yarn+'</b> · '+metres(-l.left)+' m short').join('<br>'):'Enough yarn for this warp')+'</span>'
}
$('all').onchange=stock
function refresh(reset=false) {
  m=measure(work(),cones)
  $('undo').disabled=!active().undo.length
  $('redo').disabled=!active().redo.length
  stat()
  stock()
  fabric.update(work(),m,reset)
}
function setValue(key,n,i=null){
  const p=work()
  if (i===null) return {...p,[key]:n}
  const stripes=p.stripes.slice()
  stripes[i]={...stripes[i],[key]:n}
  return {...p,stripes}
}
function bind(input,key,kind,i=null){
  const value=()=>i===null?work()[key]:work().stripes[i][key]
  input.value=value()
  function change(){
    const val=key==='name'?input.value:input.valueAsNumber
    const msg=key==='name'?(val.trim()?'':'Enter a name.'):problem(val,kind)
    const next=setValue(key,val,i)
    const issue=msg||check(next,cones)
    input.setCustomValidity(issue)
    input.setAttribute('aria-invalid',String(!!issue))
    const box=input.closest('.field,.namebox,.step')
    box.classList.toggle('invalid',!!issue)
    box.querySelector('.field-error').textContent=issue
    if(issue||val===value())return
    if(commit(next,input.id)){
      refresh()
      if (i!==null) fabric.mark(i)
      if(box.classList.contains('step')) box.querySelector('.decrease').disabled=val<=1
    }
  }
  input.addEventListener('input',change)
  input.addEventListener('blur',()=>{
    group=null
    if(!input.validity.valid){
      const reason=input.validationMessage
      input.value=value()
      change()
      message(reason+' Kept '+value()+'.')
    }
  })
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){
      if(input.validity.valid)input.blur()
      else input.reportValidity()
    }
    if(e.key==='Escape'){
      input.value=value()
      change()
      input.blur()
    }
  })
}
function stepper(holder,key,title,i=null){
  const id=i===null?key:key+'-'+i
  const current=()=>i===null?work()[key]:work().stripes[i][key]
  holder.className='step'
  holder.innerHTML='<button class="decrease" aria-label="Decrease '+title+'">'+icon('minus')+'</button>'+
    '<input data-field="'+key+'" type="number" inputmode="numeric" min="1" step="1" required aria-label="'+title+'" id="'+id+'">'+
    '<button class="increase" aria-label="Increase '+title+'">'+icon('plus')+'</button><span class="field-error"></span>'
  const input=holder.querySelector('input')
  bind(input,key,'whole',i)
  const [less,more]=holder.querySelectorAll('button')
  less.disabled=current()<=1
  function step(d){
    const n=current()+d
    if(commit(setValue(key,n,i))){
      input.value=n
      less.disabled=n<=1
      refresh()
      if(i!==null) fabric.mark(i)
    }
  }
  less.onclick=()=>step(-1)
  more.onclick=()=>step(1)
}
const moves={up:'Move up',down:'Move down',copy:'Duplicate',trash:'Delete'}
const options=[...cones.values()].map(c=>'<option value="'+c.yarn+'">'+c.shade+' · '+c.yarn+'</option>').join('')
function actionButtons(i,menu=false) {
  const n=work().stripes.length
  return Object.entries(moves).map(([id,label])=>{
    const disabled=(id==='up'&&i===0)||(id==='down'&&i===n-1)||(id==='trash'&&n===1)
    return '<button data-action="'+id+'" class="'+(menu?'':'icon ') + id+'" '+(disabled?'disabled':'')+' title="'+label+'" aria-label="'+label+' stripe '+(i+1)+'">'+icon(id)+(menu?label:'')+'</button>'
  }).join('')
}
function action(i,what) {
  const stripes=work().stripes.slice()
  let target=i
  if(what==='copy')stripes.splice(++target,0,{...stripes[i]})
  if(what==='up'||what==='down'){
    target+=what==='up'?-1:1
    stripes.splice(target,0,stripes.splice(i,1)[0])
  }
  if(what==='trash')stripes.splice(i,1)
  if(what==='add'){
    target=stripes.length
    stripes.push({yarn:'C01',ends:8})
  }
  if(commit({...work(),stripes})){
    drawRows()
    refresh()
    target=Math.min(target,stripes.length-1)
    reveal(target)
    if(!narrow.matches&&['up','down'].includes(what)){
      const b=$('row-'+target).querySelector('.'+what)
      if(!b.disabled)b.focus({preventScroll:true})
    }
  }
}
$('add').onclick=()=>action(-1,'add')
function drawRows(){
  $('sequence').replaceChildren()
  work().stripes.forEach(({yarn},i)=>{
    const row=document.createElement('div')
    row.className='stripe grid'
    row.id='row-'+i
    row.innerHTML='<span class="index">'+(i+1)+'</span>'+
      '<label class="choose">'+chip(cones.get(yarn))+'<select data-field="yarn" aria-label="Stripe '+(i+1)+' yarn" id="yarn-'+i+'">'+options+'</select>'+icon('chev')+'</label>'+
      '<div></div><div class="row-actions">'+actionButtons(i)+'</div>'+
      '<button aria-label="Stripe '+(i+1)+' actions" aria-haspopup="dialog" class="more icon">'+icon('more')+'</button>'
    stepper(row.children[2],'ends','Stripe '+(i+1)+' ends',i)
    const select=row.querySelector('select')
    select.value=yarn
    select.onchange=()=>{
      if(commit(setValue('yarn',select.value,i))){
        row.querySelector('.chip').style.setProperty('--shade',cones.get(select.value).hex)
        refresh()
        fabric.mark(i)
      }
    }
    row.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>action(i,b.dataset.action))
    row.querySelector('.more').onclick=()=>{
      $('action-title').textContent='Stripe '+(i+1)+' · '+select.value
      $('stripe-actions').innerHTML=actionButtons(i,true)
      $('stripe-actions').querySelectorAll('button').forEach(b=>b.onclick=()=>{
        $('actions').close()
        action(i,b.dataset.action)
      })
      $('actions').showModal()
    }
    row.onfocusin=()=>fabric.mark(i)
    row.onfocusout=()=>fabric.mark(-1)
    row.onpointerenter=e=>{if(e.pointerType==='mouse')fabric.mark(i)}
    row.onpointerleave=()=>fabric.mark(-1)
    $('sequence').append(row)
  })
}
function render(reset=false) {
  $('name').value=work().name
  $('name').setCustomValidity('')
  $('name').removeAttribute('aria-invalid')
  document.querySelector('.namebox').classList.remove('invalid')
  document.querySelector('.name-error').textContent=''
  stepper($('rep-step'),'repeat','Repeats')
  $('settings').replaceChildren()
  fields.forEach(([id,label,unit,kind])=>{
    const field=document.createElement('div')
    field.className='field'
    field.innerHTML='<label for="'+id+'">'+label+'</label><div class="measure"><input type="number" id="'+id+'" required step="'+(kind==='whole'?1:'any')+'" inputmode="'+(kind==='whole'?'numeric':'decimal')+'" min="'+(kind==='whole'?1:0)+'">'+(unit?'<span>'+unit+'</span>':'')+'</div><span class="field-error"></span>'
    bind(field.querySelector('input'),id,kind)
    $('settings').append(field)
  })
  drawRows()
  refresh(reset)
}
// Work on separate copies. Switching plans retains that plan's own undo and redo history.
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
}))
function openCard(index,rename=false){
  state.index=index
  group=null
  $('library').close()
  tab('stripes')
  save()
  render(true)
  window.scrollTo(0,0)
  if(rename){
    $('name').focus()
    $('name').select()
  }
}
function clearConfirm(){
  $('confirm').hidden=true
  $('active-actions').hidden=false
}
$('plans').onclick=()=>{
  clearConfirm()
  $('import-error').textContent=''
  $('cards').replaceChildren()
  state.cards.forEach(({plan,origin},i)=>{
    const row=document.createElement('button')
    row.className='card'
    const stats=measure(plan,cones)
    row.innerHTML='<span class="mini"></span><span><b>'+escape(plan.name)+'</b><small>'+number(stats.ends)+' ends · '+number(stats.width)+' cm</small></span>'+(i===state.index?icon('check'):'')
    row.setAttribute('aria-pressed',String(i===state.index))
    row.onclick=()=>openCard(i)
    const mini=row.querySelector('.mini')
    const c=document.createElement('canvas')
    paint(c,stats,Math.min(plan.repeat,3),120,72)
    mini.append(c)
    $('cards').append(row)
  })
  const builtin=active().origin!==null
  $('restore').innerHTML=builtin?icon('reset')+'Reset example':icon('trash')+'Delete plan'
  $('library').showModal()
}
$('new').onclick=()=>openCard(state.cards.push(record(fresh()))-1,true)
$('copy').onclick=()=>openCard(state.cards.push(record({...work(),name:work().name+' copy'}))-1,true)
$('restore').onclick=()=>{
  const original=examples[active().origin]
  $('confirm-text').textContent=original?'Restore the original '+original.name+'? You can undo this change.':'Delete “'+work().name+'” and its history?'
  $('confirm').hidden=false
  $('active-actions').hidden=true
  $('proceed').textContent=original?'Reset example':'Delete plan'
  $('cancel').focus()
}
$('cancel').onclick=clearConfirm
$('proceed').onclick=()=>{
  const original=examples[active().origin]
  if(original)commit(original)
  else state.cards.splice(state.index,1)
  openCard(original?state.index:0)
}
$('import').onclick=()=>{
  $('file').value=''
  $('file').click()
}
$('file').onchange=async()=>{
  const f=$('file').files[0]
  if(!f)return
  let p
  try { p=JSON.parse((await f.text()).replace(/^\uFEFF/,'')) }
  catch { $('import-error').textContent='Could not read JSON. Choose a reed-warp/1 file.'; return }
  const reason=check(p,cones)
  if(reason){$('import-error').textContent=reason; return}
  openCard(state.cards.push(record(p))-1)
  message('Imported '+p.name+' as a separate plan.')
}
function filename(){
  return work().name.trim().replace(/[<>:"/\\|?*]/g,'-').slice(0,120)
}
$('export').onclick=()=>{
  const blob=new Blob([JSON.stringify(work(),null,2)+'\n'],{type:'application/json'})
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=url
  a.download=filename()+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function sheet(article){
  const p=work()
  const ranges=[]
  if(p.repeat<=32) {
    for(let i=0;i<p.repeat;i++){
      ranges.push('<span><i></i><b>'+(i+1)+'</b> · '+(i*m.motif+1)+'–'+(i+1)*m.motif+'</span>')
    }
  }else ranges.push('<span>Completed _______ of '+p.repeat+' repeats</span>')
  article.innerHTML=
    '<p class="eyebrow">Reed room · Winding sheet</p>'+
    '<h1>'+escape(p.name)+'</h1><canvas class="print-warp" aria-label="Full warp"></canvas>'+
    '<dl class="sheet-stats">'+[['Width',cm(m.width)],['Sett',p.endsPerCm+' <small>ends/cm</small>'],['Warp ends',m.ends],['Per end',cm(m.length)]].map(([label,n])=>'<div><dt>'+label+'</dt><dd>'+n+'</dd></div>').join('')+'</dl>'+
    '<p class="sheet-meta">'+p.pieces+' × '+p.clothCm+' cm cloth · '+p.takeUpPct+'% take-up · '+(p.pieces-1)+' × '+p.gapCm+' cm gaps · '+p.loomCm+' cm loom waste</p>'+
    '<h3>Wind left to right · '+m.motif+' ends × '+p.repeat+(p.repeat===1?' repeat':' repeats')+'</h3>'+
    '<table><thead><tr><th>#</th><th>Yarn</th><th>Ends</th><th>In repeat</th></tr></thead><tbody>'+
    m.segments.map(s=>'<tr><td>'+(s.index+1)+'</td><td>'+lotLabel(cones.get(p.stripes[s.index].yarn))+'</td><td><b>'+(s.end-s.start)+'</b></td><td>'+(s.start+1)+'–'+s.end+'</td></tr>').join('')+'</tbody></table>'+
    '<div class="passes">'+ranges.join('')+'</div>'+
    '<h3>Yarn to pull · '+metres(m.pull)+' m</h3>'+
    '<table><thead><tr><th>Yarn</th><th>Ends</th><th>Pull (m)</th><th>Have (m)</th><th>Short (m)</th></tr></thead><tbody>'+
    m.lots.map(l=>'<tr><td>'+lotLabel(l)+'</td><td>'+l.ends+'</td><td><b>'+metres(l.pull)+'</b></td><td>'+metres(l.have)+'</td><td class="'+(l.left<0?'owes':'')+'">'+(l.left<0?metres(-l.left):'–')+'</td></tr>').join('')+'</tbody></table>'+
    '<p class="sheet-warning">'+(m.short.length?m.short.map(l=>l.yarn+' · '+metres(-l.left)+' m short').join(' &nbsp; / &nbsp; '):'All yarns in stock')+'</p>'
  paint(article.querySelector('canvas'),m,p.repeat,1600,130)
}
$('sheet').onclick=()=>{
  sheet($('paper'))
  $('winding').showModal()
  $('winding').scrollTop=0
}
$('print').onclick=()=>window.print()
window.addEventListener('beforeprint',()=>{
  if($('print-page'))$('print-page').remove()
  const page=document.createElement('article')
  page.id='print-page'
  sheet(page)
  document.body.append(page)
})
window.addEventListener('afterprint',()=>$('print-page')?.remove())
bind($('name'),'name')
render(true)
