const $ = (selector, root = document) => root.querySelector(selector);
const board = $('.scoreboard');
const players = [0, 1].map(() => {
  const lane = $('#lane').content.firstElementChild.cloneNode(true);
  board.append(lane);
  return lane;
});
const editor = $('dialog');
const field = $('#name');
const undo = $('#undo');
const file = $('#file');

let original, key, match, result, editing;

// The rally log is the whole scoring history. Replaying a shorter log also
// puts the right game, opening server and game totals back after an undo.
function replay(data) {
  const {players, points, firstServer} = data;
  const games = [0, 0], finished = [];
  let score = [0, 0], winner = null;
  for (const id of points) {
    const side = players.findIndex(p => p.id === id);
    if (side < 0 || winner !== null) throw new Error('Invalid point');
    score[side]++;
    if (score[side] >= 11 && score[side] - score[1 - side] >= 2) {
      finished.push(score);
      games[side]++;
      if (games[side] * 2 > data.bestOf) winner = side;
      else score = [0, 0];
    }
  }
  const total = score[0] + score[1];
  const switches = total < 20 ? Math.floor(total / 2) : 10 + (total - 20);
  const first = players.findIndex(p => p.id === firstServer);
  const game = finished.length + (winner === null ? 1 : 0);
  const server = winner === null ? (first + game - 1 + switches) % 2 : null;
  return {score, games, finished, game, winner, server};
}

function parseMatch(raw) {
  const data = JSON.parse(raw);
  const sameMatch = Object.keys(original)
    .filter(k => k !== 'points' && k !== 'players')
    .every(k => data[k] === original[k]);
  if (!sameMatch || !Array.isArray(data.points) || !Array.isArray(data.players)
      || data.players.length !== 2 || !data.players.every((p, i) =>
          p.id === original.players[i].id && typeof p.name === 'string' && p.name.trim())) {
    throw new Error('Wrong match');
  }
  const next = {...original, players:original.players.map((p, i) =>
    ({...p, name:data.players[i].name})), points:data.points};
  replay(next);
  return next;
}

function situation(score, games) {
  const high = Math.max(...score);
  if (high < 10) return '';
  if (score[0] === score[1]) return 'Deuce';
  return games[score.indexOf(high)] === 1 ? 'Match point' : 'Game point';
}

function show(message = '') {
  result = replay(match);
  const {score, games, finished, game, winner, server} = result;
  const names = match.players.map(p => p.name);
  const done = winner !== null;
  board.classList.toggle('finished', done);
  $('#game').textContent = 'Game ' + game;
  $('#format').textContent = done ? 'Final' : 'Best of ' + match.bestOf;
  $('#state').textContent = done ? names[winner] + ' wins the match' : situation(score, games);
  const current = document.activeElement;
  players.forEach((lane, i) => {
    const name = names[i];
    const side = match.players[i].id;
    lane.classList.toggle('winner', winner === i);
    $('.rename bdi', lane).textContent = name;
    $('.rename', lane).setAttribute('aria-label', 'Edit name for ' + name + ', player ' + side);
    $('.wins', lane).textContent = games[i] + (games[i] === 1 ? ' game' : ' games');
    $('.duty', lane).classList.toggle('on', done ? winner === i : server === i);
    $('.duty span', lane).textContent = done ? (winner === i ? 'Winner' : 'Final') :
      (server === i ? 'Serving' : 'Receiving');
    $('.number', lane).textContent = score[i];
    $('.number', lane).classList.toggle('many', score[i] > 99);
    const card = $('.score', lane);
    card.disabled = done;
    $('.card-name', lane).textContent = (done ? '' : 'Add point for ') + name + ', player ' + side + '. ';
    $('.action span', lane).textContent = done ? (winner === i ? 'Match winner' : 'Final score') : 'Point';
  });
  const last = match.players.find(p => p.id === match.points.at(-1));
  undo.disabled = !last;
  undo.title = last ? 'Undo last point for ' + last.name : 'Undo last point';
  undo.setAttribute('aria-label', undo.title);
  $('ol').replaceChildren(...finished.map(([a, b], i) => {
    const segment = document.createElement('li');
    const value = document.createElement('b');
    value.textContent = a + '–' + b;
    segment.append('Game ' + (i + 1), value);
    segment.title = names[0] + ' ' + a + ', ' + names[1] + ' ' + b;
    return segment;
  }));
  $('#announce').textContent = [message, 'Game ' + game,
    ...names.map((n, i) => n + ' ' + score[i] + ' points, ' + games[i] + ' games'),
    done ? names[winner] + ' wins the match' : names[server] + ' serves next'].filter(Boolean).join('. ');
  if (done && current.matches('.score')) undo.focus({preventScroll:true});
  if (!last && current === undo) $('.score',players[0]).focus({preventScroll:true});
}

