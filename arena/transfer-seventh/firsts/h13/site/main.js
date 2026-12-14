import {parseDollars, remaining, allocationIssue, revise, travel, openLedger} from './ledger.js'

const $ = id => document.getElementById(id)
const sides = ['receipt','invoice']
const phone = matchMedia('(max-width: 819px)')
const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
const cash = cents => usd.format(cents/100)
const text = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
const original = await fetch('./ledger.json').then(response=>response.json())
const key = location.pathname.replace(/index\.html$/,'') + original.ledgerId
let book = original
let active = 'receipt'
let picked = {receipt:null,invoice:null}
let editing = null
let pendingFile = null
const rows = () => book.allocations
const records = side => book[side+'s']
const find = (side,id) => records(side).find(item=>item.id===id)
const selected = side => find(side,picked[side])
const label = side => side==='receipt' ? 'Receipt' : 'Invoice'
const balance = side => side==='receipt' ? 'Available' : 'Owed'
const left = record => remaining(record,rows())
const party = record => record.client ?? record.payer
const detail = record => record.project ?? record.reference
const total = () => rows().reduce((sum,item)=>sum+item.amountCents,0)
const date = iso => new Date(iso+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})
const amount = $('amount')

function notify(message='',error=false){
  $('notice').textContent=message
  $('notice').classList.toggle('error',error)
  amount.setAttribute('aria-invalid',String(error && !!selected('receipt') && !!selected('invoice')))
}

function save(next) {
  try {
    localStorage.setItem(key,JSON.stringify(next))
  } catch {
    $('persistence').textContent='Local save failed'
    return false
  }
  book=next
  $('persistence').textContent=book.ledgerId+' · Saved locally'
  return true
}

function hydrate(data){
  book=data
  for (const side of sides) picked[side]=find(side,book.selection?.[side])?.id || null
  amount.value = typeof data.selection?.amount==='string' ? data.selection.amount : ''
}

function workspace(data=book){
  return {...data, selection:{...picked,amount:amount.value}}
}

function makeLedger(side) {
  const name=label(side)+'s'
  const title=name.toLowerCase()
  const tab=document.createElement('button')
  tab.id=side+'Tab'
  tab.setAttribute('aria-controls',side+'Pane')
  tab.innerHTML=`${icon(side)}${name} <span id="${side}Count"></span>`
  tab.onclick=()=>show(side)
  $('views').append(tab)
  const section=document.createElement('section')
  section.id=side+'Pane'
  section.setAttribute('aria-labelledby',side+'Title')
  section.innerHTML=`
  <div class="section-title">
    <h2 id="${side}Title">${icon(side)}${name}</h2>
    <div><strong id="${side}Total"></strong> ${balance(side).toLowerCase()}</div>
  </div>
  <div class="filters">
    <div class="search">${icon('search')}<input type="search" id="${side}Search" aria-label="Search ${title}" placeholder="Search ${title}" autocomplete="off" spellcheck="false"></div>
    <div class="filter"><select id="${side}Filter" aria-label="Filter ${title} by status">
      <option value="all">All statuses</option><option value="open">Unallocated</option><option value="partial">Partial</option><option value="full">Full</option>
    </select>${icon('down')}</div>
  </div>
  <div class="records" id="${side}Rows">
    ${records(side).map(item=>{
      const when=side==='receipt'?item.received:item.due
      return `<button class="row" type="button" data-id="${item.id}" title="${text((item.note || item.reference).replaceAll('"','”'))}">
      <span class="pick">${icon('check')}</span>
      <span class="id"><strong>${item.id}</strong><small>${side==='invoice'?'Due ':''}${date(when)}</small></span>
      <span class="who"><strong>${text(party(item))}</strong><small>${text(detail(item))}</small></span>
      <span class="value"><strong></strong><small></small></span>
      </button>`
    }).join('')}
    <div id="${side}None" class="empty" hidden>No matching ${title}<button>Clear filters</button></div>
  </div>`
  $('ledgers').append(section)
  $(side+'Search').oninput=()=>filter(side)
  $(side+'Filter').onchange=()=>filter(side)
  $(side+'None').querySelector('button').onclick=()=>{
    reset(side)
    $(side+'Search').focus()
  }
  const list=$(side+'Rows')
  list.querySelectorAll('.row').forEach(button=>{
    button.onclick=event=>choose(side,button.dataset.id,event.detail===0)
  })
  list.onkeydown=event=>{
    if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return
    const buttons=[...list.querySelectorAll('.row:not([hidden])')]
    const index=buttons.indexOf(event.target)
    if (index<0) return
    event.preventDefault()
    const dest={Home:0,End:buttons.length-1,ArrowDown:index+1,ArrowUp:index-1}[event.key]
    buttons[dest]?.focus()
  }
}

