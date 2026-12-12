'use strict';

const $ = id => document.getElementById(id);
const icon = name => '<svg aria-hidden="true" class="icon ' + name + '"><use href="#' + name + '"/></svg>';
const picker = $('picker');
let supper, historyStack = [], storageKey, timer;
const at = place => supper.guests.find(g => g.place === place);
const byId = id => supper.guests.find(g => g.id === id);
const aisle = place => supper.aislePlaces.includes(place);
const personName = g => g.name + ' (' + g.party + ')';
const badge = g => g.needsAisle ? '<span class="badge">Needs aisle</span>' : '';
const placeName = p => p + (aisle(p) ? ' aisle' : '');
const snapshot = () => supper.guests.map(g => g.place);
function restore(places) {
  supper.guests.forEach((g, i) => { g.place = places[i]; });
}

function notice(message) {
  clearTimeout(timer);
  $('status').textContent = message;
  timer = setTimeout(() => { $('status').textContent = ''; }, 4800);
}

function save(message, focusId) {
  let saved = true;
  try {
    localStorage.setItem(storageKey, JSON.stringify({places:snapshot(), undo:historyStack}));
  } catch { saved = false; }
  if (picker.open) picker.close();
  render();
  if (focusId) {
    const target = $(focusId);
    target.focus({preventScroll:true});
    if (target.matches(":focus-visible")) target.scrollIntoView({block:"nearest"});
  }
  notice(saved ? message : message + ' Download the plan to keep these changes. Browser storage is unavailable.');
}

function guestMarkup(g) {
  return '<span class="person"><span class="identity">' + g.name +
    '<span class="party">' + g.party + '</span></span>' + badge(g) + '</span>' + icon('next');
}

function render() {
  const waiting = supper.guests.filter(g => !g.place);
  const seated = supper.guests.length - waiting.length;
  const capacity = supper.tables.reduce((n,t) => n + t.places.length, 0);
  $('undo').disabled = !historyStack.length;
  $('count').textContent = waiting.length;
  $('totals').textContent = seated + ' seated, ' + (capacity - seated) + ' empty';
  $('waiting').innerHTML = waiting.map(g =>
    '<button class="guest" id="waiting-' + g.id + '" data-guest="' + g.id + '">' +
    guestMarkup(g) + '</button>').join('') || '<p class="all-seated">Everyone has a seat.</p>';
  $('tables').innerHTML = supper.tables.map(t => {
    const empty = t.places.filter(p => !at(p)).length;
    const seats = t.places.map(p => {
      const g = at(p);
      return '<button class="seat" id="seat-' + p + '" data-place="' + p + '">' +
        '<span class="code' + (aisle(p) ? ' aisle-place' : '') + '">' + p +
        (aisle(p) ? '<span class="aisle">Aisle</span>' : '') + '</span>' +
        (g ? guestMarkup(g) : '<span class="free">Empty</span>' + icon('plus')) + '</button>';
    }).join('');
    return '<article aria-labelledby="title-' + t.id + '"><div class="scene"><img alt="" src="' +
      t.name.toLowerCase() + '.svg"><h3 id="title-' + t.id + '">' + t.name + '</h3><p>' +
      (empty ? empty + ' empty' : 'Full') + '</p></div><div class="roster">' + seats + '</div></article>';
  }).join('');
}

// One rule for both directions of the chooser. Check the return leg of every swap.
function unavailable(g, p) {
  const other = at(p);
  if (g.place === p) return personName(g) + ' already sits at ' + p + '.';
  if (!g.place && other) return p + ' is occupied by ' + personName(other) + '. Choose an empty place.';
  if (g.needsAisle && !aisle(p)) return personName(g) + ' needs an aisle place. ' + p + ' is not on the aisle.';
  if (other?.needsAisle && !aisle(g.place)) return personName(other) + ' needs an aisle place and cannot move to ' + g.place + '.';
  return '';
}

function move(g, p) {
  const reason = unavailable(g, p);
  if (reason) {
    $('reason').className = 'error';
    $('reason').textContent = reason;
    return;
  }
  historyStack.push(snapshot());
  const other = at(p);
  const previous = g.place;
  if (other) other.place = previous;
  g.place = p;
  const result = other ?
    personName(g) + ' to ' + p + ', ' + personName(other) + ' to ' + previous + '.' :
    personName(g) + ' seated at ' + p + '.';
  save(result, 'seat-' + p);
}

function option(g, p, pickingGuest) {
  const other = at(p);
  const issue = unavailable(g, p);
  const person = pickingGuest ? g : other;
  const origin = pickingGuest ? g.place : p;
  const locationText = origin ? placeName(origin) : 'Waiting';
  const label = person ? personName(person) : 'Empty';
  const verb = pickingGuest ? (g.place ? 'Move' : 'Seat') :
    (other ? 'Swap with' : (g.place ? 'Move to' : 'Seat at'));
  const action = issue ? 'Unavailable, ' + locationText + ' ' + label + '. ' + issue :
    verb + ' ' + (pickingGuest ? label + ' from ' + locationText + ' to ' + p :
      locationText + ', ' + label);
  const variant = issue ? ' data-blocked="true" title="' + issue + '"' : '';
  const name = person ? person.name + '<span class="party">' + person.party + '</span>' : 'Empty';
  const symbol = issue ? '' : icon(other ? 'swap' : 'plus');
  return '<button class="option' + (!other && !issue && !pickingGuest ? ' open-place' : '') +
    '" data-id="' + g.id + '" data-target="' + p + '" aria-label="' + action + '"' + variant +
    '><span class="dest">' + symbol + locationText + '</span>' + name + '</button>';
}

