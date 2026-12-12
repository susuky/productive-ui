const $ = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const storageKey = 'maple-hall-supper.plan.v1'
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let plan, historyStack, selection, noticeTimer

function announce(message, persistent = false) {
  clearTimeout(noticeTimer)
  $('status').textContent = message
  if (!persistent) noticeTimer = setTimeout(() => $('status').textContent = '', 3600)
}
const guestAt = place => plan.guests.find(g => g.place === place)
const guestById = id => plan.guests.find(g => g.id === id)
const tableAt = place => plan.tables.find(t => t.places.includes(place))
const aisle = place => plan.aislePlaces.includes(place)
const waiting = () => plan.guests.filter(g => g.place === null)
const empties = () => plan.tables.flatMap(t => t.places).filter(p => !guestAt(p))
const name = g => `${g.name}, ${g.party}`
const displayName = g => plan.guests.some(o => o !== g && o.name === g.name) ? g.name+' ('+g.party+')' : g.name
const label = p => `${tableAt(p).name} ${p}${aisle(p) ? ', aisle' : ''}`
const mark = g => g.needsAisle ? '<span class="need">Needs aisle</span>' : ''
const person = g => `<span class="identity"><strong>${esc(g.name)}</strong><span class="party">${esc(g.party)}</span></span>`
const placeName = p => `<span class="place">${esc(p)}${aisle(p) ? '<span>Aisle</span>' : ''}</span>`

function render() {
  document.title = plan.event
  $('event').textContent = plan.event
  $('date').textContent = new Date(plan.date+'T12:00:00Z').toLocaleDateString('en-US',
    {weekday:'long', year:'numeric', month:'long', day:'numeric', timeZone:'UTC'})
  $('revert').disabled = !historyStack.length
  $('save').disabled = $('open').disabled = false
  const queue = waiting()
  $('number').textContent = queue.length
  $('list').innerHTML = queue.map(g => `
    <button class="ticket" data-guest="${esc(g.id)}" aria-label="${esc(name(g))}, waiting${g.needsAisle ? ', needs aisle' : ''}">
    ${person(g)}${mark(g)}${icon('next')}</button>`).join('') ||
    '<div class="done">'+icon('check')+'Everyone is seated</div>'
  $('count').innerHTML = `${plan.guests.length - queue.length} seated <span>${empties().length} empty</span>`
  $('floor').innerHTML = plan.tables.map((table,i) => `
    <article aria-label="${esc(table.name)} table" class="cloth color${i%3}">
      <h3><img src="./table-${i%3}.svg" alt="">${esc(table.name)}</h3>
      ${table.places.map(p => {
        const g = guestAt(p)
        const text = g ? name(g)+(g.needsAisle?', needs aisle':'') : 'Empty'
        return `<button class="seat ${g?'':'empty'}" data-place="${esc(p)}" aria-label="${esc(label(p)+', '+text)}">
          <span class="line">${placeName(p)}${g ? mark(g) : ''}</span>
          ${g ? person(g) : '<span class="vacancy">'+icon('plus')+'Empty</span>'}
        </button>`
      }).join('')}
    </article>`).join('')
}
function remember(message) {
  render()
  try {
    localStorage.setItem(storageKey, JSON.stringify({plan,historyStack}))
    announce(message)
  } catch {
    announce('Browser storage unavailable. Download the plan to keep your changes.', true)
  }
}
function commit(next, message) {
  historyStack.push(plan)
  plan = next
  remember(message)
}
function unavailable(g, p) {
  const other = guestAt(p)
  if (g.place === p) return 'Already seated here'
  if (other && !g.place) return 'Choose an empty place'
  if (g.needsAisle && !aisle(p)) return g.name+' needs an aisle place'
  if (other?.needsAisle && !aisle(g.place)) return other.name+' needs an aisle place'
  return ''
}
function focusSeat(p) {
  const btn = [...document.querySelectorAll('.seat')].find(el => el.dataset.place === p)
  btn?.focus({preventScroll:true})
  btn?.scrollIntoView({block:'nearest'})
  btn?.classList.add('changed')
  setTimeout(() => btn?.classList.remove('changed'),2200)
}
function move(g, p) {
  if (p && unavailable(g,p)) return
  const other = p ? guestAt(p) : null
  const message = !p ? displayName(g)+' moved to waiting' :
    other ? `${displayName(g)} and ${displayName(other)} swapped places` :
    `${displayName(g)} seated at ${label(p)}`
  const guests = plan.guests.map(item => {
    if (item === g) return {...item,place:p}
    if (item === other) return {...item,place:g.place}
    return item
  })
  dialog.close()
  commit({...plan,guests}, message)
  focusSeat(p || g.place)
}
function targetButton(g,p,kind) {
  const reason = unavailable(g,p)
  const other = guestAt(p)
  const caption = kind === 'guest' ? person(g) :
    other ? person(other) : `<strong>${esc(tableAt(p).name)}</strong>`
  const tag = kind === 'guest' ? g.place : p
  const from = tag ? placeName(tag) : mark(g)
  const action = kind === 'guest' ? 'Seat '+name(g)+' at '+label(p)+(g.place?' from '+g.place:'') :
    other ? 'Swap with '+name(other)+' at '+label(p) : 'Seat at '+label(p)
  const btn = document.createElement('button')
  btn.className = 'choice'
  btn.disabled = !!reason
  btn.setAttribute('aria-label', action+(reason ? '. Unavailable. '+reason : ''))
  btn.innerHTML = `<span class="option">${caption}${reason ? '<span class="reason">'+esc(reason)+'</span>' : ''}</span>${from}${reason ? '' : icon('next')}`
  btn.onclick = () => move(g,p)
  return btn
}
function showChoices(mode) {
  const {guest,place} = selection
  const targets = $('targets')
  let items, emptyText
  if (guest) {
    const places = mode === 'swap' ? plan.guests.filter(g => g.place && g !== guest).map(g => g.place) : empties()
    items = places.map(p => targetButton(guest,p,'place'))
    emptyText = mode === 'swap' ? 'No other seated guests.' : 'All places are taken.'
  } else {
    items = plan.guests.filter(g => (mode === 'waiting') === (g.place === null)).map(g => targetButton(g,place,'guest'))
    emptyText = mode === 'waiting' ? 'Everyone is seated.' : 'No one is seated yet.'
  }
  targets.replaceChildren(...items)
  if (!items.length) targets.textContent = emptyText
  else if (!items.some(btn => !btn.disabled)) {
    const info = document.createElement('p')
    info.className = 'info'
    info.textContent = guest ? (mode === 'swap' ? 'No compatible swaps.' : 'All aisle places are taken. Move a guest from an aisle place first.') : 'Choose an aisle place for these guests.'
    targets.prepend(info)
  }
  targets.tabIndex = items.length && items.every(b => b.disabled) ? 0 : -1
  targets.scrollTop = 0
  for (const b of $('modes').children) if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', b.dataset.mode === mode)
}
function choose(guest,place) {
  selection = {guest,place}
  $('status').textContent = ''
  const detail = guest ? `
    <h2 id="title">${esc(guest.name)}</h2>
    <div class="context">${esc(guest.party)} <span>${guest.place ? esc(label(guest.place)) : 'Waiting'}</span> ${mark(guest)}</div>
    ${guest.note ? '<p class="note">'+esc(guest.note)+'</p>' : ''}` :
    `<h2 id="title">${esc(tableAt(place).name)} ${placeName(place)}</h2><p>Choose a guest for this empty place.</p>`
  $('who').innerHTML = detail
  const modes = guest ? [['move','Move guest'],['swap','Swap places']] : [['waiting','Waiting'],['seated','Seated']]
  $('modes').replaceChildren()
  if (guest && !guest.place) $('modes').innerHTML = '<strong>Choose an empty place</strong>'
  else for (const [mode, title] of modes) {
    const b = document.createElement('button')
    b.dataset.mode = mode
    b.textContent = title
    b.onclick = () => showChoices(mode)
    $('modes').append(b)
  }
  $('bottom').innerHTML = guest?.place ? '<button>'+icon('wait')+'Move to waiting</button>' : ''
  if ($('bottom').firstChild) $('bottom').firstChild.onclick = () => move(guest,null)
  showChoices(!guest && !waiting().length ? 'seated' : modes[0][0])
  dialog.showModal()
  dialog.querySelector('.inside').scrollTop = 0
}
document.querySelector('main').onclick = e => {
  const b = e.target.closest('button')
  if (!b) return
  const {place,guest} = b.dataset
  choose(guest ? guestById(guest) : guestAt(place),place)
}
$('close').onclick = () => dialog.close()
dialog.onclick = e => { if(e.target === dialog) dialog.close() }
$('revert').onclick = () => {
  if (!historyStack.length) return
  plan = historyStack.pop()
  remember('Last change undone')
  if ($('revert').disabled) $('open').focus({preventScroll:true})
}
$('save').onclick = () => {
  const link = document.createElement('a')
  link.download = 'maple-hall-supper.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(plan,null,2)+'\n'],{type:'application/json'}))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
}
$('open').onclick = () => $('file').click()