function show(side) {
  active=side
  sides.forEach(name=>{
    $(name+'Pane').hidden=phone.matches && name!==side
    $(name+'Tab').setAttribute('aria-pressed',String(side===name))
  })
}

function reset(side){
  $(side+'Search').value=''
  $(side+'Filter').value='all'
  filter(side)
}

function filter(side) {
  const terms=normalize($(side+'Search').value.trim()).split(/\s+/)
  const mode=$(side+'Filter').value
  const buttons=$(side+'Rows').querySelectorAll('.row')
  let count=0
  for(const button of buttons) {
    const item=find(side,button.dataset.id)
    const available=left(item)
    const fields=normalize([...Object.values(item),cash(item.amountCents),cash(available),date(item.received ?? item.due)].join(' '))
    const state=available===0?'full':available===item.amountCents?'open':'partial'
    const selected=item.id===picked[side]
    button.dataset.state=state
    button.hidden=!(mode==='all'||mode===state) || !terms.every(term=>fields.includes(term))
    if (!button.hidden) count++
    button.setAttribute('aria-pressed',String(selected))
    button.querySelector('.value strong').textContent=cash(available)
    const status=state==='open'?balance(side):state==='full'?'Full':'Partial'
    const caption=button.querySelector('.value small')
    caption.textContent=status
    if (state!=='open') {
      const originalAmount=document.createElement('span')
      originalAmount.className='original'
      originalAmount.textContent=' · '+cash(item.amountCents)
      caption.append(originalAmount)
    }
    button.setAttribute('aria-description',`${cash(available)} ${balance(side).toLowerCase()} of ${cash(item.amountCents)}. ${state==='open'?'Unallocated':status}.`)
  }
  $(side+'Count').textContent=count
  $(side+'None').hidden=!!count
  $(side+'Total').textContent=cash(records(side).reduce((sum,r)=>sum+left(r),0))
}

function choose(side,id,keyboard) {
  const other=side==='receipt'?'invoice':'receipt'
  if (picked[side] && picked[side]!==id) amount.value=''
  picked[side]=id
  notify()
  filter(side)
  summarize()
  if (!picked[other] || (left(selected(other))===0 && left(selected(side))>0)) {
    if (phone.matches) show(other)
    if (keyboard) $(other+'Search').focus()
  } else if (keyboard) amount.focus()
}

function summarize() {
  const entered=parseDollars(amount.value)
  const p=selected('receipt'), i=selected('invoice')
  const max=p&&i ? Math.min(left(p),left(i)) : 0
  $('max').disabled=!max
  $('max').title='Use up to '+cash(max)
  for (const side of sides) {
    const item=selected(side)
    const button=$(side+'Choice')
    button.classList.toggle('blank',!item)
    if (!item) {
      button.innerHTML=`<span class="slot">${icon(side)}</span><span>Select ${side}</span>`
      continue
    }
    const money=left(item)
    const preview=entered && entered<=max
    button.innerHTML=`<span class="tag">${item.id} <span>· ${text(party(item))}</span></span>
      <span class="project">${text(detail(item))}</span>
      <span class="bal">${balance(side)} <strong>${cash(money)}</strong>
      ${preview?`<span class="after">${icon('arrow')}${cash(money-entered)}</span>`:''}</span>`
  }
}

