'use strict';

const find = selector => document.querySelector(selector);
const open = find('#open');
const download = find('#save');
const picker = find('#file');
const undo = find('#undo');
const editor = find('#editor');
const field = find('#name');
const message = find('#message');

let fixture;
let match;
let state;
let editing;
let storageKey;

// Derive every game boundary and service change from the same ordered rallies.
function score(data) {
  const { players, points, firstServer, bestOf } = data;
  const ids = players.map(player => player.id);
  const needed = Math.floor(bestOf / 2) + 1;
  const games = [];
  const won = [0, 0];
  let current = [0, 0];
  let winner = null;
  for (const id of points) {
    const player = ids.indexOf(id);
    if (player < 0 || winner !== null) throw new Error('Invalid point history');
    current[player]++;
    if (current[player] >= 11 && current[player] - current[1 - player] >= 2) {
      games.push(current);
      won[player]++;
      if (won[player] === needed) winner = player;
      else current = [0, 0];
    }
  }
  const total = current[0] + current[1];
  const changes = total < 20 ? Math.floor(total / 2) : 10 + total - 20;
  const game = games.length + Number(winner === null);
  const server = winner === null ? (ids.indexOf(firstServer) + game - 1 + changes) % 2 : null;
  return { current, games, won, winner, game, server, needed };
}

function readMatch(text) {
  const data = JSON.parse(text);
  const metadata = Object.keys(fixture).filter(key => key !== 'players' && key !== 'points');
  if (metadata.some(key => data[key] !== fixture[key]) ||
      !Array.isArray(data.players) || data.players.length !== 2 ||
      !Array.isArray(data.points)) throw new Error('Wrong match');
  const players = fixture.players.map((original, i) => {
    const { id, name } = data.players[i];
    if (id !== original.id || typeof name !== 'string' || !name.trim()) {
      throw new Error('Wrong player');
    }
    return { ...original, name };
  });
  const result = { ...fixture, players, points: data.points };
  score(result);
  return result;
}

function warn(text = '') {
  message.textContent = text;
  message.hidden = !text;
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(match));
    warn();
  } catch {
    warn('Browser storage is full or unavailable. Download JSON to keep this match.');
  }
}

function stage() {
  const { current: [left, right], won, winner, needed } = state;
  if (winner !== null) return 'Match over';
  if (left === right && left >= 10) return 'Deuce';
  if (Math.max(left, right) >= 10) {
    return won[Number(right > left)] === needed - 1 ? 'Match point' : 'Game point';
  }
  return 'Best of ' + match.bestOf;
}

const views = [0, 1].map(i => {
  const player = find('#player').content.firstElementChild.cloneNode(true);
  const part = selector => player.querySelector(selector);
  const rename = part('.rename');
  const leaf = part('.leaf');
  rename.addEventListener('click', () => {
    editing = i;
    field.value = match.players[i].name;
    find('#update').disabled = false;
    editor.showModal();
    field.select();
  });
  leaf.addEventListener('click', () => {
    if (state.winner !== null) return;
    match.points.push(match.players[i].id);
    commit();
    if (state.winner !== null && document.activeElement === document.body) undo.focus();
  });
  find('#players').append(player);
  return {
    rename, leaf,
    name: part('.name'), won: part('.won'), score: part('.score'),
    tag: part('.tag'), label: part('.tag span'), icon: part('.tag use')
  };
});

function renderPlayer(view, i) {
  const { name } = match.players[i];
  const { current, won, server, winner } = state;
  const wins = won[i];
  const points = String(current[i]);
  view.name.textContent = name;
  view.rename.setAttribute('aria-label', 'Edit name for ' + name);
  view.won.textContent = wins + (wins === 1 ? ' game won' : ' games won');
  view.tag.hidden = i !== server && i !== winner;
  view.icon.setAttribute('href', winner === null ? '#paddle' : '#cup');
  view.label.textContent = winner === null ? 'Serving' : 'Winner';
  view.leaf.disabled = winner !== null;
  view.leaf.setAttribute('aria-label', winner === null
    ? 'Add point for ' + name
    : name + ', ' + points + ' points' + (i === winner ? ', winner' : ''));
  if (view.score.textContent !== points) {
    view.score.textContent = points;
    if (points.length > 2) view.score.style.setProperty('--digits', points.length);
    else view.score.style.removeProperty('--digits');
  }
}

function renderGames() {
  const history = find('#history');
  history.replaceChildren();
  history.hidden = !state.games.length;
  state.games.forEach((result, i) => {
    const row = document.createElement('div');
    row.className = 'result';
    const label = document.createElement('span');
    label.textContent = 'Game ' + (i + 1);
    const values = result.map((points, side) => {
      const value = document.createElement(points > result[1 - side] ? 'strong' : 'span');
      value.textContent = points;
      value.setAttribute('aria-label', match.players[side].name + ', ' + points);
      return value;
    });
    row.append(values[0], label, values[1]);
    history.append(row);
  });
}

function render() {
  state = score(match);
  const { winner, server, game, current, won } = state;
  find('#game').textContent = 'Game ' + game;
  find('#stage').textContent = stage();
  undo.disabled = !match.points.length;
  views.forEach(renderPlayer);
  renderGames();
  const status = winner === null
    ? match.players[server].name + ' serves next.'
    : match.players[winner].name + ' wins the match.';
  const scores = match.players.map(({ name }, i) => name + ' ' + current[i] + ' points, ' + won[i] + ' games');
  find('#announcement').textContent = 'Game ' + game + '. ' + scores.join('. ') + '. ' + status;
}

function commit() {
  persist();
  render();
}

undo.addEventListener('click', () => {
  match.points.pop();
  commit();
});

field.addEventListener('input', () => { find('#update').disabled = !field.value.trim(); });
find('#cancel').addEventListener('click', () => editor.close());
find('form').addEventListener('submit', event => {
  event.preventDefault();
  const name = field.value.trim();
  if (!name) return;
  match.players[editing].name = name;
  editor.close();
  commit();
});

open.addEventListener('click', () => picker.click());
picker.addEventListener('change', async () => {
  const file = picker.files[0];
  if (!file) return;
  picker.value = '';
  try {
    match = readMatch(await file.text());
    commit();
    find('#announcement').textContent = 'Match opened. ' + find('#announcement').textContent;
  } catch {
    warn('Choose a JSON download from this match. Your score is unchanged.');
  }
});

download.addEventListener('click', () => {
  const json = new Blob([JSON.stringify(match, null, 2) + '\n'], { type: 'application/json' });
  const link = document.createElement('a');
  link.download = match.matchId + '.json';
  link.href = URL.createObjectURL(json);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

async function init() {
  const response = await fetch('match.json');
  fixture = await response.json();
  storageKey = 'canal-score:' + fixture.matchId;
  match = structuredClone(fixture);
  try {
    const existing = localStorage.getItem(storageKey);
    if (existing) match = readMatch(existing);
  } catch {
    warn('Could not restore a saved score. Open a previous JSON download to resume.');
  }
  find('#table').textContent = 'Table ' + match.table;
  find('#event').textContent = match.event;
  render();
  find('#match').hidden = false;
  open.disabled = download.disabled = false;
}

init().catch(() => warn('Could not open match.json. Reload to try again.'));
