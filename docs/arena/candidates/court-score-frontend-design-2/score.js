const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const sides = []
const wins = []
let source, match, key, editing, result

// Play the rally log forward so undo and reopening a file follow the same rules.
function replay({players, firstServer, points}) {
  const first = players.findIndex(player => player.id === firstServer)
  const games = []
  const won = [0, 0]
  let score = [0, 0]
  let winner = null
  for (const id of points) {
    const side = players.findIndex(player => player.id === id)
    if (side < 0 || winner !== null) throw new Error('Invalid point')
    score[side]++
    if (score[side] >= 11 && score[side] - score[1 - side] >= 2) {
      games.push(score)
      won[side]++
      if (won[side] === 2) winner = side
      else score = [0, 0]
    }
  }
  const rallies = score[0] + score[1]
  const changes = rallies < 20 ? Math.floor(rallies / 2) : 10 + rallies - 20
  const finished = winner !== null
  const game = games.length + (finished ? 0 : 1)
  const server = finished ? null : (first + game - 1 + changes) % 2
  return {score, games, won, server, winner, game, finished}
}

// Condensed, round-ended figures share the proportions of a printed score sheet.
const digits = [
  'M50 0Q100 0 100 51V109Q100 160 50 160T0 109V51Q0 0 50 0ZM50 29Q33 29 33 50V110Q33 131 50 131T67 110V50Q67 29 50 29Z',
  'M1 28Q27 20 34 3H62V130H82V157H4V130H29V47L1 58Z',
  'M1 52V45Q1 0 50 0Q98 0 98 44Q98 71 68 99L38 128H100V157H0V132Q0 116 32 86Q65 56 65 43Q65 28 50 28Q33 28 33 52Z',
  'M1 48Q1 0 49 0Q96 0 96 40Q96 66 76 76Q100 83 100 113Q100 160 49 160Q0 160 0 111H32Q32 132 49 132Q66 132 66 112Q66 91 44 91H36V65H44Q63 65 63 45Q63 28 49 28Q33 28 33 48Z',
  'M52 3H90V96H104V124H90V157H59V124H0V97ZM59 47L31 96H59Z',
  'M7 3H95V32H36L34 61Q41 54 59 54Q100 54 100 104Q100 160 49 160Q0 160 0 113H32Q32 132 49 132Q67 132 67 106Q67 81 50 81Q37 81 33 94L2 91Z',
  'M98 42H66Q65 28 51 28Q33 28 33 54V66Q41 55 60 55Q100 55 100 105Q100 160 50 160Q0 160 0 103V57Q0 0 51 0Q95 0 98 42ZM50 82Q33 82 33 106T50 132Q67 132 67 106T50 82Z',
  'M0 3H98V30Q53 96 53 157H17Q19 96 62 33H0Z',
  'M50 0Q97 0 97 41Q97 64 78 76Q100 86 100 113Q100 160 50 160Q0 160 0 113Q0 86 22 76Q3 64 3 41Q3 0 50 0ZM50 27Q35 27 35 46T50 64Q65 64 65 46T50 27ZM50 91Q33 91 33 112T50 133Q67 133 67 112T50 91Z',
  'M2 118H34Q35 132 49 132Q67 132 67 106V94Q59 105 40 105Q0 105 0 55Q0 0 50 0Q100 0 100 57V103Q100 160 49 160Q5 160 2 118ZM50 78Q67 78 67 54T50 28Q33 28 33 54T50 78Z'
]
function figureWidth(digit) {
  return digit === '1' ? 82 : digit === '4' ? 104 : 100
}
function figureSize(number) {
  return [...String(number)].reduce((width, d) => width + figureWidth(d) + 10, -10)
}
function figures(number, width) {
  let x = (width - figureSize(number)) / 2
  const paths = [...String(number)].map(digit => {
    const path = '<path transform="translate(' + x + ' 0)" d="' + digits[digit] + '"/>'
    x += figureWidth(digit) + 10
    return path
  })
  return '<svg viewBox="0 0 ' + width + ' 160" fill-rule="evenodd">' + paths.join('') + '</svg>'
}
function icon(name) {
  return '<svg aria-hidden="true"><use href="#' + name + '"/></svg>'
}