function refresh() {
  for (const side of sides) filter(side)
  $('count').textContent=String(rows().length)
  $('history').title=`View allocations · ${cash(total())}`
  for (const [id,name,actions] of [['back','Undo',book.history],['forward','Redo',book.redo]]) {
    const action=actions?.at(-1), a=action?.after || action?.before
    $(id).disabled=!action
    $(id).title=action ? `${name} ${action.type} · ${a.receiptId} → ${a.invoiceId} · ${cash(a.amountCents)}` : name
    $(id).setAttribute('aria-label',$(id).title)
  }
  summarize()
}

function remember(next,message,focus){
  const changed=save({...next,selection:{...picked,amount:''}})
  if (!changed) return false
  amount.value=''
  refresh()
  notify(message)
  const p=selected('receipt'), i=selected('invoice')
  const side=p&&!left(p)?'receipt':i&&!left(i)?'invoice':null
  if (side) show(side)
  if (focus) {
    if (side) $(side+'Search').focus()
    else amount.focus()
  }
  return true
}

amount.oninput=()=>{ notify(); summarize() }
$('max').onclick=()=>{
  const max=Math.min(...sides.map(side=>left(selected(side))))
  amount.value=(max/100).toFixed(2)
  amount.oninput()
  amount.focus()
}
$('allocate').onsubmit=event=>{
  event.preventDefault()
  const p=selected('receipt'), i=selected('invoice')
  const cents=parseDollars(amount.value)
  const issue=allocationIssue(p,i,cents,rows())
  if (issue) {
    notify(issue,true)
    if (p && i) amount.focus()
    else {
      const need=p?'invoice':'receipt'
      show(need)
      if (!phone.matches) $(need+'Search').focus()
    }
    return
  }
  const next=revise(book,rows().length,{receiptId:p.id,invoiceId:i.id,amountCents:cents})
  if (!remember(next,`Allocated ${cash(cents)} · ${p.id} → ${i.id}`,!phone.matches)) notify('Local save failed. Try allocating again.',true)
  else if (phone.matches) amount.blur()
}

function undo(reverse) {
  const action=(reverse?book.history:book.redo)?.at(-1)
  if(!action) return
  const item=action.after || action.before
  const next=travel(book,reverse)
  const selection=amount.value ? picked : {receipt:item.receiptId, invoice:item.invoiceId}
  if (!save({...next,selection:{...selection,amount:amount.value}})) {
    notify('Local save failed. Try again.',true)
    return
  }
  picked=selection
  refresh()
  notify(`${reverse?'Undone':'Redone'} · ${cash(item.amountCents)} · ${item.receiptId} → ${item.invoiceId}`)
  const button=$(reverse?'back':'forward')
  if (button.disabled) $(reverse?'forward':'back').focus()
}

$('back').onclick=()=>undo(true)
$('forward').onclick=()=>undo(false)
document.addEventListener('keydown',event=>{
  if (event.target.matches('input,select') || document.querySelector('dialog[open]') || event.altKey || !(event.ctrlKey || event.metaKey)) return
  if (event.key.toLowerCase()==='z') {event.preventDefault();undo(!event.shiftKey)}
})


function pairInfo(a){
  const p=find('receipt',a.receiptId), i=find('invoice',a.invoiceId)
  return `<span class="pair"><span>${p.id} · ${text(p.payer)}</span><span>${i.id} · ${text(i.client)} · ${text(i.project)}</span></span>`
}

function review() {
  $('totals').textContent=`${cash(total())} allocated · ${rows().length} ${rows().length===1?'match':'matches'}`
  $('matches').innerHTML=rows().length ? rows().map((a,index)=>`
    <div class="match">${pairInfo(a)}<strong>${cash(a.amountCents)}</strong><button data-index="${index}">Edit</button></div>`).reverse().join('') : '<p>No allocations yet.</p>'
  $('matches').querySelectorAll('button').forEach(button=>{
    button.onclick=()=>{
      editing=Number(button.dataset.index)
      const a=rows()[editing]
      const max=Math.min(left(find('receipt',a.receiptId)),left(find('invoice',a.invoiceId)))+a.amountCents
      $('pair').innerHTML=pairInfo(a)+`<p>Up to ${cash(max)}</p>`
      $('change').value=(a.amountCents/100).toFixed(2)
      $('issue').textContent=''
      $('correction').showModal()
      $('change').select()
    }
  })
}

