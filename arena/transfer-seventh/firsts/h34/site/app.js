import { usd, total, keyFor, remaining, centsOf, openBook, change, asCSV } from './ledger.js'

const $ = id => document.getElementById(id)
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const patterns = {
  undo:'M9 5 3.5 10.5 9 16 M4 10.5h9q7 0 7 7v1',
  redo:'m15 5 5.5 5.5L15 16 M20 10.5h-9q-7 0-7 7v1',
  folder:'M2.5 6a2 2 0 0 1 2-2h5l2.5 3h7.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z M3 10h18',
  down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6', arrow:'M3 12h17 M14 6l6 6-6 6',
  close:'m6 6 12 12 M6 18 18 6', check:'m5 12 4.5 4.5L19 7',
  saved:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M8 12l3 3 5-6',
  join:'M9.5 14.5a5 5 0 0 0 7.1 0l4-4a5 5 0 0 0-7.1-7.1L11 5.9 M14.5 9.5a5 5 0 0 0-7.1 0l-4 4a5 5 0 0 0 7.1 7.1l2.5-2.5',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M16 16l5 5',
  receipts:'M2 8l10-5.5L22 8v1H2z M5 12v5m4.7-5v5m4.6-5v5m4.7-5v5M2 20.5h20',
  invoices:'M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21z M9 8h6M9 12h6',
  download:'M12 3v11m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  sheet:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M3 9h18M3 15h18M10 9v12',
  reset:'M4 4v6h6M4.5 10a8 8 0 1 1 .5 6'
}
const icon = name => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+patterns[name]+'"/></svg>'
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon)
const sides = ['receipts','invoices']
const config = {
  receipts:{title:'Bank receipts', singular:'receipt', balance:'Available', button:'from'},
  invoices:{title:'Invoices', singular:'invoice', balance:'Owed', button:'to'}
}
const selected = {receipts:null, invoices:null}
const drafts = new Map()
const pair = () => selected.receipts + '/' + selected.invoices
const record = (side,id) => book[side].find(row => row.id === id)
const amount = $('amount')
const phone = matchMedia('(max-width: 760px)')
const storageKey = 'matching:'+new URL('.',location.href).pathname+'STUDIO-0327'
const date = raw => new Date(raw+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const fold = str => str.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
let book, source, pending, active = 'receipts'
let storageWarning = ''

function showSelected() {
  if (!phone.matches) return
  const row = $(selected[active])
  const list = $('rows-'+active)
  if (!row || !list) return
  const r = row.getBoundingClientRect(), bounds = list.getBoundingClientRect()
  if (r.top < bounds.top) list.scrollTop -= bounds.top - r.top
  else if (r.bottom > bounds.bottom) list.scrollTop += r.bottom - bounds.bottom
}

function activate(side, focus = false) {
  active = side
  for (const s of sides) {
    $(s).hidden = phone.matches && s !== side
    $('show-'+s).setAttribute('aria-pressed',s === side)
  }
  showSelected()
  if (focus) $('search-'+side).focus()
}

function setupList(side) {
  const c = config[side]
  $(side).innerHTML =
    '<div class="head"><h2 id="'+side+'-title">'+icon(side)+c.title+' <span class="count"></span></h2><span class="total"></span></div>'+
    '<div class="find"><label class="search">'+icon('search')+
    '<input type="search" id="search-'+side+'" placeholder="Search '+side+'" aria-label="Search '+side+'" autocomplete="off"></label>'+
    '<label class="filter"><select id="filter-'+side+'" aria-label="Filter '+side+' by status">'+
    '<option value="">All statuses</option><option value="open">Open</option><option value="partial">Partial</option><option value="full">Full</option></select>'+icon('down')+'</label></div>'+
    '<div class="rows" id="rows-'+side+'"></div>'
  $('search-'+side).oninput = $('filter-'+side).onchange = () => {
    renderList(side)
    $('rows-'+side).scrollTop = 0
  }
  $('show-'+side).onclick = () => activate(side)
  $(c.button).onclick = () => {
    activate(side)
    const target = $(selected[side]) || $('search-'+side)
    target.focus()
    if (target.id === selected[side]) target.scrollIntoView({block:'nearest'})
  }
  $('rows-'+side).onclick = e => {
    const row = e.target.closest('button')
    if (!row) return
    if (row.classList.contains('reset')) {
      clearFilter(side)
      renderList(side)
      $('search-'+side).focus()
      return
    }
    choose(side,row.id,e.detail === 0)
  }
  $('rows-'+side).onkeydown = e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const dest = e.key === 'ArrowUp' ? e.target.previousElementSibling : e.target.nextElementSibling
      dest?.focus()
    }
  }
}

