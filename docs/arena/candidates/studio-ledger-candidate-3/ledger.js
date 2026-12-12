const original=[{"id":"INV-104","client":"Mina Studio","currency":"USD","amountCents":180000,"paidCents":60000,"due":"2026-11-28"},{"id":"INV-105","client":"North & South","currency":"EUR","amountCents":240050,"paidCents":0,"due":"2026-12-18"},{"id":"INV-106","client":"Mina Studio","currency":"USD","amountCents":95000,"paidCents":0,"due":"2026-12-08"},{"id":"INV-107","client":"河岸設計","currency":"TWD","amountCents":8600000,"paidCents":4300000,"due":"2026-12-04"},{"id":"INV-108","client":"Small, Good Things","currency":"EUR","amountCents":67500,"paidCents":67500,"due":"2026-11-22"},{"id":"INV-109","client":"Tomorrow Press","currency":"USD","amountCents":320000,"paidCents":150000,"due":"2027-01-05"},{"id":"INV-110","client":"Room 12","currency":"TWD","amountCents":2450000,"paidCents":0,"due":"2026-12-20"},{"id":"INV-111","client":"A \"New\" Form","currency":"EUR","amountCents":125075,"paidCents":25025,"due":"2026-12-01"}];
const $ = selector => document.querySelector(selector)
const key = 'studio-ledger-v1'
const search = $('#search'), filter = $('#filter'), rows = $('#rows')
const payment = $('#payment'), client = $('#client'), amount = $('#amount'), nameInput = $('#name')
const balance = x => x.amountCents - x.paidCents
const statusOf = x => !balance(x) ? 'Paid' : x.paidCents ? 'Partial' : 'Unpaid'
const late = x => balance(x) > 0 && new Date(x.due+'T00:00:00') < new Date().setHours(0,0,0,0)
const number = new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const money = (c,u) => ({USD:'$', EUR:'€', TWD:'NT$'}[u] || u+' ') + number.format(c/100)
const day = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'})

