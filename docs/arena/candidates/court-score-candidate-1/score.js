const $ = selector => document.querySelector(selector)
const players = $('#players'), panel = $('dialog'), field = $('#name')
const undo = $('#undo'), file = $('#file'), notice = $('#notice')
const lanes = [0, 1].map(index => {
  const lane = $('#lane').content.firstElementChild.cloneNode(true)
  players.append(lane)
  const edit = lane.querySelector('.edit'), point = lane.querySelector('.point')
  const name = lane.querySelector('bdi')
  name.id = 'player-' + index
  lane.setAttribute('aria-labelledby', name.id)
  edit.onclick = () => editPlayer(index)
  point.onclick = () => award(index)
  return {lane, edit, point, name, score:lane.querySelector('.score'), flag:lane.querySelector('.flag')}
})

let original, key, match, board, editing
// Points are the complete scoring record. Finishing a game leaves its final
// rally in the same list, so crossing that boundary in reverse is a pop.
function replay(data) {
  const ids = data.players.map(p => p.id)
  const won = [0, 0], finished = []
  let scores = [0, 0], winner = null, game = 1
  for (const id of data.points) {
    const i = ids.indexOf(id)
    if (i === -1 || winner !== null) throw Error('Invalid rally')
    scores[i]++
    if (scores[i] >= 11 && scores[i] - scores[1-i] >= 2) {
      finished.push(scores)
      won[i]++
      if (won[i] === 2) winner = i
      else {
        scores = [0, 0]
        game++
      }
    }
  }
  const played = scores[0] + scores[1]
  const turns = played < 20 ? Math.floor(played / 2) : 10 + played - 20
  const server = winner === null ? (ids.indexOf(data.firstServer) + game - 1 + turns) % 2 : null
  return {scores, won, finished, game, winner, server}
}

function openRecord(text) {
  const data = JSON.parse(text)
  if (!Array.isArray(data.points) || !Array.isArray(data.players) ||
      data.players.length !== original.players.length ||
      data.players.some((p, i) => p.id !== original.players[i].id ||
        typeof p.name !== 'string' || !p.name.trim())) throw Error('Invalid players')
  for (const prop in original) {
    if (prop !== 'players' && prop !== 'points' && original[prop] !== data[prop]) throw Error('Different match')
  }
  // Retain the supplied record and player order, copying only the two editable fields.
  const next = {...original, points:data.points,
    players:original.players.map((p,i) => ({...p, name:data.players[i].name}))}
  const state = replay(next)
  match = next
  board = state
}

function showNotice(text = '') {
  notice.textContent = text
  notice.hidden = !text
}
function commit(message = '') {
  board = replay(match)
  render(message)
  try {
    localStorage.setItem(key, JSON.stringify(match))
    showNotice()
  } catch {
    showNotice('Browser storage unavailable. Download JSON to keep these changes.')
  }
}

function render(message = '') {
  const {scores, won, game, finished, winner, server} = board
  const ended = winner !== null
  const names = match.players.map(p => p.name)
  const last = match.players.find(p => p.id === match.points.at(-1))
  undo.disabled = !last
  undo.title = last ? 'Undo last point for ' + last.name : 'Undo last point'
  undo.setAttribute('aria-label', last ? 'Undo point for ' + last.name : 'Undo point')
  $('#game').textContent = 'Game ' + game
  $('#phase').textContent = ended ? 'Match complete' : 'Best of ' + match.bestOf

  lanes.forEach(({lane, edit, name, point, score, flag}, i) => {
    name.textContent = names[i]
    edit.setAttribute('aria-label', 'Edit name for ' + names[i])
    edit.title = 'Edit player name'
    score.textContent = scores[i]
    lane.querySelector('.unit').textContent = scores[i] === 1 ? ' point.' : ' points.'
    score.style.setProperty('--places', String(scores[i]).length)
    point.disabled = ended
    flag.textContent = i === winner ? 'Winner' : i === server ? 'Serving' : ''
    flag.classList.toggle('victory', i === winner)
    lane.querySelector('.target').textContent = (ended ? '' : ' for ') + names[i] + '. '
    lane.querySelector('.won').textContent = won[i] + (won[i] === 1 ? ' game won' : ' games won')
    lane.querySelectorAll('.pips i').forEach((pip, n) => pip.classList.toggle('full', n < won[i]))
  })
  const history = $('#history')
  history.replaceChildren()
  finished.forEach(([left,right], i) => {
    const row = document.createElement('div')
    row.className = 'result'
    const title = document.createElement('span')
    title.textContent = 'Game ' + (i+1)
    const values = [left, right].map((value, n) => {
      const cell = document.createElement('b')
      cell.textContent = value
      if (value === Math.max(left, right)) cell.className = 'high'
      return cell
    })
    row.append(values[0], title, values[1])
    row.setAttribute('role','img')
    row.setAttribute('aria-label', 'Game ' + (i+1) + ' final. ' + names[0] + ' ' + left + ', ' + names[1] + ' ' + right)
    history.append(row)
  })
  const status = ended ? names[winner] + ' wins the match.' : names[server] + ' serves next.'
  $('#readout').textContent = message + ' Game ' + game + '. ' +
    names.map((name,i)=>name + ' ' + scores[i] + (scores[i] === 1 ? ' point, ' : ' points, ') + won[i] + (won[i] === 1 ? ' game won' : ' games won')).join('. ') + '. ' + status
}

function award(index) {
  if (board.winner !== null) return
  const focus = lanes[index].point.matches(':focus-visible')
  match.points.push(match.players[index].id)
  commit()
  if (focus && board.winner !== null) undo.focus()
}
undo.onclick = () => {
  if (!match.points.length) return
  const id = match.points.pop()
  const i = match.players.findIndex(p => p.id === id)
  const focus = undo.matches(':focus-visible')
  commit('Point undone for ' + match.players[i].name + '.')
  if (focus && !match.points.length) lanes[i].point.focus()
}

function editPlayer(index) {
  editing = index
  panel.dataset.side = index
  field.value = match.players[index].name
  field.setCustomValidity('')
  panel.showModal()
  field.select()
}
field.oninput = () => field.setCustomValidity('')
$('#cancel').onclick = () => panel.close()
$('form').onsubmit = e => {
  e.preventDefault()
  const name = field.value.trim()
  if (!name) {
    field.setCustomValidity('Enter a player name.')
    field.reportValidity()
    return
  }
  match.players[editing].name = name
  panel.close()
  commit('Name saved.')
}

$('#open').onclick = () => file.click()
file.onchange = async () => {
  const selected = file.files[0]
  if (!selected) return
  file.value = ''
  try {
    openRecord(await selected.text())
    commit('Match opened.')
  } catch {
    showNotice('Could not open this file. Choose the match JSON for ' + original.matchId + '.')
  }
}
$('#download').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(match,null,2)+'\n'], {type:'application/json'}))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = match.matchId + '.json'
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

try {
  original = await (await fetch('match.json')).json()
  key = 'scorekeeper:' + original.matchId
  openRecord(JSON.stringify(original))
  try {
    const saved = localStorage.getItem(key)
    if (saved) openRecord(saved)
  } catch {
    showNotice('Could not read the saved match. Open a downloaded JSON file to resume.')
  }
  $('#event').textContent = match.event
  $('#table').textContent = 'Table ' + match.table
  render()
  $('#match').hidden = false
  $('#download').disabled = $('#open').disabled = false
} catch {
  showNotice('Could not load match.json. Reload to try again.')
}