function clearFilter(side) {
  $('search-'+side).value = ''
  $('filter-'+side).value = ''
}

function renderList(side) {
  const q = fold($('search-'+side).value.trim()).split(/\s+/)
  const filter = $('filter-'+side).value
  const c = config[side]
  let visible = 0
  $('rows-'+side).innerHTML = book[side].map(row => {
    const balance = remaining(book,side,row.id)
    const status = !balance ? 'full' : balance === row.amountCents ? 'open' : 'partial'
    const haystack = fold([...Object.values(row),usd(balance),usd(row.amountCents),date(row.due || row.received)].join(' '))
    if ((filter && status !== filter) || !q.every(word => haystack.includes(word))) return ''
    visible++
    const label = row.reference ?? row.project
    const when = (row.due ? 'Due ' : '')+date(row.due || row.received)
    const state = {full:'Full',partial:'Partial',open:'Open'}[status]
    return '<button class="record '+status+'" id="'+row.id+'" aria-pressed="'+(selected[side] === row.id)+'">'+
      '<span class="dot">'+icon('check')+'</span><span class="recordText">'+
      '<span class="meta"><span class="id">'+row.id+'</span> <span>'+esc(when)+'</span></span>'+
      '<strong>'+esc(row.payer ?? row.client)+'</strong><span class="description">'+esc(label).replaceAll('\n',' · ')+'</span></span>'+
      '<span class="numbers"><strong><span class="sr">'+c.balance+' </span>'+usd(balance)+'</strong>'+
      (status !== 'open' ? '<span class="original">of '+usd(row.amountCents)+'</span>' : '')+
      '<span class="status">'+(status === 'full' ? icon('check') : '')+state+'</span></span></button>'
  }).join('') || '<div class="empty">No '+side+' found<button class="reset">'+icon('reset')+'Clear filters</button></div>'
  $(side).querySelector('.count').textContent = visible === book[side].length ? visible : visible+' / '+book[side].length
  $(side).querySelector('.total').innerHTML = c.balance+' <b>'+usd(total(book[side])-total(book.allocations))+'</b>'
}

function clearMessages() {
  $('error').textContent = ''
  $('result').textContent = ''
  amount.removeAttribute('aria-invalid')
}

function choose(side,id,keyboard) {
  clearMessages()
  selected[side] = selected[side] === id ? null : id
  for (const button of $(side).querySelectorAll('.record')) button.setAttribute('aria-pressed',button.id === selected[side])
  amount.value = drafts.get(pair()) || ''
  renderTicket()
  showSelected()
  if (!selected[side]) return
  const other = side === 'receipts' ? 'invoices' : 'receipts'
  if (!selected[other] || (!remaining(book,other,selected[other]) && remaining(book,side,id))) {
    if (phone.matches || keyboard) activate(other,keyboard)
  } else if (!amount.disabled && (keyboard || !phone.matches)) {
    amount.focus()
    amount.select()
  }
}

function limit() {
  return Math.min(...sides.map(side => selected[side] ? remaining(book,side,selected[side]) : 0))
}

function renderTicket() {
  const ready = selected.receipts && selected.invoices
  const max = limit()
  const input = centsOf(amount.value)
  const preview = input > 0 && input <= max
  $('ticket').classList.toggle('paired',!!ready)
  $('ticket').classList.toggle('settled',!!ready && !max)
  $('ticket').classList.toggle('unused',!selected.receipts && !selected.invoices)
  for (const side of sides) {
    const c = config[side]
    const holder = $(c.button)
    const id = selected[side]
    const r = record(side,id)
    holder.classList.toggle('missing',!id)
    const remainingNow = id ? remaining(book,side,id) : 0
    holder.innerHTML = '<span class="badge">'+icon(side)+'</span>'+
      (r ? '<span class="who"><span class="identity"><b>'+id+'</b> '+esc(r.payer ?? r.client)+'</span><span class="reference">'+esc(r.project ?? r.reference).replaceAll('\n',' · ')+'</span></span>'+
        '<span class="available"><strong>'+usd(remainingNow)+'</strong><span>'+c.balance+'</span>'+
        (preview ? '<span class="after"><span class="sr">After allocation </span>→ <b>'+usd(remainingNow-input)+'</b></span>' : '')+'</span>' :
        '<span>Select '+(side === 'receipts' ? 'a' : 'an')+' '+c.singular+'</span>'+icon('right'))
  }
  amount.disabled = $('max').disabled = $('allocate').disabled = !max
  $('limit').textContent = max ? 'Up to '+usd(max) : ready ? 'Fully allocated' : ''
  $('allocate').title = ready ? (max ? 'Allocate to '+selected.invoices : 'Select records with an open balance') : 'Select a receipt and an invoice'
}

