const $ = selector => document.querySelector(selector)
const key = 'seed-library:' + new URL('.',location.href).pathname
const input = $('#quantity')
const colours = ['#f2d3ac','#f4c6a4','#d8e4ae','#f0dd98','#e7dbb6','#edcfd1']
const nameOf = lot => lot.crop + ' ' + lot.variety
const packets = n => n === 1 ? '1 packet' : n + ' packets'
const ledger = () => JSON.parse(localStorage.getItem(key) || '[]')
const drafts = {}
let lots, current, log, filtered

function refresh() {
  log = ledger()
  for (const lot of lots) {
    lot.given = log.reduce((n,item)=> n + (item.id === lot.id ? item.qty : 0), 0)
    lot.left = lot.initialPackets - lot.given
  }
}
function message(text = '') {
  $('#error').textContent = text
  input.setAttribute('aria-invalid', String(!!text))
}
function controls() {
  const left = current?.left || 0
  const qty = Number(input.value)
  $('#less').disabled = !left || qty <= 1
  $('#more').disabled = !left || qty >= left
  input.disabled = !left
  $('#give').disabled = !left
  $('#give').textContent = current && !left ? 'Out of stock' : 'Give packets'
}

function draw(note) {
  let totalLeft = 0, totalGiven = 0
  for (const lot of lots) {
    const row = document.getElementById(lot.id)
    row.hidden = !filtered.includes(lot)
    row.querySelector('input').checked = lot === current
    row.querySelector('.given').textContent = lot.given
    row.querySelector('.left').textContent = lot.left
    row.querySelector('input').setAttribute('aria-label',`${nameOf(lot)}, ${lot.id}, ${lot.year}, ${lot.given} given, ${lot.left} left`)
    totalGiven += lot.given
    totalLeft += lot.left
  }
  $('#all-left').textContent = totalLeft
  $('#all-given').textContent = totalGiven
  $('#count').textContent = filtered.length + (filtered.length === 1 ? ' seed lot' : ' seed lots')
  $('#empty').hidden = !!current
  $('form').hidden = $('#ticket').hidden = !current
  if (current) {
    $('#id').textContent = current.id
    $('#year').textContent = current.year
    $('#ticket').style.setProperty('--paper', current.tint)
    $('#picture').innerHTML = current.art
    $('.crop').textContent = current.crop
    $('#variety').textContent = current.variety
    $('#variety').lang = current.id === 'LOT-06' ? 'zh-Hant' : 'en'
    $('#remaining').textContent = current.left
    $('#initial').textContent = current.initialPackets
    const value = drafts[current.id] ?? '1'
    if (input.value !== value) input.value = value
    controls()
  }
  const last = log.at(-1)
  const description = last && last.qty + ' × ' + lots.find(lot => lot.id === last.id).variety
  $('#undo').disabled = !last
  $('#undo').setAttribute('aria-label','Undo last handout' + (last ? ', '+description : ''))
  $('#latest').textContent = note || (last ? 'Last given · '+description : 'No handouts yet')
}
function search() {
  const terms = $('#search').value.toLowerCase().trim().split(/\s+/)
  filtered = lots.filter(lot => terms.every(t => lot.lookup.includes(t)))
  $('#clear').hidden = !$('#search').value
  if (!filtered.includes(current)) current = filtered[0]
  message()
  draw()
}
function change(action) {
  refresh()
  let note
  if (action === 'undo') {
    if (!log.length) return draw()
    const last = log.pop()
    const lot = lots.find(x => x.id === last.id)
    note = 'Returned ' + last.qty + ' × ' + lot.variety
  } else {
    if (!current) return
    const qty = Number(input.value)
    if (!/^\d+$/.test(input.value.trim()) || qty < 1) {
      message('Enter a whole number of 1 or more.')
      return input.focus()
    }
    if (qty > current.left) {
      draw()
      message('Only ' + packets(current.left) + ' left.')
      return input.focus()
    }
    log.push({id:current.id, qty})
  }
  try {
    localStorage.setItem(key,JSON.stringify(log))
  } catch {
    refresh()
    draw('Could not save. Enable storage and retry.')
    return
  }
  if (action === 'give') delete drafts[current.id]
  message()
  refresh()
  draw(note)
}
function download() {
  refresh()
  const rows = [['ID','Crop','Variety','Year','Initial packets','Given packets','Remaining packets'],
    ...lots.map(l=>[l.id,l.crop,l.variety,l.year,l.initialPackets,l.given,l.left])]
  const csv = rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
  link.download = 'seed-library.csv'
  link.click()
  setTimeout(()=> URL.revokeObjectURL(link.href),1000)
}
async function init() {
  $('#retry').hidden = true
  try {
    const res = await fetch('./lots.json')
    if (!res.ok) throw new Error()
    lots = await res.json()
    refresh()
  } catch {
    $('#loading').textContent = 'Unable to open inventory. Check the connection and site storage.'
    $('#retry').hidden = false
    return
  }
  lots.forEach((lot,i)=>{
    lot.tint = colours[i]
    lot.art = specimen(lot.id)
    lot.lookup = [nameOf(lot),lot.id,lot.year].join(' ').toLowerCase()
    const row = document.createElement('label')
    row.className = 'row'
    row.id = lot.id
    row.innerHTML = `<input type="radio" name="lot" value="${lot.id}">
      <span class="mini" style="--paper:${lot.tint}">${lot.art}</span>
      <span class="name"><strong lang="${i === 5 ? 'zh-Hant' : 'en'}">${lot.variety}</strong><span>${lot.crop} · ${lot.year}<span class="lot-id"> · ${lot.id}</span></span></span>
      <span class="given"></span><strong class="left"></strong>`
    row.querySelector('input').onchange=()=>{current=lot; message();draw()}
    $('#lots').append(row)
  })
  current = lots.find(l=>l.id === log.at(-1)?.id) || lots[0]
  $('#search').oninput = search
  $('#clear').onclick = ()=>{ $('#search').value = ''; search(); $('#search').focus() }
  input.oninput = ()=>{drafts[current.id] = input.value; message();controls()}
  $('#less').onclick = ()=>{input.value = Math.max(1,(parseInt(input.value)||2)-1); input.oninput()}
  $('#more').onclick = ()=>{input.value = Math.min(current.left,Math.max(1,(parseInt(input.value)||0)+1)); input.oninput()}
  $('form').onsubmit = e=>{e.preventDefault(); change('give')}
  $('#undo').onclick = ()=>change('undo')
  $('#export').onclick = download
  $('#export').disabled = false
  $('#loading').hidden = true
  $('main').hidden = false
  search()
  window.addEventListener('storage',e=>{if (!e.key || e.key === key) {refresh();message();draw()}})
}
$('#retry').onclick = init
init()
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js')

