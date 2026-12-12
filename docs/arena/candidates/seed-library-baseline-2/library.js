const el = id => document.getElementById(id)
const qty = el('quantity')
const search = el('search')
const base = new URL('.',location.href).pathname + 'seed-library'
let seeds, active, ledger
const read = () => JSON.parse(localStorage.getItem(base) || '[]')
const given = (lot, history = ledger) => history.filter(h => h.id === lot.id).reduce((count,h) => count + h.quantity, 0)
const remaining = lot => lot.initialPackets - given(lot)
const title = lot => lot.variety + ' · ' + lot.crop
const label = (n, word) => n + ' ' + word + (n === 1 ? '' : 's')

function mount(lot, index) {
  const row = document.createElement('label')
  row.className = 'lot'
  row.innerHTML = '<input type="radio" name="lot"><span class="botanical" aria-hidden="true"></span><span><strong></strong><small></small></span><span class="given"></span><b></b>'
  const radio = row.querySelector('input')
  radio.value = lot.id
  radio.addEventListener('change', () => select(lot))
  row.querySelector('.botanical').innerHTML = illustration(index)
  row.querySelector('strong').textContent = lot.variety
  row.querySelector('small').textContent = lot.crop + ' · ' + lot.year + ' · ' + lot.id
  el('lots').append(row)
  lot.row = row
  lot.radio = radio
}
function select(lot) {
  const changed = active !== lot
  active = lot
  if (changed) qty.value = 1
  if (lot) {
    lot.radio.checked = true
    el('code').textContent = lot.id
    el('year').textContent = lot.year
    el('crop').textContent = lot.crop
    el('name').textContent = lot.variety
    el('portrait').innerHTML = illustration(seeds.indexOf(lot))
    sessionStorage.setItem(base + '/selection',lot.id)
  }
  document.querySelector('.details').hidden = !lot
  document.querySelector('form').hidden = !lot
  if (changed) el('failure').textContent = ''
  update()
}
function update() {
  let issued = 0, stock = 0
  for (const lot of seeds) {
    const number = given(lot), left = remaining(lot)
    issued += number
    stock += left
    lot.row.querySelector('.given').textContent = number
    lot.row.querySelector('b').textContent = left
    lot.radio.setAttribute('aria-label',title(lot) + ', ' + lot.year + ', ' + lot.id + ', ' + number + ' given, ' + left + ' left')
  }
  el('total').innerHTML = '<b>' + label(stock, 'packet') + ' left</b> &nbsp;·&nbsp; ' + issued + ' given'
  const last = ledger.at(-1)
  el('undo').disabled = !last
  el('recent').textContent = last ? 'Gave ' + last.quantity + ' × ' + seeds.find(l => l.id === last.id).variety : 'No handouts yet'
  if (!active) return
  const left = remaining(active)
  el('left').innerHTML = left ? '<b>' + left + '</b> of ' + active.initialPackets + ' packets left' : 'Out of stock'
  el('scale').innerHTML = Array.from({length:active.initialPackets},(_,i) => i < left ? '<i></i>' : '<i class="used"></i>').join('')
  qty.max = left
  qty.disabled = !left
  validate()
}
function validate() {
  const n = qty.valueAsNumber, limit = Number(qty.max)
  let problem = ''
  if (limit) {
    if (!Number.isInteger(n) || n < 1) problem = 'Enter a whole number of 1 or more.'
    else if (n > limit) problem = 'Only ' + label(limit,'packet') + ' left.'
  }
  el('problem').textContent = problem
  qty.setAttribute('aria-invalid',String(!!problem))
  el('minus').disabled = !limit || n <= 1
  el('plus').disabled = !limit || n >= limit
  el('give').disabled = !limit || !!problem
  return !el('give').disabled
}
function filter() {
  const words = search.value.toLowerCase().trim().split(/\s+/)
  el('clear').hidden = !search.value
  for (const lot of seeds) {
    const haystack = [lot.id,lot.crop,lot.variety,lot.year].join(' ').toLowerCase()
    lot.row.hidden = !words.every(word => haystack.includes(word))
  }
  const first = seeds.find(l => !l.row.hidden)
  el('empty').hidden = !!first
  if (!active || active.row.hidden) select(first)
}
function clearSearch() {
  search.value = ''
  filter()
  search.focus()
}

function save(undo) {
  const next = read()
  const returned = undo && next.at(-1)
  if (undo) {
    next.pop()
  } else {
    if (!active || !validate()) return
    const quantity = qty.valueAsNumber
    if (quantity > active.initialPackets - given(active,next)) {
      ledger = next
      update()
      return
    }
    next.push({id:active.id, quantity})
  }
  try {
    localStorage.setItem(base, JSON.stringify(next))
  } catch {
    el('failure').textContent = 'Could not save. Free up browser storage and try again.'
    return
  }
  ledger = next
  el('failure').textContent = ''
  if (!undo) qty.value = 1
  update()
  if (returned && !next.length) el('recent').textContent = 'Returned ' + returned.quantity + ' × ' + seeds.find(l => l.id === returned.id).variety
}

function download() {
  const rows = [['ID','Crop','Variety','Year','Initial packets','Given packets','Remaining packets']]
  for (const lot of seeds) {
    rows.push([lot.id,lot.crop,lot.variety,lot.year,lot.initialPackets,given(lot),remaining(lot)])
  }
  const quote = value => '"' + String(value).replaceAll('"','""') + '"'
  const csv = rows.map(row => row.map(quote).join(',')).join('\r\n') + '\r\n'
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
  link.download = 'seed-inventory.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
}
async function start() {
  seeds = await fetch('./lots.json').then(response => response.json())
  ledger = read()
  seeds.forEach(mount)
  select(seeds.find(l => l.id === sessionStorage.getItem(base+'/selection')) || seeds[0])
  active.row.scrollIntoView({block:'nearest'})
  search.addEventListener('input',filter)
  filter()
  el('clear').onclick = el('showAll').onclick = clearSearch
  qty.oninput = validate
  qty.onfocus = () => qty.select()
  el('minus').onclick = () => {qty.stepDown();validate()}
  el('plus').onclick = () => {qty.stepUp();validate()}
  document.querySelector('form').onsubmit = e => {e.preventDefault();save(false)}
  el('undo').onclick = () => save(true)
  el('csv').onclick = download
  window.addEventListener('storage', e => {
    if (e.key === base) {ledger = read();update()}
  })
}
start().catch(() => {el('failure').textContent = 'Could not open inventory. Reload to try again.'})
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js')