function historyLabel(action) {
  const a = action.allocation
  return (action.type === 'remove' ? 'removal of ' : '') + usd(a.amountCents)+' · '+a.receiptId+' → '+a.invoiceId
}

function renderHistory() {
  for (const cmd of ['undo','redo']) {
    const target = (cmd === 'undo' ? book.history : book.redo)?.at(-1)
    const label = cmd === 'undo' ? 'Undo' : 'Redo'
    for (const button of [$(cmd),$(cmd+'Match')]) {
      button.disabled = !target
      button.title = target ? label+' '+historyLabel(target) : 'Nothing to '+cmd
      button.setAttribute('aria-label',target ? button.title : label)
    }
  }
  const sum = total(book.allocations)
  const count = book.allocations.length
  for (const el of document.querySelectorAll('#view .count,#show-allocations .count')) el.textContent = count
  const all = total(book.invoices)
  const list = [...book.allocations].reverse()
  $('summary').innerHTML = '<div class="progress"><b>'+usd(sum)+'</b><span>of '+usd(all)+' invoiced</span></div>'+
    '<progress aria-label="Invoiced amount allocated" max="'+all+'" value="'+sum+'"></progress>'+
    list.slice(0,2).map(a => '<div class="recent"><span>'+a.receiptId+icon('arrow')+a.invoiceId+'</span><b>'+usd(a.amountCents)+'</b></div>').join('')
  $('matchedTotal').textContent = usd(sum)
  $('matchList').innerHTML = list.map((a,i) => {
    const r = record('receipts',a.receiptId), inv = record('invoices',a.invoiceId)
    return '<article><div class="matchTop"><b>'+a.receiptId+icon('arrow')+a.invoiceId+'</b><strong>'+usd(a.amountCents)+'</strong></div>'+
      '<div class="matchBody"><span>'+esc(r.payer)+' · '+esc(r.reference)+'<br>'+esc(inv.client)+' · '+esc(inv.project)+'</span>'+
      '<button data-index="'+(count-i-1)+'" aria-label="Remove '+historyLabel({type:"allocate",allocation:a})+'">Remove</button></div></article>'
  }).join('') || '<p>Choose a receipt and an invoice to make your first allocation.</p>'
}

function render() {
  $('title').textContent = book.title
  $('saveState').innerHTML = storageWarning ? esc(storageWarning) : icon('saved')+'Saved locally'
  $('saveState').classList.toggle('warning',!!storageWarning)
  sides.forEach(renderList)
  renderTicket()
  renderHistory()
  showSelected()
}

function persist(next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next))
  } catch {
    storageWarning = 'Local save failed'
    $('saveState').textContent = storageWarning
    $('saveState').classList.add('warning')
    throw new Error('Could not save locally. Free space or allow site storage, then retry.')
  }
  storageWarning = ''
  book = next
}

function act(command,value) {
  const dialog = $('matches').open
  const focusId = document.activeElement.id
  const messages = dialog ? $('matchResult') : $('result')
  $('matchResult').textContent = ''
  clearMessages()
  try {
    const {next,action} = change(book,command,value)
    persist(next)
    const a = action.allocation
    if (command === 'allocate') {
      drafts.delete(pair())
      amount.value = ''
    } else if (!amount.value) {
      selected.receipts = a.receiptId
      selected.invoices = a.invoiceId
      amount.value = drafts.get(pair()) || ''
    }
    render()
    const prefix = {allocate:'Allocated ',remove:'Removed ',undo:'Undid ',redo:'Redid '}[command]
    messages.textContent = prefix + (command === 'remove' ? historyLabel({type:'allocate',allocation:a}) : historyLabel(action))
    if (!dialog) showSelected()
    if (dialog) {
      if (command === 'remove' || $(focusId)?.disabled) $(command === 'undo' ? 'redoMatch':'undoMatch').focus()
    } else if (command === 'allocate') {
      const available = remaining(book,'receipts',a.receiptId), owed = remaining(book,'invoices',a.invoiceId)
      const nextSide = !available ? 'receipts' : !owed ? 'invoices' : active
      activate(nextSide)
      if (!amount.disabled && !phone.matches) amount.focus()
      else if (!phone.matches) $('search-'+nextSide).focus()
      else if (amount.disabled) $('show-'+nextSide).focus({preventScroll:true})
    } else if ($(focusId)?.disabled || !document.activeElement.id) {
      $(command === 'undo' ? 'redo':'undo').focus()
    }
  } catch(error) {
    if (dialog) $('matchResult').textContent = error.message
    else {
      $('error').textContent = error.message
      if (command === 'allocate') {
        amount.setAttribute('aria-invalid','true')
        amount.focus()
        amount.select()
      }
    }
  }
}

