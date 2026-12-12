const key = 'lantern-rail-v1';
const tripKey = key + '-trip';
const $ = selector => document.querySelector(selector);
const planner = $('#planner');
const route = $('#route');
const favorites = $('#favorites');
const alertBox = $('#error');
const paths = {
  right: '<path d="m9 5 7 7-7 7"/>',
  forward: '<path d="M2 12h19m-7-7 7 7-7 7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  train: '<rect x="4" y="2" width="16" height="16" rx="4"/><path d="M4 11h16M5 6h14M12 6v5M8 18l-3 4m11-4 3 4M7 20h10M8 14.5h.2m7.6 0h.2"/>',
  star: '<path d="m12 2 3.1 6.4 7.1 1-5.1 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5.1-5 7.1-1z"/>',
  checked: '<path d="m5 12 5 5L20 7"/>',
  down: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  back: '<path d="M21 12H3m7-7-7 7 7 7"/>',
  warning: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v.1"/>'
};
function icon(name) {
  return `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}

const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Use the full local calendar stamps on a common, timezone-independent scale.
const minutes = (from, to) => (Date.parse(to + 'Z') - Date.parse(from + 'Z')) / 60000;

function download(name, data) {
  const file = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function showError(message, retry) {
  alertBox.hidden = false;
  alertBox.querySelector('span').textContent = message;
  $('#retry').onclick = retry;
  alertBox.scrollIntoView({block:'nearest'});
}

async function openTimetable() {
  let timetable;
  let savedTrip;
  try {
    timetable = JSON.parse(localStorage.getItem(key));
    savedTrip = JSON.parse(localStorage.getItem(tripKey));
  } catch {
    showError('Your saved choices could not be read.', () => location.reload());
  }
  if (!timetable) {
    try {
      timetable = await fetch('timetable.json').then(r => r.json());
    } catch {
      planner.textContent = '';
      showError('The train times could not be loaded.', () => location.reload());
      return;
    }
  }

  const {timetableId, services, origin, changeAt, destination, minimumTransferMinutes: minimum} = timetable;
  const forRoute = (from,to) => services.filter(t => t.from === from && t.to === to)
    .sort((a,b) => a.departure.localeCompare(b.departure));
  const starters = forRoute(origin, changeAt);
  const onward = forRoute(changeAt, destination);
  const wait = (a,b) => minutes(a.arrival,b.departure);
  const connections = a => a ? onward.filter(b => wait(a,b) >= minimum) : [];
  let first = starters.find(t => savedTrip?.timetableId === timetableId && t.id === savedTrip.first);
  let second = connections(first).find(t => t.id === savedTrip?.second);
  let step = second ? 3 : first ? 2 : 1;
  let stored = true;

  function persistTrip() {
    try {
      localStorage.setItem(tripKey, JSON.stringify({timetableId, first:first.id, second:second?.id}));
      alertBox.hidden = true;
      stored = true;
    } catch {
      stored = false;
      showError('Trip not saved. Allow site storage, then retry.', () => {
        persistTrip();
        renderPlanner(true);
      });
    }
  }

  function stop(train, departure, station = false) {
    const which = departure ? 'departure' : 'arrival';
    const stamp = train[which];
    const platform = train[which + 'Platform'];
    const city = train[departure ? 'from' : 'to'];
    return `<span class="stop">${station ? '<span class="city">' + escape(city) + '</span>' : ''}
      <time datetime="${escape(stamp)}">
        <strong>${escape(stamp.slice(11,16))}</strong>
        <span class="details"><span class="${stamp.slice(0,10) === starters[0].departure.slice(0,10) ? '' : 'tomorrow'}">${escape(stamp.slice(8,10))} Feb</span>
        <span class="pf"><span class="long">Platform </span><span class="short">P </span>${escape(platform)}</span></span>
      </time></span>`;
  }

  function trainInfo(train, station = false) {
    return `<span class="service">${icon('train')}<span><b>${escape(train.id)}</b><span class="name">${escape(train.name)}</span></span></span>
      ${stop(train,true,station)}
      <span class="journey"><span>${minutes(train.departure,train.arrival)} min</span>${icon('forward')}</span>
      ${stop(train,false,station)}`;
  }

  function favorite(train) {
    return `<button class="favorite" data-fav="${escape(train.id)}" aria-label="Favorite ${escape(train.id)}" aria-pressed="${timetable.favorites.includes(train.id)}" title="Favorite ${escape(train.id)}">${icon('star')}</button>`;
  }

  function option(train) {
    const active = train === (step === 1 ? first : second);
    const options = connections(train);
    const availability = step === 1
      ? options.length
        ? `<b>${options.length} trains</b><span>From ${wait(train,options[0])} min</span>`
        : `<b>No connection</b><span>Only ${wait(train,onward.at(-1))} min</span>`
      : `<b>${wait(first,train)} min</b><span>Change time</span>`;
    return `<div class="option${active?' chosen':''}">
      <button class="pick line" data-id="${escape(train.id)}" aria-pressed="${active}">
        ${trainInfo(train)}
        <span class="match${step === 1 && !options.length ? ' missed':''}">${availability}</span>
        ${icon(active ? 'checked':'right')}
      </button>
      ${favorite(train)}
    </div>`;
  }

  function board() {
    const options = step === 1 ? starters : connections(first);
    const start = escape(step === 1 ? origin : changeAt);
    const end = escape(step === 1 ? changeAt : destination);
    if (!options.length) {
      return `<div class="no-connection">
        ${icon('warning')}<div><h3>No connection to ${end}</h3>
        <p>${escape(first.id)} arrives at ${first.arrival.slice(11)}. The last train leaves at ${onward.at(-1).departure.slice(11)}, just ${wait(first,onward.at(-1))} min later. You need ${minimum} min.</p>
        <button data-change="1" class="primary">${icon('back')} Choose an earlier train</button></div></div>`;
    }
    return `<div class="board">
      <div class="columns line"><span>Train</span><span>${start}</span><span class="dash">${icon('forward')}</span><span>${end}</span><span>${step === 1 ? 'Connections' : 'Transfer'}</span></div>
      ${options.map(option).join('')}
    </div>`;
  }

  function leg(train, number, detail) {
    return `<div class="leg">
      <div class="line">${trainInfo(train,true)}
        <button class="change" data-change="${number}" aria-label="Change ${number === 1 ? 'first' : 'onward'} train ${escape(train.id)}">Change</button>
      </div>
      ${detail ? '<p class="note">' + escape(train.note) + '</p>' : ''}
    </div>`;
  }

  function renderPlanner(moveFocus = false) {
    const complete = step === 3;
    const heading = ['','Choose your first train',connections(first).length ? 'Choose your connection' : 'Change your first train','Your trip'][step];
    const info = complete
      ? (stored ? icon('checked') + 'Trip saved on this device' : 'Trip not saved')
      : icon('clock') + minimum + ' min minimum at ' + escape(changeAt);
    let view = `<div class="intro">
        <h2 id="step" tabindex="-1">${!complete ? '<span class="number">'+step+'</span>':''}${heading}</h2>
        <span class="rule${complete?' saved':''}" role="status">${info}</span>
      </div>`;
    if (complete) {
      view += `<div class="ticket">
        ${leg(first,1,true)}
        <div class="connection">${icon('clock')}<strong>${wait(first,second)} min</strong> at ${escape(changeAt)} <span>Platform ${escape(first.arrivalPlatform)} → ${escape(second.departurePlatform)}</span></div>
        ${leg(second,2,true)}
      </div>
      <div class="actions"><button id="trip-download" class="primary">${icon('down')}Download trip JSON</button></div>`;
    } else {
      if (step === 2) view += '<div class="selected">' + leg(first,1,false) + '</div>';
      if (step === 1 && second) view += `<div class="retained">Onward train ${escape(second.id)} at ${second.departure.slice(11)} stays selected if you can catch it.</div>`;
      view += board();
      if (second) view += '<button class="cancel" data-change="3">Cancel change</button>';
    }
    planner.innerHTML = view;
    if (moveFocus) {
      $('#step').focus({preventScroll:true});
      const bounds = planner.getBoundingClientRect();
      if (alertBox.hidden && (bounds.top < 0 || bounds.bottom > innerHeight)) {
        planner.scrollIntoView({block:'start'});
      }
    }
  }

  function renderSchedule() {
    const rows = services.filter(t => (!route.value || t.from === route.value)
      && (!favorites.checked || timetable.favorites.includes(t.id)));
    $('#trains').innerHTML = rows.map(t => `<div class="train">
      <div class="line">${trainInfo(t,true)}${favorite(t)}</div>
      <p class="note">${escape(t.note)}</p>
      </div>`).join('');
    $('#empty').textContent = rows.length ? '' : 'No trains match.';
  }

  function showTab(isPlan) {
    planner.hidden = !isPlan;
    $('#schedule').hidden = isPlan;
    $(isPlan ? '#browse' : '#plan').removeAttribute('aria-current');
    $(isPlan ? '#plan' : '#browse').setAttribute('aria-current','page');
    if (!isPlan) renderSchedule();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-fav]');
    if (!button) return;
    const id = button.dataset.fav;
    const next = timetable.favorites.includes(id)
      ? timetable.favorites.filter(f => f !== id) : [...timetable.favorites,id];
    try {
      localStorage.setItem(key,JSON.stringify({...timetable, favorites:next}));
    } catch {
      showError('Favorite change not saved for ' + id + '.', () => {
        const target = [...document.querySelectorAll('[data-fav]')].find(b => b.dataset.fav === id);
        target?.click();
      });
      return;
    }
    alertBox.hidden = true;
    timetable.favorites = next;
    document.querySelectorAll('[data-fav]').forEach(b => {
      if (b.dataset.fav === id) b.setAttribute('aria-pressed',next.includes(id));
    });
    if (!$('#schedule').hidden && favorites.checked) {
      renderSchedule();
      favorites.focus();
    }
  });

  planner.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'trip-download' && connections(first).includes(second)) {
      download('lantern-trip.json',{timetableId,legs:[first,second],transferMinutes:wait(first,second)});
      return;
    }
    if (button.dataset.change) {
      step = Number(button.dataset.change);
      renderPlanner(true);
    } else if (button.dataset.id) {
      if (step === 1) {
        first = starters.find(t => t.id === button.dataset.id);
        if (!connections(first).includes(second)) second = undefined;
      } else {
        second = connections(first).find(t => t.id === button.dataset.id);
      }
      step = second ? 3 : 2;
      persistTrip();
      renderPlanner(true);
    }
  });

  $('#plan').onclick = () => showTab(true);
  $('#browse').onclick = () => showTab(false);
  route.onchange = favorites.onchange = renderSchedule;
  $('#download').onclick = () => download('lantern-rail.json',timetable);
  renderPlanner();
  if (second && planner.getBoundingClientRect().bottom > innerHeight) {
    planner.scrollIntoView({block:'start'});
  }
}
openTimetable();
