const key = 'lantern-rail-v1';
const tripKey = 'lantern-rail-trip-v1';
const $ = selector => document.querySelector(selector);
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const escapeText = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');
const clock = stamp => stamp.slice(11,16);
const day = stamp => `${stamp.slice(8,10)} ${new Date(stamp + 'Z').toLocaleDateString('en-GB', {timeZone:'UTC',month:'short'})}`;
// Both stamps are local wall times. Use a common offset for calendar arithmetic across midnight.
const minutes = (start, end) => (Date.parse(end + 'Z') - Date.parse(start + 'Z')) / 60000;
const duration = n => n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + n % 60 + ' min' : '');
const planner = $('#planner');
const timetable = $('#timetable');
const route = $('#route');
const favorites = $('#favorites');
const announce = message => $('[role=status]').textContent = message;

function download(data, filename) {
  const file = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function service(train) {
  return `<span class="service"><b>${escapeText(train.id)}</b><span>${escapeText(train.name)}</span></span>`;
}
function stop(train, field, station = false) {
  const stamp = train[field];
  const platform = escapeText(train[field+'Platform']);
  const place = escapeText(field === 'departure' ? train.from : train.to);
  return `<span class="stop">
    ${station ? '<strong>' + place + '</strong>' : ''}
    <time datetime="${escapeText(stamp)}"><b>${clock(stamp)}</b> <span>${day(stamp)}</span></time>
    <span class="platform">Platform ${platform}</span>
  </span>`;
}
function times(train, stations = false) {
  return `<span class="times">${stop(train,'departure',stations)}${icon('arrow')}${stop(train,'arrival',stations)}</span>`;
}
function note(train) {
  return `<span class="note">${escapeText(train.note)}</span>`;
}

async function openTimetable() {
  const stored = localStorage.getItem(key);
  const data = stored ? JSON.parse(stored) : await fetch('timetable.json').then(r => r.json());
  const {timetableId, services, minimumTransferMinutes: minimum, origin, changeAt, destination} = data;
  const inbound = services.filter(t => t.from === origin && t.to === changeAt);
  const outbound = services.filter(t => t.from === changeAt && t.to === destination);
  const gap = (a,b) => minutes(a.arrival,b.departure);
  const valid = (a,b) => inbound.includes(a) && outbound.includes(b) && gap(a,b) >= minimum;
  const connections = a => outbound.filter(b => valid(a,b));
  const byId = id => services.find(t => t.id === id);

  let saved = JSON.parse(localStorage.getItem(tripKey));
  if (saved?.timetableId !== timetableId || !valid(byId(saved.first), byId(saved.second))) saved = null;
  let first = byId(saved?.first);
  let second = byId(saved?.second);
  let step = saved ? 'ticket' : 'first';

  function row(train, leg) {
    const start = leg === 'first';
    const active = train === (start ? first : second);
    const available = start || valid(first,train);
    const count = start && connections(train).length;
    const wait = !start && first && gap(first,train);
    let info = '';
    if (start) info = count ? `<b>${count}</b> onward trains` : 'No connection';
    else if (!first) info = '—';
    else if (available) info = `<b>${wait} min</b> to change`;
    else if (wait < 0) info = 'Too early';
    else info = `<b>${wait} min</b> too short`;
    return `<button type="button" class="choice" data-leg="${leg}" data-id="${escapeText(train.id)}"
        aria-pressed="${active}" ${available ? '' : 'disabled'}>
      <span class="mark">${active ? icon('ok') : ''}</span>
      ${service(train)}${times(train)}
      <span class="result ${available && count !== 0 ? 'good' : ''} ${count === 0 ? 'none' : ''}">${info}</span>
    </button>`;
  }

  function renderBoards(cleared) {
    const options = connections(first);
    const missed = outbound.filter(t => !options.includes(t));
    const noConnection = first && !options.length;
    const last = outbound.at(-1);
    const firstOpen = step === 'first';
    const selected = first ? `<button class="compact" data-act="first" aria-label="Change first train ${first.id}">
        <b>${first.id}</b> ${clock(first.departure)} ${icon('arrow')} ${clock(first.arrival)} <span>Change</span></button>` : '';
    const prompt = !first ? 'Choose your first train to see connections.'
      : noConnection ? 'No connection from this train.'
      : `${options.length} connections after arriving at ${clock(first.arrival)} on ${day(first.arrival)}`;
    const recovery = noConnection ? `<div class="missed">
      <strong>Only ${gap(first,last)} minutes to change</strong>
      <p>${first.id} arrives at ${clock(first.arrival)} on ${day(first.arrival)}. The last train, ${last.id}, leaves at ${clock(last.departure)}.</p>
      <button class="action primary" data-act="earlier">Choose an earlier train</button>
    </div>` : '';
    planner.innerHTML = `<div class="boards ${firstOpen ? 'select-first' : 'select-second'}">
      <section aria-labelledby="first-leg" class="first">
        <h2 id="first-leg" tabindex="-1"><span>1</span>Elmbank ${icon('arrow')} North Cross</h2>
        ${selected}
        <div class="board-body">
          <p>${second ? 'Change your first train' : 'Choose your first train'}</p>
          <div class="rows">${inbound.map(t => row(t,'first')).join('')}</div>
        </div>
      </section>
      <section aria-labelledby="second-leg" class="second">
        <h2 id="second-leg" tabindex="-1"><span>2</span>North Cross ${icon('arrow')} Slate Bay</h2>
        <div class="board-body">
          <p>${prompt}</p>
          ${cleared && !noConnection ? '<div class="cleared">' + escapeText(cleared) + ' no longer connects. Choose a new train.</div>' : ''}
          ${recovery}
          <div class="rows">${(first ? options : outbound).map(t => row(t,'second')).join('')}</div>
          ${first ? `<details><summary>${missed.length} unavailable ${missed.length === 1 ? 'train' : 'trains'}</summary>
            <div class="rows">${missed.map(t => row(t,'second')).join('')}</div></details>` : ''}
        </div>
      </section>
    </div>
    ${valid(first,second) ? '<button class="link back" data-act="ticket">Back to trip</button>'
      : saved ? '<button class="link back" data-act="restore">Restore saved trip</button>' : ''}`;
    return prompt;
  }

  function ticketLeg(train, leg) {
    return `<div class="ticket-leg">
      <div class="train-title">${service(train)}
        <button class="link" data-act="${leg}" aria-label="Change ${leg === 'first' ? 'first' : 'onward'} train ${train.id}">Change</button>
      </div>
      ${times(train,true)}${note(train)}
    </div>`;
  }
  function ticket() {
    const current = first.id === saved?.first && second.id === saved?.second;
    const heading = current ? 'Saved trip' : 'Your trip';
    planner.innerHTML = `<section class="ticket-area" aria-labelledby="trip-title">
      <div class="ticket-head">
        <h2 id="trip-title" tabindex="-1">${current ? icon('ok') : ''}${heading}</h2>
        <span>${duration(minutes(first.departure,second.arrival))} total</span>
      </div>
      <div class="ticket">
        ${ticketLeg(first,'first')}
        <div class="transfer">${icon('clock')}<strong>${gap(first,second)} min</strong> to change at North Cross</div>
        ${ticketLeg(second,'second')}
      </div>
      <div class="buttons">
        ${current ? '' : '<button type="button" class="action primary" data-act="save">Save trip</button>'}
        <button type="button" class="action ${current ? 'primary' : ''}" data-act="download">${icon('dl')}Download trip <small>JSON</small></button>
      </div>
      ${saved && !current ? '<button class="link back" data-act="restore">Restore saved trip</button>' : ''}
    </section>`;
    return `${heading}. ${first.id} and ${second.id}. ${gap(first,second)} minutes to change at North Cross.`;
  }

  function render(focus = false, cleared = '') {
    const message = step === 'ticket' ? ticket() : renderBoards(cleared);
    if (!focus) return;
    const target = step === 'ticket' ? $('#trip-title') : $('#'+step+'-leg');
    target.focus({preventScroll:true});
    if (matchMedia('(max-width: 850px)').matches || target.getBoundingClientRect().top < 0) {
      if (step === 'ticket' && matchMedia('(max-width: 680px)').matches) window.scrollTo(0,0);
      else planner.scrollIntoView({block:'start'});
    }
    announce((cleared ? cleared + ' no longer connects. ' : '') + message);
  }
  planner.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    const {id, leg, act} = button.dataset;
    let cleared = '';
    if (leg === 'first') {
      first = byId(id);
      if (second && !valid(first,second)) {
        cleared = second.id;
        second = undefined;
      }
      step = second ? 'ticket' : 'second';
    } else if (leg === 'second') {
      if (!valid(first,byId(id))) return;
      second = byId(id);
      step = 'ticket';
    } else if (act === 'earlier') {
      first = undefined;
      step = 'first';
    } else if (act === 'restore') {
      first = byId(saved.first);
      second = byId(saved.second);
      step = 'ticket';
    } else if (act === 'download' && valid(first,second)) {
      download({timetableId, legs:[first,second], transferMinutes:gap(first,second)},'lantern-rail-trip.json');
      return;
    } else if (act === 'save' && valid(first,second)) {
      saved = {timetableId, first:first.id, second:second.id};
      localStorage.setItem(tripKey, JSON.stringify(saved));
    } else if (['first','second','ticket'].includes(act)) step = act;
    else return;
    render(true,cleared);
  });

  function showTrains() {
    const matching = services.filter(t => (!route.value || route.value === t.from) &&
      (!favorites.checked || data.favorites.includes(t.id)));
    $('#services').innerHTML = matching.map(t => `<article>
      ${service(t)}${times(t,true)}${note(t)}
      <button type="button" class="favorite" aria-label="Favorite ${escapeText(t.id)}" data-id="${escapeText(t.id)}"
        aria-pressed="${data.favorites.includes(t.id)}">${icon('star')}</button>
    </article>`).join('') || '<p class="empty">No trains match. <button class="link" id="reset">Clear filters</button></p>';
    announce(matching.length + ' trains');
  }
  $('#services').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.id === 'reset') {
      route.value = '';
      favorites.checked = false;
      showTrains();
      route.focus();
      return;
    }
    const id = button.dataset.id;
    if (data.favorites.includes(id)) data.favorites = data.favorites.filter(x => x !== id);
    else data.favorites.push(id);
    localStorage.setItem(key, JSON.stringify(data));
    showTrains();
    (Array.from(document.querySelectorAll('.favorite')).find(b => b.dataset.id === id) || favorites).focus();
  });
  route.addEventListener('change',showTrains);
  favorites.addEventListener('change',showTrains);
  $('#download').addEventListener('click',() => download(data,'lantern-rail.json'));
  function view(board) {
    planner.hidden = board;
    timetable.hidden = !board;
    $('#plan').setAttribute('aria-pressed',!board);
    $('#timeboard').setAttribute('aria-pressed',board);
    if (board) showTrains();
  }
  $('#plan').addEventListener('click',() => view(false));
  $('#timeboard').addEventListener('click',() => view(true));
  render();
}
openTimetable();
