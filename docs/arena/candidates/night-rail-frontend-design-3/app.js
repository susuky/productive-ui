const key = 'lantern-rail-v1';
const tripKey = 'lantern-rail-trip-v1';
const $ = selector => document.querySelector(selector);
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const escapeText = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const dateFormat = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', timeZone:'UTC'});
const day = stamp => dateFormat.format(Date.parse(stamp + 'Z'));
const time = stamp => '<time datetime="' + stamp + '">' + stamp.slice(11) + '</time>';
// Keep local calendar days and minutes on a single scale, independent of the device time zone.
const minutes = (start, end) => (Date.parse(end + 'Z') - Date.parse(start + 'Z')) / 60000;

function download(name, data) {
  const file = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = name + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function openTimetable() {
  const cached = localStorage.getItem(key);
  const timetable = cached ? JSON.parse(cached) : await fetch('timetable.json').then(r => r.json());
  const {timetableId, origin, changeAt, destination, minimumTransferMinutes: minimum, services} = timetable;
  const departures = services.filter(t => t.from === origin && t.to === changeAt);
  const connections = services.filter(t => t.from === changeAt && t.to === destination);
  const choices = $('#choices');
  const ticket = $('#ticket');
  const route = $('#route');
  const favorites = $('#favorites');
  const planner = $('#planner');
  const narrow = () => window.matchMedia('(max-width: 850px)').matches;
  const announce = message => $('[role=status]').textContent = message;

  let saved = JSON.parse(localStorage.getItem(tripKey));
  let first = departures.find(t => t.id === saved?.first);
  const transfer = train => minutes(first.arrival, train.departure);
  const possible = train => first && train && transfer(train) >= minimum;
  const options = () => connections.filter(possible);
  let onward = options().find(t => t.id === saved?.onward);
  let step = onward ? 'review' : first ? 'onward' : 'first';

  function tripData() {
    if (!possible(onward)) return null;
    return {timetableId, legs:[first, onward], transferMinutes:transfer(onward)};
  }

  function star(train) {
    const active = timetable.favorites.includes(train.id);
    return `<button class="favorite" data-favorite="${train.id}" aria-label="Favorite ${train.id}"
      aria-pressed="${active}" title="${active ? 'Remove from favorites' : 'Add to favorites'}">${icon('star')}</button>`;
  }

  function serviceName(train) {
    return `<span class="name"><b>${train.id}</b>${escapeText(train.name)}</span>`;
  }

  function point(stamp, platform, action) {
    return `<span class="point"><span class="sr">${action}</span>${time(stamp)}<span class="date">${day(stamp)}</span><span class="platform">Platform ${platform}</span></span>`;
  }

  function row(train, full = false) {
    const selected = train === first || train === onward;
    const connecting = train.from === changeAt;
    const tag = full ? 'div' : 'button';
    const attrs = full ? '' : `data-service="${train.id}" aria-pressed="${selected}"`;
    const detail = full ? `<span class="pair">${train.from} ${icon('arrow')} ${train.to}</span>`
      : connecting ? `<span class="wait">${icon('clock')} ${transfer(train)} min transfer</span>` : '';
    return `<div class="train-row">
      <${tag} class="train" ${attrs}>
        ${serviceName(train)}
        ${detail}
        ${point(train.departure, train.departurePlatform, 'Depart')}
        <span class="duration">${minutes(train.departure, train.arrival)} min<span></span></span>
        ${point(train.arrival, train.arrivalPlatform, 'Arrive')}
        <span class="note">${escapeText(train.note)}</span>
        ${full ? '' : icon(selected ? 'tick' : 'chev')}
      </${tag}>
      ${star(train)}
    </div>`;
  }

  function renderChoices() {
    const initial = step === 'first';
    const trains = initial ? departures : options();
    const empty = !trains.length;
    const heading = initial ? 'Choose your first train' : empty ? 'No connection' : 'Choose a connection';
    const from = initial ? origin : changeAt;
    const to = initial ? changeAt : destination;
    const back = !initial ? `<button class="recap" data-edit="first">
      ${icon('back')} ${first.id} arrives ${time(first.arrival)} on ${day(first.arrival)} <strong>Change</strong></button>` : '';
    const cancel = step !== 'review' && possible(onward) ?
      '<button class="cancel" data-edit="review">Back to trip</button>' : '';
    choices.innerHTML = `${back}
      <div class="heading"><h2 tabindex="-1" id="step">${heading}</h2>${cancel}</div>
      <div class="context">
        <span>${from} ${icon('arrow')} ${to}</span>
        <span class="minimum">${icon('clock')} ${minimum} min minimum transfer</span>
      </div>
      ${empty ? `<div class="empty">
        <p>${first.id} arrives at ${changeAt} at <b>${time(first.arrival)} on ${day(first.arrival)}</b>.
        The last train leaves at ${time(connections.at(-1).departure)}, just ${transfer(connections.at(-1))} minutes later.</p>
        <button class="primary" data-edit="first">${icon('back')} Choose an earlier train</button>
      </div>` : `<div class="rows ${initial ? 'first' : 'onward'}">${trains.map(t => row(t)).join('')}</div>`}
    `;
  }

  function stop(station, stamp, platform) {
    return `<div class="stop"><span>${time(stamp)}<small>${day(stamp)}</small></span>
      <strong>${station}</strong><span>Platform ${platform}</span></div>`;
  }

  function leg(train, which) {
    return `<div class="leg">
      <div class="line">${serviceName(train)}<button data-edit="${which}" aria-label="Change ${which} train ${train.id}">Change</button></div>
      ${stop(train.from, train.departure, train.departurePlatform)}
      ${stop(train.to, train.arrival, train.arrivalPlatform)}
    </div>`;
  }

  function placeholder() {
    const earliest = first && new Date(Date.parse(first.arrival + 'Z') + minimum * 60000).toISOString().slice(0, 16);
    const limit = first && options().length ?
      `<div class="transfer">${icon('clock')} Ready to board at ${time(earliest)} on ${day(earliest)}</div>` : '';
    return `${limit}<div class="track">
      ${first ? '' : `<strong>${origin}</strong><span>${icon('train')} First train</span>`}
      <strong>${changeAt}</strong>
      <span>${first && !options().length ? 'No connecting train' : icon('train') + ' Onward train'}</span>
      <strong>${destination}</strong>
    </div>`;
  }

  function renderTicket() {
    const trip = tripData();
    const isSaved = trip && first.id === saved?.first && onward.id === saved?.onward;
    const total = trip && minutes(first.departure, onward.arrival);
    const duration = trip ? `${Math.floor(total / 60)} hr ${total % 60} min` : '';
    const disabled = trip ? '' : ' disabled';
    ticket.innerHTML = `
      <div class="ticket-title"><h2 id="trip" tabindex="-1">Your trip</h2>
        ${trip ? `<span>${icon('clock')} ${duration}</span>` : icon('train')}
      </div>
      ${first ? leg(first, 'first') : ''}
      ${trip ? `<div class="transfer">${icon('clock')} ${trip.transferMinutes} min transfer at ${changeAt}</div>
        ${leg(onward, 'onward')}` : placeholder()}
      <div class="stub">
        <button class="primary" id="save" ${disabled} ${isSaved ? 'disabled' : ''}>${isSaved ? icon('tick') + ' Trip saved' : icon('saveIcon') + ' Save trip'}</button>
        <button class="download" id="trip-download" ${disabled}>${icon('dl')} Download trip</button>
      </div>`;
    if (isSaved) $('#save').classList.add('saved');
  }

  function focusOn(selector) {
    const target = $(selector);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest'});
  }

  function render(move = false) {
    planner.className = step;
    renderChoices();
    renderTicket();
    if (move) {
      const review = step === 'review';
      if (narrow()) {
        (review ? ticket : choices).scrollIntoView({block:'start'});
      }
      focusOn(review ? '#trip' : '#step');
    }
  }

  function selectService(id) {
    if (step === 'first') {
      first = departures.find(t => t.id === id);
      if (!possible(onward)) {
        if (onward) announce(onward.id + ' no longer connects. Choose a new connection.');
        onward = null;
      }
    } else {
      onward = options().find(t => t.id === id);
    }
    step = onward ? 'review' : 'onward';
    render(true);
  }

  function showAll() {
    const visible = services.filter(t => (!route.value || t.from === route.value)
      && (!favorites.checked || timetable.favorites.includes(t.id)));
    $('#count').textContent = visible.length + (visible.length === 1 ? ' train' : ' trains');
    $('#services').innerHTML = visible.length ?
      `<div class="rows full">${visible.map(t => row(t, true)).join('')}</div>` :
      '<div class="empty">No trains match. <button id="reset">Clear filters</button></div>';
  }

  function toggleFavorite(button) {
    const id = button.dataset.favorite;
    const on = timetable.favorites.includes(id);
    if (on) timetable.favorites = timetable.favorites.filter(item => item !== id);
    else timetable.favorites.push(id);
    localStorage.setItem(key, JSON.stringify(timetable));
    if (!planner.hidden) renderChoices();
    else showAll();
    const region = planner.hidden ? $('#all') : choices;
    (region.querySelector(`[data-favorite="${id}"]`) || favorites).focus({preventScroll:!planner.hidden});
    announce(id + (on ? ' removed from favorites' : ' added to favorites'));
  }

  $('#switch').addEventListener('click', () => {
    planner.hidden = !planner.hidden;
    $('#all').hidden = !planner.hidden;
    if (planner.hidden) {
      $('#switch').innerHTML = icon('back') + ' Trip planner';
      showAll();
      focusOn('#timetable');
    } else {
      $('#switch').innerHTML = icon('list') + ' Full timetable';
      $('#services').replaceChildren();
      render();
      focusOn(step === 'review' && narrow() ? '#trip' : '#step');
    }
  });

  route.addEventListener('change', showAll);
  favorites.addEventListener('change', showAll);
  $('main').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {favorite, service, edit} = button.dataset;
    if (favorite) toggleFavorite(button);
    if (service) selectService(service);
    if (edit) {
      step = edit;
      render(true);
    }
    if (button.id === 'save' && tripData()) {
      saved = {first:first.id, onward:onward.id};
      localStorage.setItem(tripKey, JSON.stringify(saved));
      announce('Trip saved. ' + first.id + ' and ' + onward.id);
      renderTicket();
      focusOn('#trip-download');
    }
    if (button.id === 'trip-download' && tripData()) download('lantern-trip', tripData());
    if (button.id === 'download') download('lantern-rail', timetable);
    if (button.id === 'reset') {
      route.value = '';
      favorites.checked = false;
      showAll();
      route.focus();
    }
  });

  render();
  if (step === 'review' && narrow()) ticket.scrollIntoView({block:'start'});
}
openTimetable();