function group(title, buttons) {
  return buttons.length ? '<h3>' + title + '</h3><div class="grid">' + buttons.join('') + '</div>' : '';
}
function choose(g, empty) {
  clearTimeout(timer);
  $('status').textContent = '';
  $('action').textContent = g ? (g.place ? 'Move ' : 'Seat ') + g.name : 'Seat someone at ' + empty;
  $('subtitle').innerHTML = g ? g.party + (g.place ? ', ' + placeName(g.place) : ', waiting') + ' ' + badge(g) :
    supper.tables.find(t => t.places.includes(empty)).name + (aisle(empty) ? ', aisle' : '');
  $('note').textContent = g?.note || '';
  $('reason').className = '';
  $('reason').textContent = g ? (g.place ?
    'Pick an empty place or a guest to swap.' :
    g.needsAisle ? 'Choose an empty aisle place.' : 'Choose an empty place.') : 'Choose a guest to sit here.';
  if (g?.needsAisle && !g.place && supper.aislePlaces.every(at)) {
    $('reason').textContent = 'All aisle places are taken. Move a guest to free one.';
  }
  $('remove').hidden = !g?.place;
  $('remove').onclick = () => {
    const seat = g.place;
    historyStack.push(snapshot());
    g.place = null;
    save(personName(g) + ' moved to waiting.', 'seat-' + seat);
  };
  let markup = g ? '' : group('Waiting', supper.guests.filter(x => !x.place).map(x => option(x, empty, true)));
  for (const t of supper.tables) {
    markup += group(t.name, g ? t.places.map(p => option(g,p,false)) :
      t.places.map(at).filter(Boolean).map(x => option(x,empty,true)));
  }
  $('choices').innerHTML = markup;
  picker.showModal();
  $('choices').scrollTop = 0;
}

$('choices').onclick = event => {
  const b = event.target.closest('button');
  if (b) move(byId(b.dataset.id), b.dataset.target);
};
$('waiting').onclick = event => {
  const b = event.target.closest('button');
  if (b) choose(byId(b.dataset.guest));
};
$('tables').onclick = event => {
  const b = event.target.closest('button');
  if (b) choose(at(b.dataset.place), b.dataset.place);
};
$('cancel').onclick = $('close-picker').onclick = () => picker.close();
$('undo').onclick = () => {
  if (historyStack.length) {
    restore(historyStack.pop());
    save('Last change undone.', historyStack.length ? 'undo' : 'open');
  }
};

$('download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(supper,null,2) + '\n'], {type:'application/json'}));
  a.download = 'maple-hall-' + supper.date + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('open').onclick = () => $('file').click();

function matches(a,b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => matches(a[k],b[k]));
}

function readPlan(data) {
  const sameEvent = 'Open a Maple Hall supper file with the original tables and guests.';
  if (!Array.isArray(data?.guests) || data.guests.length !== supper.guests.length) throw Error(sameEvent);
  const places = data.guests.map(g => g?.place);
  const used = new Set();
  const allPlaces = supper.tables.flatMap(t => t.places);
  for (const [i,p] of places.entries()) {
    if (p !== null) {
      if (!allPlaces.includes(p)) throw Error('Unknown place for ' + personName(supper.guests[i]) + '.');
      if (used.has(p)) throw Error('Two guests share ' + p + '. Choose a different plan.');
      if (supper.guests[i].needsAisle && !aisle(p)) throw Error(personName(supper.guests[i]) + ' needs an aisle place.');
      used.add(p);
    }
    data.guests[i].place = supper.guests[i].place;
  }
  if (!matches(supper, data)) throw Error(sameEvent);
  return places;
}

$('file').onchange = async () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (!file) return;
  try {
    const places = readPlan(JSON.parse(await file.text()));
    if (!matches(places, snapshot())) historyStack.push(snapshot());
    restore(places);
    save('Plan opened from ' + file.name + '.', 'open');
  } catch (e) {
    notice(e instanceof SyntaxError ? 'Choose a valid JSON seating plan.' : e.message);
  }
};

async function start() {
  supper = await (await fetch('supper.json')).json();
  storageKey = location.pathname.replace(/index\.html$/, '') + supper.eventId;
  $('event').textContent = supper.event;
  $('date').dateTime = supper.date;
  $('date').textContent = new Date(supper.date + 'T12:00:00').toLocaleDateString('en-US', {dateStyle:'full'});
  try {
    const state = JSON.parse(localStorage.getItem(storageKey));
    if (state) {
      restore(state.places);
      historyStack = state.undo;
    }
  } catch {
    notice('Browser storage is unavailable. Download your plan after editing.');
  }
  render();
}
start().catch(() => notice('Could not load supper.json. Reload the page to try again.'));