amount.oninput = () => {
  clearMessages()
  if (amount.value) drafts.set(pair(),amount.value)
  else drafts.delete(pair())
  renderTicket()
}
$('max').onclick = () => {
  amount.value = (limit()/100).toFixed(2)
  amount.oninput()
  if (!phone.matches) {amount.focus(); amount.select()}
}
$('ticket').onsubmit = e => {
  e.preventDefault()
  if (amount.disabled) return
  const cents = centsOf(amount.value)
  if (cents === null) {
    clearMessages()
    $('error').textContent = 'Enter USD with up to two decimal places, e.g. 12.50.'
    amount.setAttribute('aria-invalid','true')
    amount.focus()
    amount.select()
    return
  }
  act('allocate',{receiptId:selected.receipts,invoiceId:selected.invoices,amountCents:cents})
}
for (const cmd of ['undo','redo']) $(cmd).onclick = $(cmd+'Match').onclick = () => act(cmd)
$('matchList').onclick = e => {
  const remove = e.target.closest('button[data-index]')
  if (remove) act('remove',Number(remove.dataset.index))
}
$('view').onclick = $('show-allocations').onclick = () => {
  $('matchResult').textContent = ''
  $('matches').showModal()
  $('matches').scrollTop = 0
}
for (const btn of document.querySelectorAll('[data-close]')) btn.onclick = () => btn.closest('dialog').close()

function download(name,content,type) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content],{type}))
  link.download = book.ledgerId+'-'+name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
  $('transfer').close()
}

function fileMenu() {
  pending = null
  $('picker').value = ''
  $('fileError').textContent = ''
  $('confirm').hidden = true
  $('fileActions').hidden = false
}
$('files').onclick = () => {
  fileMenu()
  $('transfer').showModal()
}
$('saveJSON').onclick = () => download('workspace.json',JSON.stringify(book,null,2)+'\n','application/json')
$('saveCSV').onclick = () => download('allocations.csv',asCSV(book),'text/csv;charset=utf-8')
$('openJSON').onclick = () => $('picker').click()
$('cancel').onclick = () => {fileMenu();$('openJSON').focus()}
$('picker').onchange = async () => {
  const file = $('picker').files[0]
  if (!file) return
  try {
    const data = JSON.parse(await file.text())
    if (file !== $('picker').files[0]) return
    pending = openBook(data,source)
    $('fileError').textContent = ''
    $('fileTitle').textContent = file.name
    $('details').textContent = pending.title+' · '+pending.allocations.length+' allocations · '+usd(total(pending.allocations))
    $('fileActions').hidden = true
    $('confirm').hidden = false
    $('replace').focus()
  } catch (error) {
    $('fileError').textContent = error instanceof SyntaxError || error instanceof TypeError ? 'Invalid file. Choose a workspace JSON download.' : error.message
    $('picker').value = ''
  }
}
$('replace').onclick = () => {
  try {
    persist(pending)
    drafts.clear()
    amount.value = ''
    clearMessages()
    selected.receipts = selected.invoices = null
    sides.forEach(clearFilter)
    activate('receipts')
    const latest = book.history.at(-1)?.allocation
    if (latest) {
      selected.receipts = latest.receiptId
      selected.invoices = latest.invoiceId
    }
    render()
    $('transfer').close()
    $('result').textContent = 'Opened '+book.allocations.length+' allocations · '+usd(total(book.allocations))
    const first = book.history.length ? $('undo') : $('search-receipts')
    first.focus()
  } catch (error) {
    $('fileError').textContent = error.message
  }
}

phone.addEventListener('change',() => activate(active))
async function start() {
  source = await (await fetch('./ledger.json')).json()
  book = source
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) book = openBook(JSON.parse(saved),source)
    else persist(source)
  } catch {
    storageWarning = 'Local save unavailable'
  }
  const last = book.history.at(-1)?.allocation
  if (last) {
    selected.receipts = last.receiptId
    selected.invoices = last.invoiceId
  }
  sides.forEach(setupList)
  activate('receipts')
  render()
  $('desk').hidden = false
  showSelected()
}
start().catch(error => $('startup').textContent = 'Unable to open ledger.json. '+error.message)

