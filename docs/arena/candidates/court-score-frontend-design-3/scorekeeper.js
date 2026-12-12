'use strict';

const $ = selector => document.querySelector(selector);
const board = $('.board');
const counters = [...document.querySelectorAll('.counter')];
const storageKey = 'canal-works/FridayLadder/' + new URL('.', location.href).pathname;
let match;
let fixture;
let editing;

// A score is always reconstructed from the ordered point winners.
// This makes the final rally of a game as easy to undo as any other.
function replay(data) {
  const ids = data.players.map(player => player.id);
  const first = ids.indexOf(data.firstServer);
  const wins = [0, 0];
  const games = [];
  let score = [0, 0];
  let winner = null;
  for (const id of data.points) {
    const side = ids.indexOf(id);
    if (side < 0 || winner !== null) throw new Error('Invalid point history');
    score[side]++;
    if (score[side] >= 11 && score[side] - score[1 - side] >= 2) {
      games.push(score);
      wins[side]++;
      if (wins[side] > data.bestOf / 2) winner = side;
      else score = [0, 0];
    }
  }
  const total = score[0] + score[1];
  const changes = total < 20 ? Math.floor(total / 2) : 10 + (total - 20);
  const ended = winner !== null;
  const server = ended ? null : (first + games.length + changes) % 2;
  const game = games.length + (ended ? 0 : 1);
  let situation = '';
  if (ended) situation = 'Final';
  else if (score[0] === score[1] && score[0] >= 10) situation = 'Deuce';
  else if (Math.max(...score) >= 10) {
    const leader = score[0] > score[1] ? 0 : 1;
    situation = wins[leader] === 1 ? 'Match point' : 'Game point';
  }
  return { wins, games, score, game, server, winner, ended, situation };
}

const sides = [0, 1].map(side => {
  const panel = $('#player').content.firstElementChild.cloneNode(true);
  panel.classList.add(side === 0 ? 'left' : 'right');
  const name = panel.querySelector('.name');
  const point = panel.querySelector('.point');
  name.addEventListener('click', () => {
    editing = side;
    $('#name').value = match.players[side].name;
    $('#name').setCustomValidity('');
    $('dialog').showModal();
    $('#name').select();
  });
  point.addEventListener('click', () => {
    if (point.disabled) return;
    match.points.push(match.players[side].id);
    update();
  });
  board.append(panel);
  return { name, point, flag: panel.querySelector('.flag'), digits: panel.querySelector('.digits') };
});

function showResults(state, names) {
  const list = $('#history');
  list.replaceChildren();
  state.games.forEach((score, i) => {
    const item = document.createElement('li');
    const title = document.createElement('span');
    title.textContent = 'Game ' + (i + 1);
    item.append(title);
    names.forEach((name, side) => {
      const player = document.createElement('bdi');
      player.textContent = name;
      const result = document.createElement('strong');
      result.textContent = score[side];
      if (score[side] > score[1 - side]) {
        player.className = 'won';
        result.className = 'won';
      }
      if (side === 0) item.append(player, result, document.createTextNode('–'));
      else item.append(result, player);
    });
    list.append(item);
  });
  $('#winner').hidden = !state.ended;
  $('#winner').textContent = state.ended ? names[state.winner] + ' wins the match' : '';
}

function render() {
  const state = replay(match);
  const names = match.players.map(p => p.name);
  $('#event').textContent = match.event;
  $('#date').dateTime = match.date;
  $('#date').textContent = new Date(match.date + 'T12:00:00').toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
  $('#table').textContent = 'Table ' + match.table;
  $('#number').textContent = state.game;
  $('.best').textContent = ' of ' + match.bestOf;
  $('#situation').textContent = state.situation;
  $('#situation').hidden = !state.situation;
  $('#undo').disabled = !match.points.length;
  $('#download').disabled = false;
  board.classList.toggle('final', state.ended);
  sides.forEach(({name, point, flag, digits}, side) => {
    const player = names[side];
    name.querySelector('bdi').textContent = player;
    name.setAttribute('aria-label', 'Edit name for ' + player);
    point.setAttribute('aria-label', '+1 point for ' + player);
    point.disabled = state.ended;
    if (digits.textContent !== String(state.score[side])) {
      if (digits.textContent && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        digits.animate([{opacity: .5, transform: 'translateY(-5%)'}, {opacity: 1, transform: 'none'}], {duration: 135});
      }
      digits.textContent = state.score[side];
      digits.classList.toggle('many', state.score[side] >= 100);
    }
    counters[side].textContent = state.wins[side];
    counters[side].setAttribute('aria-label', player + ' games won ' + state.wins[side]);
    flag.hidden = state.server !== side && state.winner !== side;
    flag.querySelector('use').setAttribute('href', state.ended ? '#cup' : '#bat');
    flag.querySelector('span').textContent = state.ended ? 'Winner' : 'Serving';
  });
  showResults(state, names);
  const line = names.map((name, side) =>
    name + ' ' + state.score[side] + ' points, ' + state.wins[side] + ' games won'
  ).join('. ');
  const call = state.ended ? $('#winner').textContent : names[state.server] + ' serves next';
  $('#live').textContent = 'Game ' + state.game + '. ' + line + '. ' + call + '. ' + state.situation;
  $('main').hidden = false;
}

function displayError(message) {
  $('#error').textContent = message;
  $('#error').hidden = !message;
}

function update() {
  render();
  try {
    localStorage.setItem(storageKey, JSON.stringify(match));
    displayError('');
  } catch {
    displayError('Browser storage is full or unavailable. Download JSON to keep this score.');
  }
}

$('#undo').addEventListener('click', () => {
  match.points.pop();
  update();
});

$('#cancel').addEventListener('click', () => $('dialog').close());
$('#name').addEventListener('input', event => event.target.setCustomValidity(''));
$('#rename').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('#name');
  if (!input.value.trim()) {
    input.setCustomValidity('Enter a player name.');
    input.reportValidity();
    return;
  }
  match.players[editing].name = input.value.trim();
  $('dialog').close();
  update();
});

$('#download').addEventListener('click', () => {
  const file = new Blob([JSON.stringify(match, null, 2) + '\n'], {type: 'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = match.matchId + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

function readMatch(text) {
  const data = JSON.parse(text);
  if (!Array.isArray(data.points) || !Array.isArray(data.players) || data.players.length !== 2 ||
      data.players.some((p, i) => p.id !== fixture.players[i].id || typeof p.name !== 'string' || !p.name.trim()) ||
      ['matchId', 'table', 'firstServer', 'club', 'bestOf', 'event', 'date'].some(k => data[k] !== fixture[k])) {
    throw new Error('Different match');
  }
  replay(data);
  return data;
}

$('#open').addEventListener('click', () => $('#file').click());
$('#file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    match = readMatch(await file.text());
    update();
  } catch {
    displayError('Choose a Friday Ladder JSON file for Table 3 downloaded from this scorekeeper.');
  }
});

async function start() {
  try {
    const response = await fetch('match.json');
    fixture = await response.json();
    match = structuredClone(fixture);
    const stored = localStorage.getItem(storageKey);
    if (stored) match = readMatch(stored);
  } catch {
    displayError(fixture ? 'Could not restore this match. Open a downloaded JSON file to resume.' :
      'Could not load match.json. Reload the page to try again.');
  }
  if (match) render();
}
start();
