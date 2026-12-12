const $ = selector => document.querySelector(selector);
const dialog = $('dialog'), fields = [$('#name-a'), $('#name-b')];
const error = $('#error'), undo = $('#undo'), file = $('#file');
const panels = [];
let original, match, state, storageKey;
const index = id => original.players.findIndex(p => p.id === id);

// Replay rally winners so clearing the last rally reverses even a game transition.
function replay(points) {
  const wins = [0, 0], games = [];
  let scores = [0, 0], winner = null;
  for (const id of points) {
    const i = index(id);
    if (i < 0 || winner !== null) throw Error('Invalid history');
    scores[i]++;
    if (scores[i] >= 11 && scores[i] - scores[1-i] >= 2) {
      games.push(scores);
      if (++wins[i] === 2) winner = i;
      else scores = [0, 0];
    }
  }
  const total = scores[0] + scores[1];
  const changes = total < 20 ? Math.floor(total / 2) : 10 + total - 20;
  const server = winner === null ? (index(original.firstServer) + games.length + changes) % 2 : null;
  const game = games.length + (winner === null ? 1 : 0);
  return {wins, games, scores, game, server, winner};
}

function openRecord(record) {
  const {players, points} = record;
  if (!Array.isArray(players) || players.length !== 2 || !players.every((p,i) =>
    p.id === original.players[i].id && typeof p.name === 'string' && p.name.trim()
  ) || !Array.isArray(points) || !Object.keys(original).every(k =>
    k === 'points' || k === 'players' || record[k] === original[k]
  )) throw Error('Invalid match');
  state = replay(points);
  match = {...original, players: players.map(({id,name}) => ({id,name})), points};
}

function message(text) {
  error.textContent = text;
  error.hidden = !text;
}

function commit(action = '') {
  state = replay(match.points);
  try {
    localStorage.setItem(storageKey, JSON.stringify(match));
    message('');
  } catch {
    message('Browser storage unavailable. Download JSON to keep this score.');
  }
  render(action);
}

function render(action) {
  const {wins, games, game, scores, server, winner} = state;
  const over = winner !== null;
  const lastId = match.points.at(-1);
  const lead = scores[0] > scores[1] ? 0 : 1;
  const chance = scores[lead] >= 10 && scores[lead] > scores[1-lead];
  $('#game').textContent = 'Game ' + game;
  $('#phase').textContent = over ? 'Final' : chance ? (wins[lead] ? 'Match point' : 'Game point') :
    scores[0] >= 10 && scores[0] === scores[1] ? 'Deuce' : '';

  panels.forEach(({section, name, point, score, tally, marker, action}, i) => {
    const player = match.players[i].name;
    const serving = server === i, won = winner === i;
    name.querySelector('bdi').textContent = player;
    name.setAttribute('aria-label', 'Edit name for ' + player + ' (player ' + match.players[i].id + ')');
    section.setAttribute('aria-label', player + ', player ' + match.players[i].id);
    score.textContent = scores[i];
    score.classList.toggle('long', scores[i] > 99);
    tally.textContent = wins[i] + (wins[i] === 1 ? ' game' : ' games');
    tally.dataset.wins = wins[i];
    marker.textContent = serving ? 'Serving' : won ? 'Winner' : '';
    marker.hidden = !serving && !won;
    point.disabled = over;
    point.classList.toggle('won', won);
    action.textContent = over ? (won ? 'Match winner' : 'Final score') : 'Point';
    point.setAttribute('aria-label', (over ? action.textContent + ', ' : 'Add point for ') + player + ', ' + scores[i] +
      ' points, ' + tally.textContent + (serving ? ', serving' : won ? ', match winner' : ''));
  });

  undo.disabled = !lastId;
  undo.title = lastId ? 'Undo point for ' + match.players[index(lastId)].name : 'Undo point';
  undo.setAttribute('aria-label', undo.title);
  $('#rules').hidden = games.length > 0;
  $('#history').replaceChildren(...games.map(([a,b], i) => {
    const item = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = 'Game ' + (i + 1);
    const result = document.createElement('strong');
    const left = document.createElement('span'), right = document.createElement('span');
    left.textContent = a;
    right.textContent = b;
    result.append(left, '–', right);
    item.append(label, result);
    return item;
  }));
  $('#call').textContent = action + 'Game ' + game + '. ' +
    match.players.map((p,i) => p.name + ' ' + scores[i]).join(', ') + '. ' +
    (over ? match.players[winner].name + ' wins the match.' : match.players[server].name + ' serves next.');
}

function editNames(i) {
  fields.forEach((field,j) => {
    field.value = match.players[j].name;
    field.setCustomValidity('');
    field.labels[0].querySelector('span').textContent = state.scores[j] + ' pts';
    field.autofocus = i === j;
  });
  dialog.showModal();
  fields[i].select();
}

function mount() {
  $('#event').textContent = original.event;
  $('#table').textContent = 'Table ' + original.table;
  for (let i = 0; i < 2; i++) {
    const section = $('#player').content.firstElementChild.cloneNode(true);
    const name = section.querySelector('.name'), point = section.querySelector('.point');
    section.classList.add(i ? 'b' : 'a');
    name.onclick = () => editNames(i);
    point.onclick = () => {
      if (state.winner !== null) return;
      match.points.push(match.players[i].id);
      commit();
      if (state.winner !== null) undo.focus({preventScroll:true});
    };
    panels.push({section,name,point,score:section.querySelector('.score'),tally:section.querySelector('.games'),
      marker:section.querySelector('.marker'),action:section.querySelector('.action')});
    $('#court').append(section);
  }
  render('');
  $('.match').hidden = false;
  $('#open').disabled = $('#download').disabled = false;
}

$('#cancel').onclick = () => dialog.close();
for (const field of fields) field.oninput = () => field.setCustomValidity('');
$('form').onsubmit = event => {
  event.preventDefault();
  for (const field of fields) {
    if (!field.value.trim()) {
      field.setCustomValidity('Enter a player name.');
      field.reportValidity();
      return;
    }
  }
  fields.forEach((field,i) => {match.players[i].name = field.value.trim()});
  dialog.close();
  commit('Names saved. ');
};

undo.onclick = () => {
  const i = index(match.points.pop());
  if (i < 0) return;
  commit('Undid point for ' + match.players[i].name + '. ');
  if (undo.disabled) panels[i].point.focus({preventScroll:true});
};

document.addEventListener('keydown', event => {
  if (event.repeat && event.key === 'Enter' && event.target.matches('button')) event.preventDefault();
});

$('#download').onclick = () => {
  const link = document.createElement('a');
  link.download = match.matchId + '.json';
  link.href = URL.createObjectURL(new Blob([JSON.stringify(match, null, 2) + '\n'], {type:'application/json'}));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};

$('#open').onclick = () => file.click();
file.onchange = async () => {
  const selected = file.files[0];
  if (!selected) return;
  file.value = '';
  try {
    openRecord(JSON.parse(await selected.text()));
    commit('Match opened. ');
  } catch {
    message('Could not open this file. Choose a match JSON from ' + original.event + ', table ' + original.table + '.');
  }
};

async function start() {
  try {
    const response = await fetch('./match.json');
    original = await response.json();
    openRecord(original);
  } catch {
    message('Could not load match.json. Reload to try again.');
    return;
  }
  storageKey = new URL('.', location.href).pathname + original.matchId;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) openRecord(JSON.parse(saved));
  } catch {
    message('Could not restore the match. Open a saved JSON file to resume.');
  }
  mount();
}
start();
