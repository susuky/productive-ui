import {money,dollars,readAmount,remaining,limits,change,openBook} from './ledger.js'

const $ = id => document.getElementById(id)
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`
const phone = matchMedia('(max-width:46em)')
const narrow = matchMedia('(max-width:68em)')
const kinds = ['receipts','invoices']
const receipt = kind => kind === 'receipts'
const keyFor = kind => receipt(kind) ? 'receiptId' : 'invoiceId'
const key = 'matching:' + new URL('.',location.href).pathname + 'STUDIO-0327'
const original = await fetch('./ledger.json').then(r => r.json())
let book = openBook(original,original)
let editing = null
let pendingFile = null
let view = 'receipts'
const find = (kind,id) => book[kind].find(r => r.id === id)
const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu,'')
const sum = rows => rows.reduce((c,r) => c+r.amountCents,0)
const totalOwed = sum(original.invoices)
const date = iso => new Date(iso+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const state = (left,orig) => left === orig ? 'Open' : left ? 'Partial' : 'Full'

function banner(message = '', retry = false) {
  $('problem').textContent = message
  $('problem').hidden = !message
  if (retry) {
    const button = document.createElement('button')
    button.type='button'
    button.textContent='Retry save'
    button.onclick = () => persist(book)
    $('problem').append(button)
  }
}
function setSaveLabel(label,success) {
  for (const id of ['saved','mobileSaved']) {
    $(id).innerHTML = (success ? icon('check') : '') + label
  }
}
function persist(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    setSaveLabel('Save failed',false)
    banner('Local save failed. Free space or allow site storage, then retry.',true)
    return false
  }
  book = next
  setSaveLabel('Saved locally',true)
  banner()
  return true
}
function updateDraft(data) {
  book = {...book, draft:{...book.draft,...data}}
  persist(book)
}
function say(message='',error=false) {
  $('feedback').classList.toggle('error',error)
  $('feedback').textContent=message
  $('amount').setAttribute('aria-invalid',String(error && !!book.draft.receiptId && !!book.draft.invoiceId))
}
function switchList(next) {
  view = next
  for (const tab of document.querySelectorAll('[data-view]')) {
    const selected = tab.dataset.view === view
    tab.setAttribute('aria-pressed',String(selected))
    $(tab.dataset.view).classList.toggle('active',selected)
  }
}
for (const button of document.querySelectorAll('[data-view]')) {
  button.onclick=() => {
    switchList(button.dataset.view)
    document.querySelector('.switches').scrollIntoView({block:'start'})
  }
}
function setupList(kind) {
  const title = receipt(kind) ? 'Receipts' : 'Invoices'
  const sign = receipt(kind) ? 'Available' : 'Owed'
  $(kind).innerHTML = `
    <div class="totals">
      <h2 id="${kind}Title">${icon(receipt(kind)?'receipt':'invoice')}${title}<span id="${kind}Count"></span></h2>
      <div class="balance"><strong id="${kind}Total"></strong><span>${sign} in total</span></div>
    </div>
    <div class="filters">
      <div class="search">${icon('search')}<input id="${kind}Search" type="search" aria-label="Search ${kind}" placeholder="Search ${kind}" autocomplete="off" spellcheck="false"></div>
      <div class="filter">
        <select id="${kind}Filter" aria-label="Filter ${kind} by status">
          <option value="">All</option><option>Open</option><option>Partial</option><option>Full</option>
        </select>${icon('chev')}
      </div>
    </div>
    <div class="labels"><span id="${kind}Label" aria-live="polite"></span><span>${sign} (USD)</span></div>
    <div id="${kind}Rows" class="rows"></div>`
  const search = $(kind+'Search')
  const filter = $(kind+'Filter')
  search.oninput = filter.onchange = () => drawList(kind)
  search.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) {
      // Focus may move to the amount input. Consume this Enter before it can submit.
      e.preventDefault()
      const rows = $(kind+'Rows').querySelectorAll('.record')
      if (rows.length === 1) rows[0].click()
      else rows[0]?.focus()
    }
  }
  $(kind+'Rows').onclick = e => {
    if (e.target.closest('.clear')) {
      search.value = filter.value = ''
      drawList(kind)
      search.focus()
      return
    }
    const button = e.target.closest('.record')
    if (!button) return
    const id = button.dataset.id
    const field = keyFor(kind)
    // Keep the other side selected, including when its row is out of view.
    updateDraft({[field]:id})
    for (const row of $(kind+'Rows').querySelectorAll('.record')) {
      selectRow(row,row === button)
    }
    drawPair()
    say()
    const other = receipt(kind)?'invoices':'receipts'
    const otherId = book.draft[keyFor(other)]
    const needAnother = !otherId || remaining(book,other,otherId) === 0
    if (phone.matches) {
      if (needAnother) switchList(other)
      window.scrollTo(0,0)
    }
    if (e.detail === 0) {
      if (needAnother) $(other+'Search').focus()
      else $('amount').focus()
    }
  }
}
function selectRow(row,selected) {
  row.setAttribute('aria-pressed',String(selected))
  row.querySelector('.check').hidden = !selected
}
function drawList(kind) {
  const search = normalize($(kind+'Search').value).trim().split(/\s+/)
  const filter = $(kind+'Filter').value
  const source = book[kind]
  const isReceipt = receipt(kind)
  const amountLabel = isReceipt ? 'available' : 'owed'
  const records = []
  for (const row of source) {
    const left = remaining(book,kind,row.id)
    const status = state(left,row.amountCents)
    if (filter && status !== filter) continue
    const when = date(row.received || row.due)
    const terms = normalize([...Object.values(row),status,when,money(row.amountCents),money(left)].join(' '))
    if (!search.every(term => terms.includes(term))) continue
    const person = row.payer || row.client
    const subject = row.reference || row.project
    const button = document.createElement('button')
    button.type='button'
    button.className='record'
    button.dataset.id = row.id
    const originalAmount = status !== 'Open' ? 'Total '+money(row.amountCents) : ''
    button.setAttribute('aria-description',amountLabel+' balance '+money(left))
    button.innerHTML = `
      <span class="identity"><span class="ref">${row.id}</span><span>${isReceipt?'':'Due '}${when}</span><span class="check">${icon('check')}</span></span>
      <strong class="name"></strong>
      <span class="subject"></span>
      <span class="original">${originalAmount}</span>
      <strong class="amount">${money(left)}</strong>
      <span class="state ${status.toLowerCase()}">${status}</span>`
    button.querySelector('.name').textContent = person
    button.querySelector('.subject').textContent = subject
    button.title = row.note || row.reference
    selectRow(button,book.draft[keyFor(kind)] === row.id)
    records.push(button)
  }
  const visible = records.length
  $(kind+'Count').textContent=source.length
  $(kind+'Total').textContent=money(sum(source) - sum(book.allocations))
  $(kind+'Label').textContent=visible === source.length ?
    (isReceipt?'Payer / reference':'Client / project') : visible+' of '+source.length+' '+kind
  $(kind+'Rows').replaceChildren(...records)
  if (!visible) $(kind+'Rows').innerHTML = '<div class="empty">No matching '+kind+'.<button type="button" class="clear">Clear filters</button></div>'
}
function drawPair() {
  const {draft} = book
  for (const kind of kinds) {
    const isReceipt = receipt(kind)
    const side = isReceipt ? 'receipt' : 'invoice'
    const button = $(isReceipt?'chooseReceipt':'chooseInvoice')
    const row = find(kind,draft[keyFor(kind)])
    const label = isReceipt ? 'Available' : 'Owed'
    if (!row) {
      button.innerHTML = `<span class="side">${icon(side)} ${isReceipt?'From':'To'}</span>
        <span class="choose">Choose ${side} ${icon('plus')}</span>`
      button.removeAttribute('aria-description')
      continue
    }
    const amount = remaining(book,kind,row.id)
    const person = row.payer || row.client
    const subject = row.reference || row.project
    button.innerHTML=`
      <span class="side">${icon(side)}<span class="ref">${row.id}</span></span>
      <span class="pick"></span><span class="subject"></span>
      <span class="figure">${money(amount)}</span>
      <span class="figureLabel">${amount ? label : (isReceipt ? 'Fully used' : 'Paid in full')}</span>`
    button.querySelector('.pick').textContent = person
    button.querySelector('.subject').textContent = subject
    button.setAttribute('aria-description','Change '+side)
  }
  const ready = draft.receiptId && draft.invoiceId
  const max = ready ? limits(book,draft).maximum : 0
  $('allocate').classList.toggle('inactive',!max && !draft.amount)
  $('max').hidden = !max
  $('max').textContent = 'Use max '+money(max)
  $('amount').value = draft.amount
  $('submit').disabled = !!ready && max === 0
}
for (const button of document.querySelectorAll('[data-pick]')) {
  button.onclick = e => {
    const kind = button.dataset.pick
    switchList(kind)
    const row = $(kind+'Rows').querySelector('[aria-pressed=true]')
    const target = row || $(kind+'Search')
    if (e.detail === 0 || !phone.matches) target.focus()
    else document.querySelector('.switches').scrollIntoView({block:'start'})
  }
}

function actionText(action) {
  const entry = action.after || action.before
  const verb = {allocate:'allocation',remove:'removal',edit:'edit'}[action.type]
  return `${verb} of ${money(entry.amountCents)} · ${entry.receiptId} → ${entry.invoiceId}`
}
function drawHistory() {
  const total = sum(book.allocations)
  const paid = book.invoices.filter(r => remaining(book,'invoices',r.id) === 0).length
  $('allocated').textContent = money(total)
  $('count').textContent = book.allocations.length
  $('paid').textContent = paid+' of '+book.invoices.length+' invoices paid'
  $('left').textContent = money(totalOwed-total)+' owed'
  document.querySelector('.track div').style.width = 100*total/totalOwed+'%'
  for (const [name,items] of [['Undo',book.history],['Redo',book.redo]]) {
    const button = $(name.toLowerCase())
    button.disabled = !items.length
    button.title = items.length ? name+' '+actionText(items.at(-1)) : name
    button.setAttribute('aria-label',button.title)
  }
  $('history').replaceChildren()
  for (let i=book.allocations.length-1; i>=0; i--) {
    const row = book.allocations[i]
    const inv = find('invoices',row.invoiceId)
    const button = document.createElement('button')
    button.type='button'
    button.className='transaction'
    button.dataset.index=i
    button.setAttribute('aria-description','Edit allocation')
    button.innerHTML=`<span class="ref">${row.receiptId} ${icon('arrow')} ${row.invoiceId}</span>
      <strong>${money(row.amountCents)}</strong>${icon('edit')}
      <span class="sub"></span>`
    button.querySelector('.sub').textContent=inv.client+' · '+inv.project
    button.onclick=() => openEditor(i)
    $('history').append(button)
  }
}
function render() {
  kinds.forEach(drawList)
  drawPair()
  drawHistory()
  switchList(view)
}

$('amount').oninput = () => {
  say()
  updateDraft({amount:$('amount').value})
}
$('max').onclick = () => {
  updateDraft({amount:dollars(limits(book,book.draft).maximum)})
  $('amount').value=book.draft.amount
  say()
  $('amount').focus()
  $('amount').select()
}
function commit(action, message) {
  const next = change(book,action)
  if (!persist(next)) return false
  render()
  say(message)
  return true
}
$('allocate').onsubmit = e => {
  e.preventDefault()
  const {receiptId,invoiceId} = book.draft
  if (!receiptId || !invoiceId) {
    say(!receiptId && !invoiceId ? 'Choose a receipt and an invoice.' : !receiptId ? 'Choose a receipt.' : 'Choose an invoice.',true)
    return
  }
  try {
    const {available,owed} = limits(book,book.draft)
    const amountCents = readAmount($('amount').value,available,owed)
    const action = {type:'allocate',index:book.allocations.length,before:null,after:{receiptId,invoiceId,amountCents}}
    if (!commit(action,'Allocated '+money(amountCents)+' · '+receiptId+' → '+invoiceId)) {
      say('Allocation not saved. Retry after freeing browser storage.',true)
      return
    }
    if ($('submit').disabled) $(available === amountCents ? 'chooseReceipt' : 'chooseInvoice').focus({preventScroll:true})
    else if (document.activeElement === $('amount')) $('amount').focus()
  } catch(err) {
    say(err.message,true)
    $('amount').focus()
  }
}
function replay(direction) {
  const action = (direction === 'undo'?book.history:book.redo).at(-1)
  if (!action) return
  const focused = document.activeElement
  if (commit(direction,(direction === 'undo'?'Undid ':'Redid ')+actionText(action))) {
    if (focused.disabled || !focused.isConnected) $(direction === 'undo'?'redo':'undo').focus()
  }
}
$('undo').onclick=() => replay('undo')
$('redo').onclick=() => replay('redo')
document.addEventListener('keydown',e => {
  if (e.isComposing || document.querySelector('dialog[open]') || e.target.matches('input,select,textarea,[contenteditable]')) return
  if ((e.metaKey || e.ctrlKey) && !e.altKey && ['z','y'].includes(e.key.toLowerCase())) {
    e.preventDefault()
    replay(e.key.toLowerCase()==='y' || e.shiftKey?'redo':'undo')
  }
})

function openEditor(index) {
  editing=index
  const row = book.allocations[index]
  const r = find('receipts',row.receiptId)
  const i = find('invoices',row.invoiceId)
  const max = limits(book,row,row.amountCents).maximum
  $('details').replaceChildren()
  for (const line of [r.id+' · '+r.payer+' · '+r.reference,i.id+' · '+i.client+' · '+i.project]) {
    const p = document.createElement('p')
    p.textContent=line
    $('details').append(p)
  }
  $('adjustment').value = dollars(row.amountCents)
  $('editFeedback').className=''
  $('editFeedback').textContent='Maximum '+money(max)
  $('edit').showModal()
  $('adjustment').select()
}
for (const b of document.querySelectorAll('.close')) b.onclick=()=>b.closest('dialog').close()
function correct(remove) {
  const before = book.allocations[editing]
  try {
    const {available,owed}=limits(book,before,before.amountCents)
    const after=remove?null:{...before,amountCents:readAmount($('adjustment').value,available,owed)}
    if (before.amountCents === after?.amountCents) return $('edit').close()
    const message = (remove?'Removed '+money(before.amountCents):'Updated to '+money(after.amountCents))+' · '+before.receiptId+' → '+before.invoiceId
    if (!commit({type:remove?'remove':'edit',index:editing,before,after},message)) {
      throw Error('Could not save. Free browser storage, then retry.')
    }
    $('edit').close()
    const target = $('history').querySelector('[data-index="'+editing+'"]') || $('history').firstElementChild || $('undo')
    target.focus({preventScroll:true})
  } catch(err) {
    $('editFeedback').className='error'
    $('editFeedback').textContent=err.message
  }
}
$('correct').onsubmit=e=>{e.preventDefault();correct(false)}
$('remove').onclick=()=>correct(true)

function closeMenu(restore = false) {
  $('menu').setAttribute('aria-expanded','false')
  if (restore && narrow.matches) $('menu').focus()
}
$('menu').onclick = () => {
  const visible = $('menu').getAttribute('aria-expanded') === 'true'
  $('menu').setAttribute('aria-expanded',String(!visible))
}
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && $('menu').getAttribute('aria-expanded') === 'true') closeMenu(true)
})
document.addEventListener('click',e => {
  if (!e.target.closest('#files,#menu')) closeMenu()
})
document.addEventListener('focusin',e => {
  if (!e.target.closest('#files,#menu')) closeMenu()
})
function download(text,extension,mime) {
  const file = new Blob([text],{type:mime+';charset=utf-8'})
  const link = document.createElement('a')
  link.href=URL.createObjectURL(file)
  link.download='STUDIO-0327-'+(extension==='json'?'workspace':'allocations')+'.'+extension
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),5000)
  closeMenu(true)
}
$('json').onclick=()=>download(JSON.stringify(book,null,2)+'\n','json','application/json')
$('csv').onclick=()=>{
  const rows = ['receiptId,invoiceId,amountCents']
  for (const row of book.allocations) rows.push([row.receiptId,row.invoiceId,row.amountCents].join(','))
  download(rows.join('\r\n')+'\r\n','csv','text/csv')
}
$('open').onclick=()=>{closeMenu(true);$('file').click()}
function installFile() {
  if (!pendingFile) return
  if (!persist(pendingFile)) {
    $('replace').close()
    pendingFile=null
    return
  }
  pendingFile=null
  for (const kind of kinds) $(kind+'Search').value=$(kind+'Filter').value=''
  view='receipts'
  render()
  $('replace').close()
  say('Opened workspace · '+book.allocations.length+' allocation'+(book.allocations.length===1?'':'s'))
}
$('confirmOpen').onclick=installFile
$('replace').onclose=()=>{pendingFile=null}
$('file').onchange=async e=>{
  const file=e.target.files[0]
  if (!file) return
  e.target.value=''
  try {
    pendingFile=openBook(JSON.parse(await file.text()),original)
    if (book.history.length || book.redo.length || book.draft.amount || book.draft.receiptId || book.draft.invoiceId) {
      $('fileInfo').textContent=file.name+' · '+pendingFile.allocations.length+' allocations · '+money(sum(pendingFile.allocations))
      $('replace').showModal()
    } else installFile()
  } catch(err) {
    banner('File not opened. '+(err instanceof SyntaxError || err instanceof TypeError ?
      'Choose a complete workspace JSON file.' : err.message))
  }
}
try {
  const saved = localStorage.getItem(key)
  if (saved) {
    book=openBook(JSON.parse(saved),original)
    setSaveLabel('Saved locally',true)
  } else setSaveLabel('Local workspace',false)
} catch {
  banner('Could not open the local save. Use Open JSON to restore a downloaded workspace.')
}
kinds.forEach(setupList)
render()
