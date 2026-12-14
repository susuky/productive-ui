import {openLedger, readAmount} from './ledger.js'

const $ = selector => document.querySelector(selector)
const $$ = selector => document.querySelectorAll(selector)
const mobile = matchMedia('(max-width:960px)')
const titles = {receipt:'Receipts', invoice:'Invoices'}
const balanceNames = {receipt:'Available', invoice:'Owed'}
const kinds = Object.keys(titles)
const columns = {receipt:$('#receipt'), invoice:$('#invoice')}
const chosen = {receipt:null, invoice:null}
const storageKey = 'tandem:STUDIO-0327:' + location.pathname.replace(/index\.html$/, '')
const form = $('#match')
const input = $('#amount')
const editor = $('#editor')
const review = $('#allocations')
const toast = $('#toast')
const usd = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'})
const calendar = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const money = cents => usd.format(cents / 100)
const decimal = cents => (cents / 100).toFixed(2)
const normalize = value => value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths = {
  bank:'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM2 9a4 4 0 0 0 4-4m12 0a4 4 0 0 0 4 4M2 15a4 4 0 0 1 4 4m12 0a4 4 0 0 1 4-4M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  invoice:'M5 3l3 1.5L12 3l4 1.5L19 3v18l-3-1.5-4 1.5-4-1.5L5 21ZM9 9h6m-6 5h5',
  folder:'M3 17V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v1M3 19l3-8h16l-3 9H4Z',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
  sheet:'M5 3h10l4 4v14H5ZM14 3v5h5M8 12h8m-8 4h8m-4-4v4',
  check:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9ZM8 12l3 3 5-6',
  tick:'m5 12 4 4 10-10',
  undo:'M4 10h10a6 6 0 1 1 0 12h-2M9 5l-5 5 5 5',
  history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2',
  close:'M6 6l12 12M6 18 18 6',
  chevron:'m6 9 6 6 6-6',
  right:'m9 6 6 6-6 6',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 5.5 5.5',
  filter:'M3 6h5m4 0h9M3 17h10m4 0h4M8 4h4v4H8Zm5 11h4v4h-4Z',
  link:'M9.5 14.5a5 5 0 0 0 7.1 0l3.7-3.7a5 5 0 0 0-7.1-7.1l-2.1 2.1m3.4 3.7a5 5 0 0 0-7.1 0l-3.7 3.7a5 5 0 1 0 7.1 7.1l2.1-2.1',
  trash:'M3 6h18m-12 0V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  plus:'M5 12h14M12 5v14'
}
const icon = (name, cls='') => `<svg class="${cls}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const symbol = kind => kind === 'receipt' ? 'bank' : 'invoice'
$$('[data-i]').forEach(el => el.outerHTML = icon(el.dataset.i,el.className))
$('.logo svg').classList.add('mark')
let source, ledger, fileToOpen, toastTimer
let currentTab = 'receipt'
let saved = true
const rows = kind => ledger.data[kind + 's']
const find = (kind,id) => rows(kind).find(row => row.id === id)
const remaining = item => ledger.balance.get(item.id)
const status = item => remaining(item) === 0 ? 'full' : remaining(item) === item.amountCents ? 'unmatched' : 'partial'
const both = () => chosen.receipt && chosen.invoice
const limit = () => both() ? Math.min(remaining(chosen.receipt),remaining(chosen.invoice)) : 0
const total = list => list.reduce((sum,row) => sum + row.amountCents,0)

function showMessage(text) {
  clearTimeout(toastTimer)
  toast.hidden = false
  toast.textContent = text
  toastTimer = setTimeout(() => toast.hidden = true, 3200)
}
function notice(text) {
  $('#notice').textContent = text
  $('#notice').hidden = !text
}
function saveLocal() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(ledger.data))
    saved = true
    notice('')
  } catch {
    saved = false
    notice('Local storage is unavailable. Save JSON to keep your changes.')
  }
  $('.saved').hidden = !saved
}

function createColumn(kind) {
  const column = columns[kind]
  const title = titles[kind]
  column.innerHTML = `
    <div class="heading">
      ${icon(symbol(kind))}<h2>${title}</h2><span class="counter"></span>
      <span class="balanceTitle">${balanceNames[kind]}</span>
    </div>
    <div class="filters">
      <label class="search">${icon('search')}<input type="search" aria-label="Search ${title.toLowerCase()}" placeholder="Search ${title.toLowerCase()}" autocomplete="off" spellcheck="false"></label>
      <div class="filter">${icon('filter')}
        <select aria-label="Filter ${title.toLowerCase()} by status">
          <option value="all">All statuses</option>
          <option value="unmatched">Unmatched</option>
          <option value="partial">Partial</option>
          <option value="full">Full</option>
        </select>${icon('chevron')}
      </div>
    </div>
    <div class="items"></div>`
  const search = column.querySelector('input')
  const filter = column.querySelector('select')
  const items = column.querySelector('.items')
  function updateFilter() {
    showColumn(kind)
    items.scrollTop = 0
  }
  search.addEventListener('input', updateFilter)
  search.addEventListener('keydown', event => {
    if (['Enter','ArrowDown'].includes(event.key)) {
      event.preventDefault()
      items.querySelector('button')?.focus()
    }
  })
  filter.addEventListener('change', updateFilter)
  items.addEventListener('keydown', event => {
    if (['ArrowDown','ArrowUp','Home','End'].includes(event.key) && event.target.matches('.entry')) {
      event.preventDefault()
      const next = {ArrowDown:event.target.nextElementSibling,ArrowUp:event.target.previousElementSibling,Home:items.firstElementChild,End:items.lastElementChild}
      next[event.key]?.focus()
    }
  })
  items.addEventListener('click', event => {
    if (event.target.closest('[data-reset]')) {
      resetColumn(kind)
      updateFilter()
      search.focus()
      return
    }
    const row = event.target.closest('.entry')
    if (!row) return
    const item = find(kind,row.dataset.id)
    if (!remaining(item)) {
      openAllocations(item.id)
      return
    }
    pick(kind,item)
  })
}
function resetColumn(kind) {
  columns[kind].querySelector('input').value = ''
  columns[kind].querySelector('select').value = 'all'
}

function showColumn(kind) {
  const column = columns[kind]
  const receipt = kind === 'receipt'
  const term = normalize(column.querySelector('input').value).trim().split(/\s+/)
  const filter = column.querySelector('select').value
  column.querySelector('.filter').classList.toggle('applied', filter !== 'all')
  const matches = rows(kind).filter(row => {
    if (filter !== 'all' && filter !== status(row)) return false
    const text = normalize([...Object.values(row),money(remaining(row)),money(row.amountCents),calendar.format(new Date(row.received || row.due))].join(' '))
    return term.every(part => text.includes(part))
  })
  column.querySelector('.counter').textContent = matches.length
  $('#'+kind+'TabCount').textContent = matches.length
  const items = column.querySelector('.items')
  items.innerHTML = matches.map(item => {
    const current = status(item)
    const isChosen = chosen[kind]?.id === item.id
    const date = calendar.format(new Date(item.received || item.due))
    const desc = receipt ? item.reference.split('\n')[0] : item.project
    const full = current === 'full'
    const remainder = money(remaining(item))
    const original = money(item.amountCents)
    const detail = [item.id, item.payer || item.client, desc, `${remainder} ${balanceNames[kind].toLowerCase()}`, current === 'full' ? 'Fully allocated. View allocations' : current].join(', ')
    return `<button class="entry ${current}" data-id="${item.id}" aria-label="${escape(detail)}"
      ${full ? 'aria-haspopup="dialog"' : `aria-pressed="${isChosen}"`} title="${escape(item.reference || item.note)}">
      <span class="dot">${isChosen || full ? icon('tick') : ''}</span>
      <span class="record">
        <span class="name">${escape(item.payer || item.client)}</span>
        <span class="description">${escape(desc)}</span>
        <span class="meta"><span>${item.id}</span><span class="divider"></span>${receipt ? '' : 'Due '}${date}</span>
      </span>
      <span class="figures">
        <span class="balance">${remainder}</span>
        ${current === 'unmatched' ? `<span class="original mobile">${balanceNames[kind]}</span>` :
          `<span class="original">of ${original}</span><span class="state ${current}">${full ? 'Fully allocated' : 'Partial'}</span>`}
      </span>
    </button>`
  }).join('') || `<div class="noResults"><b>No matching ${titles[kind].toLowerCase()}</b><button data-reset>Clear filters</button></div>`
}
function showSummary() {
  const allocated = total(ledger.data.allocations)
  const invoices = total(rows('invoice'))
  const payments = total(rows('receipt'))
  const percentage = allocated / invoices * 100
  const progress = percentage > 0 && percentage < 0.1 ? '<0.1' : Math.floor(percentage * 10) / 10
  const content = `
    <div class="sumLine title"><h2>Ledger summary</h2><span>${escape(progress)}% paid</span></div>
    <div class="sumLine"><span>Allocated</span><b>${money(allocated)}</b></div>
    <div class="track"><span style="width:${percentage}%"></span></div>
    <div class="sumLine"><span>Receipts available</span><b>${money(payments - allocated)}</b></div>
    <div class="sumLine"><span>Invoices owed</span><b>${money(invoices - allocated)}</b></div>`
  $('#totals').innerHTML = content
  $('#mobileTotals').innerHTML = content
}


function switchTab(kind) {
  currentTab = kind
  showDock()
  for (const name of kinds) {
    columns[name].classList.toggle('active', name === kind)
    $(`[data-tab="${name}"]`).setAttribute('aria-pressed',String(name === kind))
  }
}
function moveTo(kind) {
  if (editor.open) editor.close()
  switchTab(kind)
  if (!mobile.matches) columns[kind].querySelector('input').select()
}
function fitEditor() {
  if (mobile.matches) editor.append(form)
  else {
    if (editor.open) editor.close()
    $('#desk').prepend(form)
  }
}
function editAmount() {
  if (mobile.matches) {
    if (!editor.open) editor.showModal()
  } else {
    input.focus()
    input.select()
  }
}
function pick(kind,item) {
  const other = kind === 'receipt' ? 'invoice' : 'receipt'
  chosen[kind] = chosen[kind]?.id === item.id ? null : item
  showColumn(kind)
  showForm()
  if (both()) editAmount()
  else if (chosen[kind]) moveTo(other)
  else if (!mobile.matches) columns[kind].querySelector(`[data-id="${item.id}"]`)?.focus()
}

function showForm() {
  for (const kind of kinds) {
    const item = chosen[kind]
    const endpoint = $('#'+kind+'End')
    endpoint.classList.toggle('chosen',Boolean(item))
    if (item) {
      const name = kind === 'receipt' ? item.payer : item.client
      const description = kind === 'receipt' ? item.reference.split('\n')[0] : item.project
      const subtitle = `${item.id} · ${description}`
      endpoint.innerHTML = `${icon(symbol(kind))}<span class="endpointInfo"><strong>${escape(name)}</strong><small>${escape(subtitle)}</small></span>
        <span class="endpointSum"><b>${money(remaining(item))}</b><small>${balanceNames[kind].toLowerCase()}</small></span>${icon('right')}`
      endpoint.setAttribute('aria-label',`Change ${kind}, ${name}, ${subtitle}, ${money(remaining(item))} ${balanceNames[kind].toLowerCase()}`)
    } else {
      const label = kind === 'receipt' ? 'Select a receipt' : 'Select an invoice'
      endpoint.setAttribute('aria-label',label)
      endpoint.innerHTML = `${icon(symbol(kind))}<span>${label}</span>${icon('plus')}`
    }
  }
  $('#max').disabled = !both()
  $('#max').textContent = both() ? 'Use max ' + money(limit()) : 'Use max'
  $('#allocate').disabled = !both()
  showDock()
  validation(false)
}
function showDock() {
  $('#dock').hidden = !chosen.receipt && !chosen.invoice
  if (!$('#dock').hidden) {
    const item = chosen.receipt || chosen.invoice
    const dest = chosen[currentTab] ? (currentTab === 'receipt' ? 'Pick invoice' : 'Pick receipt') : (currentTab === 'receipt' ? 'Change invoice' : 'Change receipt')
    const trail = both() ? `${chosen.receipt.id}${icon('arrow')}${chosen.invoice.id}` : `${item.id} · ${money(remaining(item))}`
    $('#continue').innerHTML = `<span class="trail">${trail}</span><span class="next">${both() ? 'Allocate' : dest}${icon('right')}</span>`
  }
}

function validation(submitting) {
  const amount = readAmount(input.value)
  const feedback = $('#feedback')
  let message = ''
  if (!both()) {
    if (submitting) message = chosen.receipt ? 'Select an invoice.' : 'Select a receipt.'
  } else if (!amount && (submitting || input.value)) {
    message = 'Enter a positive amount in dollars with up to two decimal places.'
  } else if (amount > limit()) {
    const lower = remaining(chosen.receipt) <= remaining(chosen.invoice) ? 'receipt' : 'invoice'
    const reason = lower === 'receipt' ? 'available on' : 'owed on'
    message = `Only ${money(limit())} is ${reason} ${chosen[lower].id}.`
  }
  feedback.classList.toggle('error',Boolean(message))
  input.setAttribute('aria-invalid',String(Boolean(message)))
  if (message) feedback.textContent = message
  else if (both() && amount) {
    feedback.textContent = `After allocation · ${money(remaining(chosen.receipt) - amount)} available, ${money(remaining(chosen.invoice) - amount)} owed`
  } else feedback.textContent = ''
  return message || !both() ? null : amount
}

function render() {
  const last = ledger.last
  for (const button of $$('[data-action="undo"]')) {
    button.disabled = !last
    button.title = last ? `Undo ${last.type === 'allocate' ? 'allocation' : 'removal'} of ${money(last.allocation.amountCents)} · ${last.allocation.receiptId} → ${last.allocation.invoiceId}` : 'No actions to undo'
  }
  $('#allocationCount').textContent = ledger.data.allocations.length
  for (const kind of kinds) {
    if (chosen[kind] && !remaining(chosen[kind])) chosen[kind] = null
    showColumn(kind)
  }
  showSummary()
  showForm()
  if (review.open) renderEntries()
}

function apply(event) {
  ledger.record(event)
  input.value = ''
  saveLocal()
  render()
}

form.addEventListener('submit', event => {
  event.preventDefault()
  const amountCents = validation(true)
  if (!amountCents) {
    input.focus()
    return
  }
  const receiptId = chosen.receipt.id
  const invoiceId = chosen.invoice.id
  if (editor.open) editor.close()
  apply({type:'allocate', receiptId, invoiceId, amountCents})
  showMessage(`${money(amountCents)} allocated · ${receiptId} → ${invoiceId}`)
  if (both()) {
    if (!mobile.matches) input.focus()
  } else {
    moveTo(chosen.receipt ? 'invoice' : 'receipt')
  }
})
input.addEventListener('input', () => validation(false))
$('#max').addEventListener('click', () => {
  if (!both()) return
  input.value = decimal(limit())
  validation(false)
  if (!mobile.matches) input.focus()
})
$('#continue').addEventListener('click', () => {
  if (both()) editAmount()
  else moveTo(currentTab === 'receipt' ? 'invoice' : 'receipt')
})
function undo() {
  const last = ledger.last
  if (!last) return
  const {receiptId, invoiceId, amountCents} = last.allocation
  apply({type:'undo'})
  const verb = last.type === 'allocate' ? 'Undid allocation' : 'Restored allocation'
  if (!review.open) showMessage(`${verb} · ${money(amountCents)} · ${receiptId} → ${invoiceId}`)
}

function renderEntries() {
  const allocations = [...ledger.data.allocations].reverse()
  $('#allocHeading').textContent = `Allocations (${allocations.length})`
  $('#entries').innerHTML = allocations.map(record => {
    const {receiptId, invoiceId, amountCents, id} = record
    const receipt = find('receipt',receiptId)
    const invoice = find('invoice',invoiceId)
    const label = `Remove ${money(amountCents)} from ${receiptId} to ${invoiceId}`
    const party = receipt.payer === invoice.client ? invoice.client : `${receipt.payer} → ${invoice.client}`
    return `<div class="allocation" data-receipt="${receiptId}" data-invoice="${invoiceId}">
      <div class="details">
        <b>${receiptId} → ${invoiceId}</b>
        <span>${escape(party)}</span>
        <span>${escape(invoice.project)}</span>
      </div>
      <strong>${money(amountCents)}</strong>
      <button class="remove icon" aria-label="${label}" title="${label}" data-remove="${id}">${icon('trash')}</button>
    </div>`
  }).join('') || '<div class="noResults"><b>No allocations yet</b><button data-action="close">Return to matching</button></div>'
}
function openAllocations(id) {
  renderEntries()
  review.showModal()
  if (id) {
    const linked = $('#entries').querySelector(`[data-receipt="${id}"],[data-invoice="${id}"]`)
    linked?.scrollIntoView({block:'nearest'})
    $$('#entries .allocation').forEach(entry => {
      if (entry.dataset.receipt === id || entry.dataset.invoice === id) entry.classList.add('highlight')
    })
  } else $('.reviewBody').scrollTop = 0
}
$('#entries').addEventListener('click',event => {
  const button = event.target.closest('[data-remove]')
  if (!button) return
  const id = Number(button.dataset.remove)
  apply({type:'remove',allocationId:id})
  $('#allocations [data-action="undo"]').focus()
})

function download(type) {
  const json = type === 'save'
  const text = json ? JSON.stringify(ledger.data, null, 2) :
    ['receiptId,invoiceId,amountCents', ...ledger.data.allocations.map(item => `${item.receiptId},${item.invoiceId},${item.amountCents}`)].join('\r\n') + '\r\n'
  const file = new Blob([text],{type:json ? 'application/json' : 'text/csv;charset=utf-8'})
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `${ledger.data.ledgerId}-${json ? 'workspace.json' : 'allocations.csv'}`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
}
function replaceLedger() {
  ledger = fileToOpen
  fileToOpen = null
  chosen.receipt = chosen.invoice = null
  input.value = ''
  for (const kind of kinds) {
    resetColumn(kind)
    columns[kind].querySelector('.items').scrollTop = 0
  }
  switchTab('receipt')
  saveLocal()
  render()
  showMessage(`Workspace opened · ${ledger.data.allocations.length} allocations`)
}

$('#file').addEventListener('change', async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  try {
    fileToOpen = openLedger(source, JSON.parse(await file.text()))
  } catch {
    fileToOpen = null
    showMessage('Could not open this file. Choose a valid March studio workspace JSON.')
    return
  }
  if (ledger.data.history.length || chosen.receipt || chosen.invoice || input.value) {
    $('#replaceText').textContent = `Opening ${file.name} (${fileToOpen.data.allocations.length} allocations) will replace the current workspace and its local history.`
    $('#replace').showModal()
  } else replaceLedger()
})

for (const type of ['pointerdown','keydown']) {
  document.addEventListener(type, () => { toast.hidden = true },true)
}
document.addEventListener('click',event => {
  const button = event.target.closest('button')
  if (!button || button.disabled) return
  if (button.dataset.tab) {
    switchTab(button.dataset.tab)
    return
  }
  if (button.dataset.choose) {
    moveTo(button.dataset.choose)
    return
  }
  if ($('#files').open && button.dataset.action !== 'close') $('#files').close()
  switch (button.dataset.action) {
    case 'files': $('#files').showModal(); break
    case 'undo': undo(); break
    case 'open': $('#file').click(); break
    case 'save':
    case 'csv': download(button.dataset.action); break
    case 'allocations': openAllocations(); break
    case 'replace': $('#replace').close(); replaceLedger(); break
    case 'close': button.closest('dialog')?.close(); break
  }
})
document.addEventListener('keydown',event => {
  if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z' &&
      !event.target.closest('input,select') && !$('dialog[open]:not(#allocations)')) {
    event.preventDefault()
    undo()
  }
})
for (const dialog of $$('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
}
mobile.addEventListener('change',fitEditor)

async function start() {
  source = await fetch('ledger.json').then(response => response.json())
  let local
  try { local = localStorage.getItem(storageKey) } catch {}
  ledger = openLedger(source,local ? JSON.parse(local) : source)
  $('h1').textContent = ledger.data.title
  document.title = ledger.data.title + ' · Tandem'
  for (const kind of kinds) createColumn(kind)
  fitEditor()
  if (!local) saveLocal()
  render()
}
start().catch(() => notice('Could not load the ledger. Open a saved workspace JSON to resume.'))