let state = {invoices:original, history:[]}, current, timer, highlighted
function note(message=''){
 clearTimeout(timer)
 $('#status').textContent=message
 if(message) timer=setTimeout(()=>note(),5400)
}
function updateView(){
 try { sessionStorage.setItem(key+'-view',JSON.stringify([search.value,filter.value])) } catch {}
 note()
 highlighted=null
 render()
}
function matches(x){
 const q=search.value.trim().toLowerCase()
 const f=filter.value
 return (x.id+' '+x.client+' '+x.currency).toLowerCase().includes(q) &&
  (f==='all'||(f==='open' && balance(x)>0)||(f==='late' && late(x))||f===statusOf(x).toLowerCase())
}
function invoice(x){
 const li=$('#invoice').content.firstElementChild.cloneNode(true)
 const find=s=>li.querySelector(s)
 li.dataset.invoice=x.id
 li.dataset.state=statusOf(x)
 if(x.id===highlighted) li.classList.add('changed')
 find('.edit b').textContent=x.client
 find('.number').textContent=x.id
 find('.edit').setAttribute('aria-label','Edit client '+x.id+' · '+x.client)
 find('.edit').title='Edit client'
 find('.edit').onclick=()=>openForm(x,client)
 find('time').dateTime=x.due
 find('time').textContent=day.format(new Date(x.due+'T00:00:00'))
 if(late(x)) find('small').textContent='Overdue'
 find('.state span').textContent=statusOf(x)
 find('i').style.setProperty('--pct',x.paidCents/x.amountCents*100+'%')
 for(const [selector,cents] of [['.gross',x.amountCents],['.received',x.paidCents],['.remaining',balance(x)]]){
  find(selector+' b').textContent=money(cents,x.currency)
 }
 const pay=find('.pay')
 pay.setAttribute('aria-label','Record payment '+x.id+' · '+x.client)
 if(balance(x)) pay.onclick=()=>openForm(x,payment)
 else {
  pay.disabled=true
  pay.removeAttribute('aria-label')
  pay.innerHTML='<svg><use href="#check"/></svg>Paid in full'
 }
 return li
}
function render(){
 const {invoices,history,redo=[]}=state
 const visible=invoices.filter(matches)
 rows.replaceChildren(...visible.map(invoice))
 $('#count').textContent=visible.length===invoices.length ? invoices.length : visible.length+' of '+invoices.length
 $('#empty').hidden=!!visible.length
 const overdue=invoices.filter(late).length
 $('#open').textContent=invoices.filter(balance).length+' open'
 $('#late').textContent=overdue+' overdue'
 $('#late').disabled=!overdue
 $('#late').title='Show all overdue invoices'
 $('#totals').replaceChildren(...['USD','EUR','TWD'].map(unit=>{
  const total=invoices.filter(x=>x.currency===unit).reduce((n,x)=>n+balance(x),0)
  const block=document.createElement('div')
  block.innerHTML='<span>'+unit+'</span><strong>'+money(total,unit)+'</strong>'
  return block
 }))
 $('#undo').disabled=!history.length
 $('#redo').disabled=!redo.length
}
function openForm(x,dialog){
 current=x
 note()
 dialog.querySelector('.identity').textContent=x.id+' · '+x.client
 dialog.querySelector('[role=alert]').textContent=''
 if(dialog===payment){
  amount.value=''
  $('#unit').textContent=x.currency
  $('.balance strong').textContent=money(balance(x),x.currency)
  preview()
 }else nameInput.value=x.client
 dialog.showModal()
 if(dialog===client)nameInput.select()
}
function cents(){
 const s=amount.value.trim()
 if(!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(s))return NaN
 const [whole,fraction='']=s.split('.')
 return Number(whole)*100+Number(fraction.padEnd(2,'0'))
}
function preview(){
 $('#pay-error').textContent=''
 const left=balance(current),c=cents()
 $('#after').textContent=amount.value && !(c>0 && c<=left) ? '—' : money(left-(c||0),current.currency)
}
amount.oninput=preview
$('#full').onclick=()=>{
 amount.value=(balance(current)/100).toFixed(2)
 preview()
 amount.focus()
 amount.select()
}
function refocus(id,action){
 const row=Array.from(rows.children).find(el=>el.dataset.invoice===id)
 const target=row?.querySelector(action+':enabled')||row?.querySelector('.edit')||$('#undo:enabled')||search
 target.focus({preventScroll:true})
 const box=target.getBoundingClientRect()
 if(box.top<$('header').offsetHeight||box.bottom>innerHeight)target.scrollIntoView({block:'nearest'})
}
function commit(next,description,dialog,action){
 try{
  localStorage.setItem(key,JSON.stringify(next))
 }catch{
  const msg='Could not save. Free browser space and retry.'
  if(dialog)dialog.querySelector('[role=alert]').textContent=msg
  else note(msg)
  return
 }
 const changed=next.invoices.find((x,i)=>x.paidCents!==state.invoices[i].paidCents||x.client!==state.invoices[i].client)
 highlighted=changed?.id
 state=next
 dialog?.close()
 render()
 note([highlighted,description].join(' · '))
 if(dialog)refocus(highlighted,action)
 else if(!document.activeElement.matches('button:enabled'))$('#undo:enabled, #redo:enabled')?.focus()
}
function change(fields,description,dialog,action){
 const invoices=state.invoices.map(x=>x.id===current.id?{...x,...fields}:x)
 commit({...state,invoices,history:[...state.history,state.invoices],redo:[]},description,dialog,action)
}
$('#payment-form').onsubmit=e=>{
 e.preventDefault()
 const c=cents()
 if(!(c>0 && c<=balance(current))){
  $('#pay-error').textContent=c>balance(current)?'Payment exceeds the remaining balance.':'Enter a positive amount with up to two decimal places.'
  amount.focus()
  return
 }
 change({paidCents:current.paidCents+c},money(c,current.currency)+' saved',payment,'.pay')
}
$('#client-form').onsubmit=e=>{
 e.preventDefault()
 const value=nameInput.value.trim()
 if(!value){
  $('#name-error').textContent='Enter a client name.'
  nameInput.focus()
 }else if(value===current.client) client.close()
 else change({client:value},'Client saved',client,'.edit')
}
nameInput.oninput=()=>$('#name-error').textContent=''
$('#cancel-payment').onclick=()=>payment.close()
$('#cancel-client').onclick=()=>client.close()
function step(from,to,label){
 const stack=state[from]
 if(!stack?.length)return
 commit({...state,invoices:stack.at(-1),[from]:stack.slice(0,-1),[to]:[...(state[to]||[]),state.invoices]},label)
}
$('#undo').onclick=()=>step('history','redo','Change undone')
$('#redo').onclick=()=>step('redo','history','Change restored')
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.target.matches('input,select')||document.querySelector('dialog[open]'))return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault()
  $(e.shiftKey?'#redo':'#undo').click()
 }
})
search.oninput=filter.onchange=updateView
$('#reset').onclick=()=>{search.value='';filter.value='all';updateView();search.focus()}
for(const view of ['late','open']){
 $('#'+view).onclick=()=>{search.value='';filter.value=view;updateView();filter.focus()}
}
function readState(){
 const raw=localStorage.getItem(key)
 if(raw)state=JSON.parse(raw)
 else localStorage.setItem(key,JSON.stringify(state))
}
try {readState()}catch{note('Browser storage unavailable')}
try {
 const view=JSON.parse(sessionStorage.getItem(key+'-view'))
 if(view)[search.value,filter.value]=view
}catch{}
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue)return
 state=JSON.parse(e.newValue)
 render()
 const active=document.querySelector('dialog[open]')
 if(active){
  const x=state.invoices.find(x=>x.id===current.id)
  if(x.client!==current.client||x.paidCents!==current.paidCents){
   current=x
   active.querySelector('.identity').textContent=x.id+' · '+x.client
   if(active===payment){$('.balance strong').textContent=money(balance(x),x.currency);preview()}
   active.querySelector('[role=alert]').textContent='Invoice changed in another tab. Review before saving.'
  }
 }
})
render()
function csv(x){return '"'+String(x).replaceAll('"','""')+'"'}
$('#export').onclick=()=>{const lines=[['id','client','currency','amountCents','paidCents','remainingCents','due'],...state.invoices.map(x=>[x.id,x.client,x.currency,x.amountCents,x.paidCents,x.amountCents-x.paidCents,x.due])];const url=URL.createObjectURL(new Blob([lines.map(row=>row.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='studio-ledger.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