function warn(text, retry, action = 'Retry') {
  $('#alert span').textContent = text;
  $('#retry').textContent = action;
  $('#retry').onclick = retry;
  $('#alert').hidden = false;
}

function storeMatch() {
  try {
    localStorage.setItem(key, JSON.stringify(match));
    $('#alert').hidden = true;
  } catch {
    warn('Changes are on screen only. Download JSON or retry saving.', storeMatch, 'Retry save');
  }
}

function commit(message) {
  show(message);
  storeMatch();
}

players.forEach((lane, i) => {
  $('.score', lane).onclick = () => {
    if (result.winner !== null) return;
    match.points.push(match.players[i].id);
    commit('Point for ' + match.players[i].name);
  };
  $('.rename', lane).onclick = () => {
    editing = match.players[i];
    $('label').textContent = 'Player ' + editing.id + ' name';
    field.value = editing.name;
    field.setCustomValidity('');
    editor.showModal();
    field.select();
  };
});

field.oninput = () => field.setCustomValidity('');
$('#cancel').onclick = () => editor.close();
$('form').onsubmit = event => {
  event.preventDefault();
  const value = field.value.trim();
  if (!value) {
    field.setCustomValidity('Enter a player name.');
    field.reportValidity();
    return;
  }
  editor.close();
  if (editing.name !== value) {
    editing.name = value;
    commit('Name saved');
  }
};

undo.onclick = () => {
  if (!match.points.length) return;
  const id = match.points.pop();
  commit('Undid point for ' + match.players.find(p => p.id === id).name);
};
document.addEventListener('keydown', event => {
  if (event.repeat && event.key === 'Enter' && event.target.matches('button')) event.preventDefault();
});

$('#download').onclick = () => {
  const content = new Blob([JSON.stringify(match, null, 2) + '\n'], {type:'application/json'});
  const a = document.createElement('a');
  a.download = match.matchId + '.json';
  a.href = URL.createObjectURL(content);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('#open').onclick = () => file.click();
file.onchange = async () => {
  const selected = file.files[0];
  if (!selected) return;
  file.value = '';
  try {
    const imported = parseMatch(await selected.text());
    match = imported;
    commit('Match opened');
  } catch {
    warn('Choose a valid JSON file for ' + match.matchId + '. The score is unchanged.',
      () => file.click(), 'Choose file');
  }
};

async function start() {
  try {
    const response = await fetch('match.json');
    if (!response.ok) throw new Error('Match unavailable');
    original = await response.json();
  } catch {
    warn('Could not load match.json.', start);
    return;
  }
  $('#alert').hidden = true;
  key = 'canal-works:' + original.matchId;
  match = original;
  try {
    const saved = localStorage.getItem(key);
    if (saved) match = parseMatch(saved);
    else match = structuredClone(original);
  } catch {
    match = structuredClone(original);
    warn('Could not read the saved score. Open a match JSON file to resume.', () => file.click(), 'Choose file');
  }
  $('h1').textContent = match.event;
  $('.date').textContent = new Date(match.date + 'T00:00:00').toLocaleDateString('en-GB',
    {day:'numeric',month:'short',year:'numeric'});
  $('#table').textContent = 'Table ' + match.table;
  $('#match').hidden = $('#open').disabled = $('#download').disabled = false;
  show();
}
start();