function render() {
  result = replay(match)
  const {score, won, games, game, winner, finished, server} = result
  const names = match.players.map(player => player.name)
  const width = Math.max(...score.map(figureSize))
  $('#game').innerHTML = 'Game ' + game + (finished ? '' : ' <span>of ' + match.bestOf + '</span>')
  $('#winner').hidden = !finished
  $('#winner span').textContent = finished ? names[winner] + ' wins ' + won[winner] + '–' + won[1 - winner] : ''
  $('#undo').disabled = !match.points.length
  for (const [i, side] of sides.entries()) {
    const edit = side.querySelector('.edit')
    const role = side.querySelector('.role')
    const award = side.querySelector('.award')
    edit.querySelector('span').textContent = names[i]
    edit.setAttribute('aria-label', 'Edit ' + names[i] + '’s name')
    side.setAttribute('aria-label', names[i])
    role.hidden = finished
    role.classList.toggle('active', server === i)
    role.innerHTML = finished ? '' : server === i ? icon('service') + ' Serving' : 'Receiving'
    award.disabled = finished
    award.setAttribute('aria-label', finished ? names[i] + ', ' + score[i] + ' points' : 'Add 1 point for ' + names[i])
    side.querySelector('.value').textContent = score[i]
    side.querySelector('.figures').innerHTML = figures(score[i], width)
    wins[i].querySelector('b').textContent = won[i]
    wins[i].querySelector('span').textContent = won[i] === 1 ? 'game won' : 'games won'
    wins[i].setAttribute('aria-label', names[i] + ', ' + won[i] + (won[i] === 1 ? ' game won' : ' games won'))
  }
  $('#history').replaceChildren()
  for (const [n, scores] of games.entries()) {
    const row = document.createElement('div')
    row.className = 'game'
    row.setAttribute('role', 'group')
    row.setAttribute('aria-label', 'Game ' + (n + 1) + ', ' + names[0] + ' ' + scores[0] + ', ' + names[1] + ' ' + scores[1])
    const values = scores.map((points, i) => {
      const best = points > scores[1 - i]
      return '<b' + (best ? ' class="won">' + icon('check') : '>') + points + '</b>'
    })
    row.innerHTML = values[0] + '<span>Game ' + (n + 1) + '</span>' + values[1]
    $('#history').append(row)
  }
  $('#summary').textContent = 'Game ' + game + '. ' + names.map((name, i) =>
    name + ' ' + score[i] + (score[i] === 1 ? ' point, ' : ' points, ') +
    won[i] + (won[i] === 1 ? ' game won' : ' games won')).join('. ') + '. ' +
    (finished ? names[winner] + ' wins the match.' : names[server] + ' serves next.')
}

function notice(message = '') {
  $('#notice').textContent = message
  $('#notice').hidden = !message
}

function commit() {
  notice()
  render()
  try {
    localStorage.setItem(key, JSON.stringify(match))
  } catch {
    notice('Browser storage is unavailable. Download JSON before leaving.')
  }
}

function scorePoint(i) {
  if (result.finished) return
  match.points.push(match.players[i].id)
  commit()
  if (result.finished) $('#winner').focus({preventScroll: true})
}

$('#undo').onclick = () => {
  if (!match.points.length) return
  match.points.pop()
  commit()
}

function editName(i) {
  editing = i
  $('#name').value = match.players[i].name
  dialog.showModal()
  $('#name').select()
}
$('#cancel').onclick = () => dialog.close()
$('form').onsubmit = event => {
  event.preventDefault()
  match.players[editing].name = $('#name').value.trim()
  dialog.close()
  commit()
}

function readMatch(text) {
  const data = JSON.parse(text)
  if (data.matchId !== source.matchId || !Array.isArray(data.points) ||
      data.players?.length !== 2 || !source.players.every((player, i) =>
        player.id === data.players[i].id && typeof data.players[i].name === 'string' &&
        data.players[i].name.trim())) throw new Error('Wrong match')
  const incoming = {
    ...source,
    players: source.players.map((player, i) => ({...player, name: data.players[i].name})),
    points: data.points
  }
  replay(incoming)
  return incoming
}

$('#save').onclick = () => {
  const file = new Blob([JSON.stringify(match, null, 2) + '\n'], {type: 'application/json'})
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = match.matchId + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1500)
}

$('#load').onclick = () => $('#file').click()
$('#file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  try {
    match = readMatch(await file.text())
    commit()
  } catch {
    notice('Choose the JSON file downloaded for this match. Your score is unchanged.')
  }
}

async function start() {
  source = await (await fetch('./match.json')).json()
  key = 'canal-works:' + location.pathname + ':' + source.matchId
  match = structuredClone(source)
  try {
    const saved = localStorage.getItem(key)
    if (saved) match = readMatch(saved)
  } catch {
    notice('Could not load the saved score. Open a downloaded match file to resume.')
  }
  $('#table').textContent = 'Table ' + match.table
  $('#event').textContent = match.event
  for (let i = 0; i < 2; i++) {
    const content = $('#player').content.cloneNode(true)
    const side = content.querySelector('.side')
    const count = content.querySelector('.wins')
    side.querySelector('.edit').onclick = () => editName(i)
    side.querySelector('.award').onclick = () => scorePoint(i)
    sides.push(side)
    wins.push(count)
    $('#court').append(side)
    $('#results').append(count)
  }
  render()
  $('#load').disabled = $('#save').disabled = false
  $('main').hidden = false
}

start().catch(() => notice('Could not open match.json. Reload to try again.'))

