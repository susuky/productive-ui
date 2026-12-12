const key = 'lantern-rail-v1';
const tripKey = key + '-trip';
const $ = selector => document.querySelector(selector);
const route = $('#route');
const favorites = $('#favorites');
const ticket = $('#ticket');
const icon = id => '<svg aria-hidden="true" class="icon"><use href="#' + id + '"/></svg>';
const clock = stamp => stamp.slice(11, 16);
const day = stamp => Number(stamp.slice(8, 10)) + ' Feb';
const escapeHTML = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const phone = () => matchMedia('(max-width: 1000px)').matches;

function download(data, name) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function stop(train, field) {
  const stamp = train[field];
  const platform = escapeHTML(train[field + 'Platform']);
  return '<span class="stop"><time datetime="' + stamp + '">' + clock(stamp) + '</time>' +
    '<span class="meta"><span>' + day(stamp) + '</span> <span class="platform"><span class="sr">Platform </span>' +
    '<span aria-hidden="true">Pl. </span>' + platform + '</span></span></span>';
}

function times(train) {
  return '<span class="times">' + stop(train, 'departure') + icon('arrow') + stop(train, 'arrival') + '</span>';
}

// Treat both stamps as coordinates on a local calendar, independent of the device's zone.
function between(a, b) {
  return (Date.parse(b.departure + 'Z') - Date.parse(a.arrival + 'Z')) / 60000;
}