$('history').onclick=()=>{review(); $('review').showModal()}
function correct(after){
  const next=revise(book,editing,after)
  if (!save(workspace(next))) {
    $('issue').textContent='Local save failed. Try again.'
    return
  }
  $('correction').close()
  refresh()
  review()
  notify(after?'Allocation updated.':'Allocation removed.')
  const nextButton=$('matches').querySelector(`[data-index="${editing}"]`) || $('review').querySelector('button')
  nextButton.focus()
}

$('edit').onsubmit=event=>{
  event.preventDefault()
  const row=rows()[editing]
  const cents=parseDollars($('change').value)
  const issue=allocationIssue(find('receipt',row.receiptId),find('invoice',row.invoiceId),cents,rows().filter((_,index)=>index!==editing))
  if (issue) {
    $('issue').textContent=issue
    $('change').focus()
  } else if (row.amountCents===cents) $('correction').close()
  else correct({...row,amountCents:cents})
}
$('remove').onclick=()=>correct(null)
$('change').oninput=()=>{$('issue').textContent=''}
document.querySelectorAll('.close').forEach(button=>button.onclick=()=>button.closest('dialog').close())

function download(name,type,data){
  const link=document.createElement('a')
  link.download=name
  link.href=URL.createObjectURL(new Blob([data],{type}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  $('workspace').close()
}
$('download').onclick=()=>download(book.ledgerId+'.json','application/json',JSON.stringify(workspace(),null,2))
$('csvfile').onclick=()=>{
  const lines=['receiptId,invoiceId,amountCents',...rows().map(a=>[a.receiptId,a.invoiceId,a.amountCents].join(','))]
  download(book.ledgerId+'-allocations.csv','text/csv;charset=utf-8',lines.join('\r\n')+'\r\n')
}

function resetFile(){
  pendingFile=null
  $('file').value=''
  $('replace').hidden=true
  $('fileNotice').textContent=''
}
$('files').onclick=()=>{resetFile(); $('workspace').showModal()}
$('cancel').onclick=()=>{resetFile(); $('import').focus()}
$('import').onclick=()=>{resetFile(); $('file').click()}
$('file').onchange=async event=>{
  const file=event.target.files[0]
  if (!file) return
  try{
    const data=openLedger(JSON.parse(await file.text()),original)
    pendingFile=data
    $('replace').querySelector('p').textContent=`Replace local work with ${file.name} (${data.allocations.length} allocations)?`
    $('replace').hidden=false
    $('confirm').focus()
  } catch {
    $('fileNotice').textContent='Open a complete STUDIO-0327 JSON workspace with valid allocations and history.'
    $('import').focus()
  }
}
$('confirm').onclick=()=>{
  if (!pendingFile) return
  if (!save(pendingFile)) {
    $('fileNotice').textContent='Local save failed. Try opening again.'
    return
  }
  hydrate(pendingFile)
  sides.forEach(reset)
  show('receipt')
  refresh()
  $('workspace').close()
  notify('Workspace opened · '+cash(total())+' allocated')
}

try {
  const stored=localStorage.getItem(key)
  if (stored) {
    hydrate(openLedger(JSON.parse(stored),original))
    $('persistence').textContent=book.ledgerId+' · Saved locally'
  }
} catch {
  notify('Could not open the local copy. Use Files to open a workspace.',true)
}
for (const side of sides){
  makeLedger(side)
  const target=document.createElement('button')
  target.type='button'
  target.id=side+'Choice'
  target.className='choice'
  target.onclick=()=>{
    show(side)
    const current=$(side+'Rows').querySelector('.row[aria-pressed="true"]:not([hidden])')
    const destination=current || $(side+'Rows').querySelector('.row:not([hidden])') || $(side+'Search')
    destination.focus()
    destination.scrollIntoView({block:'nearest'})
  }
  $('summary').append(target)
  if (side==='receipt') $('summary').insertAdjacentHTML('beforeend',icon('arrow'))
}
phone.addEventListener('change',()=>show(active))
show(active)
refresh()

