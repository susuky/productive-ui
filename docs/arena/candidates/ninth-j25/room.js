import {cones, originals, verify, fields, check, calculate, fmt, metres} from './model.js'
import {paint, stripeAt} from './warp.js'

const $=selector=>document.querySelector(selector)
const $$=selector=>[...document.querySelectorAll(selector)]
const escapeText=t=>String(t).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
const paths={
  down:'M6 9l6 6 6-6', undo:'M8 4 3 9l5 5M4 9h10a6 6 0 0 1 0 12h-4',
  redo:'M16 4l5 5-5 5m4-5H10a6 6 0 0 0 0 12h4',
  upload:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',
  download:'M12 3v13m-5-5 5 5 5-5M4 15v5h16v-5',
  print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM17 10.5h1',
  share:'M12 14V2M7 7l5-5 5 5M8 10H4v11h16V10h-4',
  plus:'M5 12h14m-7-7v14',minus:'M5 12h14',close:'M5 5l14 14M5 19 19 5',
  stripes:'M4 4v16M8 4v16M10 4v16M15 4v16M19 4v16M20 4v16',
  sliders:'M3 7h3m4 0h11M3 17h11m4 0h3M6 5h4v4H6zM14 15h4v4h-4z',
  tick:'M4 12l5 5L20 6', up:'M5 11l7-7 7 7M12 4v16',
  lower:'M5 13l7 7 7-7M12 20V4', duplicate:'M8 8h12v13H8zM4 16V3h12',
  trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  warn:'M12 3 2 21h20zM12 9v5m0 3v.5',more:'M5 12h.1m6.9 0h.1m6.9 0h.1',
  pen:'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4',
  next:'M9 6l6 6-6 6'
}
const icon=name=>'<svg class="icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='more'?3.8:1.8)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>'
for(const node of $$('[data-icon]')) node.outerHTML=icon(node.dataset.icon)
const yarn=(s,small=false)=>'<span class="thread'+(small?' small':'')+'" aria-hidden="true" style="--yarn:'+s.hex+'"></span><span class="identity"><b>'+s.code+'</b> <span>'+s.shade+'</span></span>'
const key='reed-room/1'+location.pathname.replace(/index\.html$/,'')
const record=p=>({p,back:[],next:[],tab:'stripes',selected:-1,single:false,all:false})
let workspace
try{workspace=JSON.parse(localStorage.getItem(key))}catch{}
workspace??={index:0,cards:originals.map(record)}
let card=workspace.cards[workspace.index], plan=card.p, numbers=calculate(plan)
const popup=$('#popup'),warp=$('#warp'),phone=matchMedia('(max-width: 850px)')
let modalIndex, pendingAdd
function save(){
  try{
    localStorage.setItem(key,JSON.stringify(workspace))
    $('#saved').innerHTML=icon('tick')+' Saved'
    $('#saved').title='Saved on this device'
    $('#warn').hidden=true
  }catch{
    $('#saved').textContent=''
    $('#warn').innerHTML='Changes aren’t saved on this device. <button data-action="retry">Retry save</button> <button data-action="export">Export JSON</button>'
    $('#warn').hidden=false
  }
}
const message=text=>$('#live').textContent=text
const steps=(key,n,index,desc)=>'<span class="steps"><button data-action="minus" data-field="'+key+'" data-i="'+index+'" aria-label="Decrease '+desc+'" '+(n<=1?'disabled':'')+'>'+icon('minus')+'</button><input type="text" inputmode="numeric" autocomplete="off" aria-label="'+desc+'" data-k="'+key+'" data-i="'+index+'" value="'+n+'"><button data-action="plus" data-field="'+key+'" data-i="'+index+'" aria-label="Increase '+desc+'">'+icon('plus')+'</button></span>'
function makeRows(){
  $('#rows').innerHTML=plan.stripes.map((s,i)=>{
    const c=cones.get(s.yarn)
    return '<li data-row="'+i+'"><span class="ordinal">'+(i+1)+'</span><button class="lot" data-action="lot" data-i="'+i+'" aria-label="Stripe '+(i+1)+', '+c.code+' '+c.shade+', change yarn" aria-haspopup="dialog">'+yarn(c)+icon('down')+'</button>'+steps('ends',s.ends,i,'Stripe '+(i+1)+' ends')+'<button class="more" data-action="options" data-i="'+i+'" aria-haspopup="dialog" title="Move, duplicate or remove stripe '+(i+1)+'" aria-label="Stripe '+(i+1)+' options">'+icon('more')+'</button></li>'
  }).join('')
}
function makeSetup(){
  $('#setup').innerHTML=['name','endsPerCm','pieces','clothCm','takeUpPct','gapCm','loomCm'].map(k=>{
    const [label,unit,type]=fields[k]
    return '<label class="field '+k+'"><span>'+label+'</span><span class="box"><input data-k="'+k+'" autocomplete="off" inputmode="'+(type==='name'?'text':type==='whole'?'numeric':'decimal')+'" value="'+escapeText(plan[k])+'" aria-label="'+label+(unit?', '+unit:'')+'"><span>'+unit+'</span></span></label>'
  }).join('')+'<div id="length"></div>'
}
function manageHistory(){
  for(const [id,list] of [['undo',card.back],['redo',card.next]]){
    const b=$('#'+id)
    b.disabled=!list.length
    const action=id==='undo'?'Undo':'Redo'
    b.title=action+(list.length?' '+list.at(-1).label:'')
    b.setAttribute('aria-label',b.title)
  }
}
function showTab(){
  if(!phone.matches && card.tab==='stock') card.tab='stripes'
  for(const tab of ['stock','stripes','setup']){
    $('[data-action="'+tab+'"]').setAttribute('aria-pressed',String(tab===card.tab))
    $('#'+tab).hidden=tab!==card.tab && (tab!=='stock'||phone.matches)
  }
}
function draw(){
  paint(warp,plan,numbers,card.single,card.selected)
  warp.setAttribute('aria-label',(card.single?'One repeat':'Full warp, '+plan.repeat+' repeats')+' from left. '+plan.stripes.map((s,i)=>'Stripe '+(i+1)+', '+s.yarn+', '+s.ends+' ends').join('. '))
}
function mark(i){
  card.selected=i
  for(const row of $$('[data-row]')) row.classList.toggle('selected',+row.dataset.row===i)
  draw()
}
function metrics(){
  const {width,total,length,unit,short}=numbers
  $('#metrics').innerHTML=[['Width',fmt(width),'cm'],['Ends',fmt(total),''],['Per end',fmt(length),'cm'],['Total yarn',metres(total*length),'m']].map(([label,n,u])=>'<div><span>'+label+'</span><strong>'+n+(u?' <small>'+u+'</small>':'')+'</strong></div>').join('')
  $('#perRepeat').textContent=fmt(unit)+' ends per repeat'
  $('#length').innerHTML='<b>'+fmt(length)+' cm per end</b><span>'+fmt(plan.clothCm*plan.pieces)+' cm cloth + '+fmt(plan.clothCm*plan.pieces*plan.takeUpPct/100)+' cm take-up + '+fmt(plan.gapCm*(plan.pieces-1))+' cm gaps + '+fmt(plan.loomCm)+' cm loom</span><span>Rounded up to whole centimetres.</span>'
  $('#count').textContent=short||''
  $('#short').className=short?'debt':'ok'
  $('#short').innerHTML=icon(short?'warn':'tick')+(short?short+' short':'In stock')
}
function stockRows(stock,print=false){
  const headers=['Yarn','Ends','Pull','On hand','Balance']
  const rows=stock.map(s=>{
    const short=s.balance<0
    const status=short?'short':s.balance?'left':'exact'
    return '<tr><th scope="row">'+(print?s.code+' '+s.shade:'<span class="swatchLabel">'+yarn(s,true)+'</span>')+'</th><td>'+fmt(s.ends)+'</td><td>'+metres(s.need)+' m</td><td>'+metres(s.cm)+' m</td><td class="'+(short?'debt':'balance')+'">'+metres(s.balance)+' m <span>'+status+'</span></td></tr>'
  }).join('')
  return '<table aria-label="Metres by yarn code"><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table>'
}
function showStock(){
  $('#filter').setAttribute('aria-pressed',String(card.all))
  $('#filter').textContent=card.all?'Used only':'All cones'
  $('#inventory').innerHTML=stockRows(numbers.stock.filter(s=>s.ends||card.all))
}
function refresh(){
  numbers=calculate(plan)
  $('#planName').textContent=plan.name
  const title=plan.name+' · Reed Room'
  if(document.title!==title) document.title=title
  $('#plans').setAttribute('aria-label',plan.name+', open plans')
  manageHistory()
  metrics()
  showStock()
  draw()
  for(const btn of $$('[data-action="minus"]')) btn.disabled=btn.dataset.field==='ends'?plan.stripes[+btn.dataset.i].ends===1:plan.repeat===1
  $('[data-action="full"]').setAttribute('aria-pressed',String(!card.single))
  $('[data-action="one"]').setAttribute('aria-pressed',String(card.single))
}
function render(){
  plan=card.p
  $('#repeat').innerHTML=steps('repeat',plan.repeat,-1,'Repeat')
  makeRows()
  makeSetup()
  showTab()
  refresh()
  mark(card.selected)
  if(card.draft){
    const {key,i,raw}=card.draft
    const node=fieldNode(key,i)
    if(node){node.value=raw;preview(node)}
  }
}
const fieldNode=(k,i)=>$('[data-k="'+k+'"]'+(k==='ends'?'[data-i="'+i+'"]':''))
const rowButton=(idx,action='lot')=>$('[data-action="'+action+'"][data-i="'+idx+'"]')
function focusOn(node){
  if(!node || node.disabled) return
  node.focus({preventScroll:true})
  node.scrollIntoView({block:'nearest',inline:'nearest'})
}
function commit(next,label,i=-1,field=''){
  plan=card.p
  if(JSON.stringify(plan)===JSON.stringify(next)){refresh();save();return}
  card.back.push({p:plan,i,label,field})
  card.next=[]
  card.p=plan=next
  if(i>=0) card.selected=Math.min(i,plan.stripes.length-1)
  if(field){
    const node=fieldNode(field,i)
    if(node) node.value=field==='ends'?plan.stripes[i].ends:plan[field]
    refresh()
  }else render()
  save()
  message(plan.name+'. '+label+'. '+numbers.total+' ends, '+numbers.short+' short.')
}
function travel(id){
  const undo=id==='undo'
  const source=undo?card.back:card.next,dest=undo?card.next:card.back
  const entry=source.pop()
  if(!entry)return
  dest.push({...entry,p:card.p})
  card.p=entry.p
  card.selected=Math.min(entry.i,entry.p.stripes.length-1)
  if(entry.i>=0) card.tab='stripes'
  else if(entry.field && entry.field!=='repeat') card.tab='setup'
  render()
  save()
  const node=entry.i>=0?rowButton(card.selected):entry.field?fieldNode(entry.field):null
  node?.scrollIntoView({block:'nearest'})
  if($('#'+id).disabled) $('#'+(undo?'redo':'undo')).focus({preventScroll:true})
  message((undo?'Undid ':'Redid ')+entry.label+'. '+numbers.total+' ends.')
}
function parseField(k,raw){
  if(k==='name') return raw
  return /^(?:\d+\.?\d*|\.\d+)$/.test(raw.trim())?Number(raw):NaN
}
function setField(p,k,i,n){
  if(k==='ends') p.stripes[i].ends=n
  else p[k]=n
}
function removeWarning(){
  $('#bad')?.remove()
  $('[aria-invalid="true"]')?.removeAttribute('aria-invalid')
}
function preview(node){
  const key=node.dataset.k,i=Number(node.dataset.i??-1),raw=node.value
  const val=parseField(key,raw),error=check(key,val)
  card.draft={key,i,raw}
  removeWarning()
  if(error){
    node.setAttribute('aria-invalid','true')
    const container=node.closest('li,.field,.previewTools')
    container.insertAdjacentHTML('beforeend','<div id="bad" role="alert">'+error+' <button data-action="discard">Reset</button></div>')
    plan=card.p
  }else{
    plan=structuredClone(card.p)
    setField(plan,key,i,val)
  }
  refresh()
  save()
}
function resolveDraft(reset=false){
  if(!card.draft) return true
  const {key,i,raw}=card.draft,node=fieldNode(key,i)
  const val=parseField(key,raw)
  if(!reset && check(key,val)){focusOn(node);return false}
  delete card.draft
  removeWarning()
  if(reset){
    plan=card.p
    node.value=key==='ends'?plan.stripes[i].ends:plan[key]
    refresh();save()
  }else{
    const copy=structuredClone(card.p)
    setField(copy,key,i,val)
    commit(copy,(i>=0?'stripe '+(i+1)+' ':'')+fields[key][0].toLowerCase()+' edit',i,key)
  }
  return true
}
document.addEventListener('focusin',e=>{
  const node=e.target
  if(node.matches('input[data-k]')&&card.draft && fieldNode(card.draft.key,card.draft.i)!==node){
    if(!resolveDraft())return
  }
  const row=node.closest('[data-row]')
  if(row && +row.dataset.row!==card.selected) mark(+row.dataset.row)
})
document.addEventListener('input',e=>{
  if(e.target.matches('[data-k]')&&!e.isComposing) preview(e.target)
})
document.addEventListener('focusout',e=>{
  if(e.target.matches('[data-k]') && card.draft && !e.target.hasAttribute('aria-invalid')) resolveDraft()
})
document.addEventListener('keydown',e=>{
  if(e.isComposing||popup.open) return
  const node=e.target
  if(node.matches('input')){
    if(node.matches('[data-k]')){
      if(e.key==='Escape') {e.preventDefault();resolveDraft(true);node.select()}
      if(e.key==='Enter') {e.preventDefault();if(resolveDraft())node.blur()}
    }
    return
  }
  if(e.ctrlKey||e.metaKey){
    const k=e.key.toLowerCase()
    if(k==='z'||k==='y'){
      e.preventDefault()
      if(resolveDraft())travel((k==='y'||e.shiftKey)?'redo':'undo')
    }
  }
  const row=node.closest('[data-row]')
  if(row && e.altKey && ['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault()
    if(resolveDraft()) changeOrder(+row.dataset.row,e.key==='ArrowUp'?'up':'lower')
  }
})
function openDialog(title,body,mode=''){
  popup.className=mode
  popup.innerHTML='<div class="dialogHead"><h2 id="dialogTitle">'+title+'</h2><button aria-label="Close" data-action="close">'+icon('close')+'</button></div>'+body
  if(!popup.open)popup.showModal()
  popup.scrollTop=0
}
function closeDialog(){
  if(popup.open)popup.close()
}
function item(action,label,symbol=action,disabled=false){
  return '<button class="command '+action+'" data-action="'+action+'" '+(disabled?'disabled':'')+'>'+icon(symbol)+label+'</button>'
}
function plans(){
  const list=workspace.cards.map(({p},i)=>{
    const n=calculate(p)
    return '<button class="planItem" data-action="open" data-i="'+i+'" aria-pressed="'+(workspace.index===i)+'"><span><b>'+escapeText(p.name)+'</b><small>'+fmt(n.total)+' ends · '+fmt(n.width)+' cm · '+fmt(n.length)+' cm/end</small></span>'+(workspace.index===i?icon('tick'):icon('next'))+'</button>'
  }).join('')
  openDialog('Plans','<div class="actions">'+item('new','New plan','plus')+item('import','Import JSON','upload')+'</div><div class="plansList">'+list+'</div><div class="actions">'+item('copy','Duplicate plan','duplicate')+item('rename','Rename','pen')+'</div><p class="hint">Plans and undo history are saved on this device.</p>')
}
function switchTo(i){
  closeDialog()
  workspace.index=i
  card=workspace.cards[i]
  render()
  save()
  window.scrollTo(0,0)
  $('#plans').focus({preventScroll:true})
  message(plan.name+' opened')
}
function addCard(p,configure=false){
  const entry=record(p)
  if(configure)entry.tab='setup'
  workspace.cards.push(entry)
  switchTo(workspace.cards.length-1)
  if(configure){const name=fieldNode('name');focusOn(name);name.select()}
}
function openYarns(i,add=false){
  modalIndex=i
  let selected=add?plan.stripes[i-1]?.yarn||'C01':plan.stripes[i].yarn
  pendingAdd=add?selected:null
  const list=Array.from(cones.values(),s=>'<button data-action="choose" data-code="'+s.code+'" aria-pressed="'+(selected===s.code)+'">'+yarn(s)+'<span class="amount">'+metres(s.cm)+' m</span>'+icon('tick')+'</button>').join('')
  const footer=add?'<form id="newStripe"><label>Ends <input id="addEnds" inputmode="numeric" autocomplete="off" value="4"></label><button type="submit" class="primary">Add stripe</button><div id="addError" role="alert"></div></form>':''
  openDialog((add?'Add stripe ':'Yarn for stripe ')+(i+1),'<div class="choices">'+list+'</div>'+footer,'palette')
  const active=$('.choices [aria-pressed="true"]')
  if(active) focusOn(active)
}
function showOptions(i){
  modalIndex=i
  const s=plan.stripes[i]
  openDialog('Stripe '+(i+1)+' · '+s.yarn+' · '+s.ends+' ends',
    '<div class="commands">'+item('up','Move up','up',!i)+item('lower','Move down','lower',i===plan.stripes.length-1)+item('insert','Insert after','plus')+item('duplicate','Duplicate stripe')+item('trash','Remove stripe','trash',plan.stripes.length===1)+'</div>')
}
function changeOrder(i,action){
  const next=structuredClone(plan), a=next.stripes
  let j=i,label
  if(action==='up'||action==='lower'){
    j+=action==='up'?-1:1
    if(j<0||j>=a.length)return
    ;[a[i],a[j]]=[a[j],a[i]]
    label='move stripe '+(i+1)+' to '+(j+1)
  }else if(action==='duplicate'){
    j=i+1
    a.splice(j,0,{...a[i]})
    label='duplicate stripe '+(i+1)
  }else if(action==='trash'&&a.length>1){
    a.splice(i,1)
    j=Math.min(i,a.length-1)
    label='remove stripe '+(i+1)
  }else return
  closeDialog()
  commit(next,label,j)
  focusOn(rowButton(j,'options'))
}
popup.addEventListener('submit',e=>{
  if(e.target.id!=='newStripe')return
  e.preventDefault()
  const ends=parseField('ends',$('#addEnds').value),error=check('ends',ends)
  if(error){$('#addError').textContent=error;$('#addEnds').focus();return}
  const next=structuredClone(plan)
  next.stripes.splice(modalIndex,0,{yarn:pendingAdd,ends})
  closeDialog()
  commit(next,'add stripe '+(modalIndex+1),modalIndex)
  focusOn(rowButton(modalIndex))
})
popup.addEventListener('click',e=>{
  if(e.target===popup){
    const r=popup.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeDialog()
  }
})
function exportFile(){
  const blob=new Blob([JSON.stringify(plan,null,2)+'\n'],{type:'application/json'})
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=url
  a.download=plan.name.replace(/[\\/:*?"<>|]/g,'-')+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
  closeDialog()
}
$('#file').addEventListener('change',async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  try {
    const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
    addCard(verify(data))
    message('Imported '+plan.name+' as a separate plan.')
  }catch(err){
    const issue=err instanceof SyntaxError?'The file is not valid JSON.':err.message
    openDialog('Couldn’t import plan','<p class="problem" role="alert">'+escapeText(issue)+'</p><div class="commands">'+item('import','Choose another JSON file','upload')+'</div>')
  }
})
function sheet(){
  const {total,length,width,unit,stock}=numbers
  let first=1
  const steps=plan.stripes.map((s,i)=>{
    const last=first+s.ends-1,span=first===last?first:first+'–'+last
    first=last+1
    const c=cones.get(s.yarn)
    return '<tr><td>'+(i+1)+'</td><th scope="row"><span class="sample" style="--yarn:'+c.hex+'"></span>'+c.code+' '+c.shade+'</th><td><b>'+fmt(s.ends)+'</b></td><td>'+span+'</td></tr>'
  }).join('')
  const checks=plan.repeat<=32?Array.from({length:plan.repeat},(_,i)=>'<span>□ '+(i+1)+'</span>').join(''):'Completed _____ / '+plan.repeat
  return '<article class="sheet"><h2>'+escapeText(plan.name)+'</h2><div class="specs"><b>'+fmt(total)+' ends</b><b>'+fmt(width)+' cm wide</b><b>'+plan.endsPerCm+' ends/cm</b><b>'+fmt(length)+' cm per end</b></div><p>'+plan.pieces+' × '+plan.clothCm+' cm cloth · '+plan.takeUpPct+'% take-up · '+plan.gapCm+' cm between pieces · '+plan.loomCm+' cm loom</p><h3>Winding order · '+plan.repeat+' × '+fmt(unit)+' ends</h3><p>Start on the left. Wind all '+plan.stripes.length+' stripes in order for each repeat.</p><table><thead><tr><th>No.</th><th>Yarn</th><th>Ends</th><th>In repeat</th></tr></thead><tbody>'+steps+'</tbody></table><div class="checks">Repeats '+checks+'</div><h3>Yarn to pull · '+metres(total*length)+' m</h3>'+stockRows(stock.filter(s=>s.ends),true)+'</article>'
}
window.addEventListener('beforeprint',()=>{
  $('#printout').innerHTML='<div class="folio">Reed Room · Winding sheet</div>'+sheet()
})
window.addEventListener('afterprint',()=>$('#printout').replaceChildren())
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]')
  if(!b || b.disabled)return
  const action=b.dataset.action,i=Number(b.dataset.i)
  if(action==='discard'){resolveDraft(true);return}
  if(action==='retry'){save();return}
  if(!resolveDraft())return
  switch(action){
    case 'undo': case 'redo':travel(action);break
    case 'plans':plans();break
    case 'new':addCard({...originals[0],name:'Untitled',repeat:1,pieces:1,stripes:[{yarn:'C01',ends:8}]},true);break
    case 'copy':addCard({...structuredClone(plan),name:plan.name+' copy'},true);break
    case 'rename':closeDialog();card.tab='setup';showTab();focusOn(fieldNode('name'));fieldNode('name').select();save();break
    case 'open':switchTo(i);break
    case 'import':$('#file').click();break
    case 'export':exportFile();break
    case 'share':openDialog('Share plan','<div class="commands">'+item('export','Export editable JSON','download')+item('sheet','Winding sheet','print')+item('import','Import JSON','upload')+'</div>');break
    case 'sheet':openDialog('Winding sheet','<div class="printBar"><button data-action="print" class="primary">'+icon('print')+'Print / Save PDF</button></div>'+sheet(),'sheetDialog');break
    case 'print':window.print();break
    case 'close':closeDialog();break
    case 'stripes':case 'stock':case 'setup':
      card.tab=action;showTab();save();break
    case 'filter': card.all=!card.all;showStock();save();break
    case 'full':case 'one':
      card.single=action==='one';refresh();save();break
    case 'plus':case 'minus':{
      const key=b.dataset.field, next=structuredClone(plan)
      const n=(key==='repeat'?next.repeat:next.stripes[i].ends)+(action==='minus'?-1:1)
      if(check(key,n))return
      setField(next,key,i,n)
      commit(next,(i>=0?'stripe '+(i+1)+' ':'')+fields[key][0].toLowerCase()+' to '+n,i,key)
      if(b.disabled)focusOn(fieldNode(key,i))
      break
    }
    case 'lot':openYarns(i);break
    case 'options':showOptions(i);break
    case 'up':case 'lower':case 'duplicate':case 'trash':changeOrder(modalIndex,action);break
    case 'add':openYarns(plan.stripes.length,true);break
    case 'insert':openYarns(modalIndex+1,true);break
    case 'choose':
      if(pendingAdd){
        pendingAdd=b.dataset.code
        for(const opt of $$('.choices button'))opt.setAttribute('aria-pressed',String(opt===b))
      }else{
        const next=structuredClone(plan)
        next.stripes[modalIndex].yarn=b.dataset.code
        closeDialog()
        commit(next,'stripe '+(modalIndex+1)+' yarn to '+b.dataset.code,modalIndex)
        focusOn(rowButton(modalIndex))
      }
      break
  }
})
warp.addEventListener('click',e=>{
  if(!resolveDraft())return
  const bounds=warp.getBoundingClientRect()
  const i=stripeAt(plan,numbers.unit,card.single,(e.clientX-bounds.left)/bounds.width)
  card.tab='stripes'
  showTab()
  mark(i)
  focusOn(rowButton(i))
  save()
})
phone.addEventListener('change',()=>{showTab();draw()})
new ResizeObserver(draw).observe(warp)
render()
save()