async function openTimetable() {
  const saved = localStorage.getItem(key);
  const timetable = saved ? JSON.parse(saved) : await fetch('timetable.json').then(response => response.json());
  const {services, origin, changeAt, minimumTransferMinutes: minimum} = timetable;
  const trains = station => services.filter(train => train.from === station);
  const stored = JSON.parse(localStorage.getItem(tripKey) || '{}');
  let first = trains(origin).find(train => train.id === stored.first);
  const allowed = train => first && train && between(first, train) >= minimum;
  let next = trains(changeAt).find(train => train.id === stored.next && allowed(train));
  const isFavorite = train => timetable.favorites.includes(train.id);
  const matches = train => !favorites.checked || isFavorite(train);
  const valid = () => trains(changeAt).filter(allowed);
  const status = message => { $('#status').textContent = message; };
  const action = (name, label) => '<button class="text-action" data-action="' + name + '">' + label + '</button>';
  const linked = () => first && next && allowed(next);

  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify(timetable));
      localStorage.setItem(tripKey, JSON.stringify({first: first?.id, next: next?.id}));
      $('#alert').replaceChildren();
    } catch {
      $('#alert').innerHTML = 'Changes could not be saved on this device. ' + action('save', 'Try again');
    }
  }

  function leg(train, field) {
    return '<div class="leg"><div class="leg-name"><b>' + escapeHTML(train.id) + '</b> ' +
      escapeHTML(train.from) + ' → ' + escapeHTML(train.to) + ' ' + action(field, 'Change<span class="sr"> ' +
      (field === 'first' ? 'first' : 'onward') + ' train</span>') + '</div>' + times(train) + '</div>';
  }

  function renderTicket() {
    ticket.hidden = !linked();
    if (ticket.hidden) {
      ticket.replaceChildren();
      return;
    }
    const saved = !$('#alert').textContent;
    ticket.innerHTML = '<div class="ticket-head"><h2>' + (saved ? icon('tick') + ' Trip saved' : 'Your trip') +
      '</h2><button id="download-trip">' + icon('down') + ' Download trip</button></div>' +
      '<div class="legs">' + leg(first, 'first') +
      '<p class="transfer">' + icon('clock') + between(first, next) + ' min change<span> at North Cross</span></p>' +
      leg(next, 'next') + '</div>';
  }

  function row(train, onward) {
    const chosen = train === first || train === next;
    const id = escapeHTML(train.id);
    const name = escapeHTML(train.name);
    const minutes = onward && first ? between(first, train) : null;
    const blocked = onward && !allowed(train);
    const gap = minutes === null ? '' : minutes < 0 ? 'Left earlier' :
      minutes + ' min' + (blocked ? ' · too short' : '');
    return '<div class="row' + (chosen ? ' selected' : '') + (blocked && first ? ' missed' : '') + '">' +
      '<button class="choose" id="pick-' + id + '" data-train="' + id + '" aria-pressed="' + chosen + '"' + (blocked ? ' disabled' : '') + '>' +
      '<span class="sr">' + (onward ? 'Onward train ' : 'First train ') + '</span><span class="radio">' + (chosen ? icon('tick') : '') + '</span>' +
      '<span class="identity"><span class="number">' + id + '</span>' +
      (gap ? '<span class="gap">' + gap + '</span>' : '') + '<span class="name">' + name + '</span></span>' +
      times(train) + '</button>' +
      '<button class="info" data-note="' + id + '" aria-label="Service note for ' + id + '" title="Service note for ' + id +
      '" aria-haspopup="dialog">' + icon('info') + '</button>' +
      '<button class="star" data-star="' + id + '" aria-pressed="' + isFavorite(train) +
      '" aria-label="Favorite ' + id + '" title="Favorite ' + id + '">' + icon('star') + '</button></div>';
  }

  function render() {
    const a = $('#first'), b = $('#onward');
    const choices = valid();
    const on = trains(changeAt).filter(matches);
    const from = trains(origin).filter(matches);
    a.hidden = route.value === changeAt;
    b.hidden = route.value === origin;
    const empty = '<p class="empty">No trains match. ' + action('all', 'Show all trains') + '</p>';
    a.querySelector('.rows').innerHTML = from.map(train => row(train, false)).join('') || empty;
    b.querySelector('.rows').innerHTML = on.map(train => row(train, true)).join('') || empty;
    $('#first-caption').innerHTML = b.hidden && first ? action('onward', 'Show onward trains →') :
      first ? 'Selected <b>' + escapeHTML(first.id) + '</b> · Arrives ' + day(first.arrival) + ' at ' + clock(first.arrival) :
      'Choose your first train';
    let context = '';
    const arrival = first && escapeHTML(first.id) + ' arrives ' + day(first.arrival) + ' at ' + clock(first.arrival);
    if (!first) {
      context = a.hidden ? 'Choose a first train to see connections. ' + action('first', 'Show first trains') : '';
    } else if (!choices.length) {
      context = '<strong>No connection.</strong> ' + arrival + '. The last departure leaves too soon. ' + action('earlier', 'Choose an earlier train');
    } else if (!choices.some(matches)) {
      context = 'No connections in favorites. ' + action('all', 'Show all trains');
    } else {
      context = '<span' + (a.hidden ? '' : ' class="compact"') + '>' + arrival + ' · ' + action('first','Change<span class="sr"> first train</span>') + '</span>';
    }
    $('#connection').innerHTML = context;
    $('#connection').classList.toggle('warning', !!first && !choices.length);
    $('#change-caption').textContent = (first ? choices.length + ' catchable · ' : '') + minimum + ' min minimum change';
    renderTicket();
  }

  function reveal(node, target) {
    target?.focus({preventScroll:true});
    node.scrollIntoView({block:'start'});
    if (target && target.getBoundingClientRect().bottom > innerHeight - 6) {
      target.scrollIntoView({block:'center'});
    }
  }

  function select(train) {
    const previous = next;
    if (train.from === origin) {
      first = train;
      if (!allowed(next)) next = undefined;
    } else if (allowed(train)) {
      next = train;
    } else return;
    persist();
    render();
    const selected = $('#pick-' + train.id);
    if (linked()) {
      status(ticket.querySelector('h2').textContent + '. ' + first.id + ' and ' + next.id + ', ' + between(first, next) + ' minute change.');
      reveal(ticket, $('#download-trip'));
      return;
    }
    const options = valid();
    status((previous ? previous.id + ' cleared. ' : '') + (options.length ? options.length + ' connections for ' + first.id : 'No connection. Choose an earlier train.'));
    selected.focus({preventScroll:true});
    if (route.value !== origin && (phone() || !options.length || $('#onward').getBoundingClientRect().top < 0)) {
      const focus = $('#onward .choose:enabled') || $('#connection button');
      reveal($('#onward'), focus);
    } else if (route.value === origin) {
      reveal($('#first'), $('#first-caption button'));
    }
  }

  function navigate(which) {
    if (which === 'save') {
      persist();
      renderTicket();
      if (linked()) $('#download-trip').focus();
      return;
    }
    const onward = which === 'next' || which === 'onward';
    if (which === 'all' || which === 'earlier' || (onward ? !isFavorite(next || {}) : !isFavorite(first || {}))) favorites.checked = false;
    if (which === 'all' || route.value !== (onward ? changeAt : origin)) route.value = '';
    render();
    if (which === 'all') {
      reveal($('.tools'), route);
      return;
    }
    const area = onward ? $('#onward') : $('#first');
    const selected = which === 'earlier' ? null : area.querySelector('.selected .choose');
    reveal(area, selected || area.querySelector('.choose:enabled') || area.querySelector('button'));
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {train, star, note, action} = button.dataset;
    const service = services.find(s => s.id === (train || star || note));
    if (train) select(service);
    if (action) navigate(action);
    if (star) {
      timetable.favorites = isFavorite(service) ? timetable.favorites.filter(id => id !== star) : [...timetable.favorites, star];
      persist();
      render();
      const focus = document.querySelector('[data-star="' + CSS.escape(star) + '"]') || favorites;
      focus.focus();
      status(star + (isFavorite(service) ? ' added to' : ' removed from') + ' favorites.');
    }
    if (note) {
      $('#service').textContent = service.id + ' · ' + service.name;
      $('#note p').textContent = service.note;
      $('#note').showModal();
    }
    if (button.id === 'download') download(timetable, 'lantern-rail.json');
    if (button.id === 'download-trip' && linked()) {
      download({timetableId: timetable.timetableId, legs: [first, next], transferMinutes: between(first, next)}, 'lantern-trip.json');
    }
  });
  for (const control of [route, favorites]) control.addEventListener('change', render);
  render();
}
openTimetable();