function valid(data) {
  const string = v => typeof v === 'string' && v.trim()
  const unique = list => new Set(list).size === list.length
  if (!string(data.eventId) || !string(data.event) || !string(data.date) ||
      Number.isNaN(Date.parse(data.date+'T12:00:00Z')) || !Array.isArray(data.tables) ||
      !data.tables.length || !Array.isArray(data.aislePlaces) || !Array.isArray(data.guests)) return false
  if (!data.tables.every(t => string(t.id) && string(t.name) && Array.isArray(t.places) && t.places.length === 4)) return false
  const places = data.tables.flatMap(t => t.places)
  if (!unique(places) || !places.every(string) || !data.aislePlaces.every(p => places.includes(p))) return false
  if (!unique(data.guests.map(g => g.id)) || !unique(data.guests.map(g => g.place).filter(p => p !== null))) return false
  return data.guests.every(g => string(g.id) && string(g.name) && string(g.party) &&
    typeof g.note === 'string' && typeof g.needsAisle === 'boolean' &&
    (g.place === null || (places.includes(g.place) && (!g.needsAisle || data.aislePlaces.includes(g.place)))))
}
$('file').onchange = async e => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  try {
    const data = JSON.parse(await file.text())
    if (!valid(data)) throw Error()
    commit(data,'Opened '+file.name)
  } catch {
    announce('Could not open this plan. Check the JSON, unique places and aisle assignments.')
  }
}
async function start() {
  let state
  try { state = JSON.parse(localStorage.getItem(storageKey)) } catch {}
  plan = state?.plan ?? await (await fetch('./supper.json')).json()
  historyStack = state?.historyStack ?? []
  render()
}
start().catch(() => announce('Could not load supper.json. Reload to try again.',true))
