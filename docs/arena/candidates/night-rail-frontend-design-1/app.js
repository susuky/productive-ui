const key = 'lantern-rail-v1';
const tripKey = 'lantern-rail-trip-v1';
const $ = id => document.getElementById(id);
const icon = name => '<svg aria-hidden="true" class="icon"><use href="#i-' + name + '"/></svg>';
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// Compare the printed calendar dates and times, independent of the device's time zone.
const minutes = (a, b) => (Date.parse(b + 'Z') - Date.parse(a + 'Z')) / 60000;
const day = stamp => new Date(stamp + 'Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'UTC'});
const time = stamp => '<time datetime="' + esc(stamp) + '">' + esc(stamp.slice(11, 16)) + '</time>';

async function openTimetable() {
  const stored = localStorage.getItem(key);
  const data = stored ? JSON.parse(stored) : await fetch('timetable.json').then(r => r.json());
  const { services, timetableId, origin, changeAt, destination, minimumTransferMinutes: minimum } = data;
  const from = (a, b) => services.filter(t => t.from === a && t.to === b)
    .sort((x, y) => x.departure.localeCompare(y.departure));
  const inbound = from(origin, changeAt);
  const outbound = from(changeAt, destination);
  const saved = JSON.parse(localStorage.getItem(tripKey) || '{}');
  let first = inbound.find(t => t.id === saved.first);
  const wait = t => minutes(first.arrival, t.departure);
  const connections = t => outbound.filter(service => minutes(t.arrival, service.departure) >= minimum);
  const possible = () => first ? connections(first) : [];
  let onward = possible().find(t => t.id === saved.onward);
  let stage = !first ? 'first' : onward ? 'done' : 'onward';
  let notice = '';

  function favorite(t) {
    const id = esc(t.id);
    return `<button type="button" class="star" data-favorite="${id}" aria-label="Favorite ${id}" aria-pressed="${data.favorites.includes(t.id)}" title="Favorite ${id}">${icon('star')}</button>`;
  }

  function option(t, leg) {
    const isFirst = leg === 'first';
    const selected = (isFirst ? first : onward) === t;
    const count = isFirst ? connections(t).length : 0;
    const detail = isFirst
      ? `<span class="count ${count ? '' : 'miss'}">${count ? count + ' connections' : 'No connection'}</span>`
      : `<span class="wait">${icon('clock')}${wait(t)} min change</span>`;
    const end = (stamp, platform) => `<span class="end">${time(stamp)}<small>${day(stamp)} <span>Plat. ${esc(platform)}</span></small></span>`;
    return `<div class="service ${selected ? 'selected' : ''}">
      ${favorite(t)}
      <button type="button" data-leg="${leg}" data-id="${esc(t.id)}" aria-pressed="${selected}" class="choose">
        <span class="name"><strong>${esc(t.id)}</strong> ${esc(t.name)}</span>
        ${detail}
        <span class="hours">
          <span class="sr">Depart ${esc(t.from)} </span>${end(t.departure, t.departurePlatform)}
          <span class="track" aria-hidden="true"></span>
          <span class="sr"> Arrive ${esc(t.to)} </span>${end(t.arrival, t.arrivalPlatform)}
        </span>
        ${icon(selected ? 'check' : 'next')}
      </button>
    </div>`;
  }

  function change(leg, text = 'Change') {
    const what = leg === 'first' ? 'first' : 'onward';
    return `<button class="link" data-change="${leg}" aria-label="${text === 'Change' ? 'Change ' + what + ' train' : text}">${text}</button>`;
  }
  function ticketLeg(t, leg) {
    const stop = (station, stamp, platform) => `<div class="stop">
      <span>${time(stamp)}<small>${day(stamp)}</small></span>
      <span>${esc(station)}</span><span class="platform">Plat. ${esc(platform)}</span>
    </div>`;
    return `<div class="ticket-leg">
      <div class="bar"><h3><strong>${esc(t.id)}</strong> ${esc(t.name)}</h3>${change(leg)}</div>
      ${stop(t.from, t.departure, t.departurePlatform)}
      ${stop(t.to, t.arrival, t.arrivalPlatform)}
    </div>`;
  }
  function renderTicket() {
    const placeholder = (start, end, description) =>
      `<div class="empty-leg"><h3>${esc(start)} ${icon('arrow')} ${esc(end)}</h3><p>${description}</p></div>`;
    $('ticket').innerHTML = `<div class="pass">
      <div class="ticket-top bar">
        <h2 id="ticket-heading" tabindex="-1">Your trip</h2>
        ${onward ? `<span class="saved">${icon('check')}Saved on device</span>` : icon('train')}
      </div>
      ${first ? ticketLeg(first, 'first') : placeholder(origin, changeAt, 'Choose your first train')}
      <div class="perforation"><span>${icon('clock')}${onward ? wait(onward) + ' min to change' : minimum + ' min minimum change'}</span></div>
      ${onward ? ticketLeg(onward, 'onward') : placeholder(changeAt, destination,
        !first ? 'Choose from connecting trains' : possible().length ? 'Choose an onward train' : 'No connection from ' + esc(first.id))}
      <div class="action"><button id="download-trip" class="primary" ${onward ? '' : 'disabled'}>${icon('download')}Download trip JSON</button></div>
    </div>`;
    $('download-trip').addEventListener('click', () => {
      if (!first || !possible().includes(onward)) return;
      download('lantern-rail-trip.json', {timetableId, legs: [first, onward], transferMinutes: wait(onward)});
    });
  }

  function renderPlan(focus = false) {
    const next = stage !== 'first';
    const list = next ? possible() : inbound;
    const allMissed = next && !list.length;
    const title = allMissed ? 'No connection' : next ? 'Choose an onward train' : 'Choose your first train';
    const earliest = next ? new Date(Date.parse(first.arrival + 'Z') + minimum * 60000).toISOString().slice(0, 16) : '';
    const routeLine = next ? `${esc(changeAt)} ${icon('arrow')} ${esc(destination)}` :
      `${esc(origin)} ${icon('arrow')} ${esc(changeAt)}`;
    $('planner').classList.toggle('done', stage === 'done');
    $('choices').innerHTML = `
      <div class="bar"><h2 tabindex="-1" id="choice-heading">${title}</h2>
        ${onward && stage !== 'done' ? '<button class="link back" data-change="done">View trip</button>' : ''}
      </div>
      <div class="route-line">${routeLine}</div>
      ${next ? `<div class="first-line">
        <span><b>${esc(first.id)}</b> arrives ${time(first.arrival)} on ${day(first.arrival)}</span>
        ${change('first')}
      </div>` : ''}
      ${notice ? `<p class="notice">${esc(notice)}</p>` : ''}
      ${allMissed ? `<div class="no-train">
        <p>You need a departure at or after <b>${time(earliest)} on ${day(earliest)}</b>. The last train leaves at ${time(outbound.at(-1).departure)} on ${day(outbound.at(-1).departure)}.</p>
        <button class="primary" data-change="first">Choose an earlier train</button>
      </div>` : `<div class="list">${list.map(t => option(t, next ? 'onward' : 'first')).join('')}</div>`}
      ${next && !allMissed ? `<p class="cutoff">${icon('clock')}<span>Earliest departure ${time(earliest)} on ${day(earliest)} with a ${minimum} min change.</span></p>` : ''}`;
    renderTicket();
    if (focus) {
      const heading = stage === 'done' ? $('ticket-heading') : $('choice-heading');
      heading.focus({preventScroll: true});
      const top = $('planner').getBoundingClientRect().top;
      if (top < 0 || window.innerWidth <= 760) revealPlan();
    }
  }

  function revealPlan() {
    const panel = $('planner').getBoundingClientRect();
    const y = panel.top + scrollY;
    window.scrollTo({top: y + panel.height <= innerHeight ? 0 : y - 12, behavior: 'instant'});
  }

  function renderTable() {
    const rows = services.filter(t => (!$('route').value || t.from === $('route').value)
      && (!$('favorites').checked || data.favorites.includes(t.id)));
    const point = (name, stamp, platform) => `<div class="board-stop">${esc(name)}<span>${time(stamp)} ${day(stamp)} <span>Plat. ${esc(platform)}</span></span></div>`;
    $('trains').innerHTML = rows.length ? rows.map(t => `<article class="board-row">
      ${favorite(t)}<h3><strong>${esc(t.id)}</strong> ${esc(t.name)}</h3>
      <div class="board-hours">${point(t.from, t.departure, t.departurePlatform)}
      ${icon('arrow')}${point(t.to, t.arrival, t.arrivalPlatform)}</div>
      <p>${esc(t.note)}</p>
    </article>`).join('') : '<p role="status">No trains match. Try both routes or turn off Favorites only.</p>';
  }

  function show(mode) {
    const plan = mode === 'plan';
    $('plan').setAttribute('aria-pressed', plan);
    $('board').setAttribute('aria-pressed', !plan);
    $('planner').hidden = !plan;
    $('timetable').hidden = plan;
    if (plan) renderPlan();
    else renderTable();
  }

  $('planner').addEventListener('click', event => {
    const button = event.target.closest('[data-change], [data-leg]');
    if (!button) return;
    const { change, leg, id } = button.dataset;
    notice = '';
    if (change) stage = change;
    else {
      if (leg === 'first') {
        first = inbound.find(t => t.id === id);
        if (onward && !possible().includes(onward)) {
          notice = onward.id + ' leaves too early for this connection. Onward train cleared.';
          onward = undefined;
        }
        stage = onward ? 'done' : 'onward';
      } else {
        onward = possible().find(t => t.id === id);
        stage = 'done';
      }
      localStorage.setItem(tripKey, JSON.stringify({ first: first.id, onward: onward?.id }));
    }
    renderPlan(true);
    $('updates').textContent = onward ? 'Trip saved. ' + first.id + ' to ' + onward.id + ', ' + wait(onward) + ' minutes to change.' :
      notice + (first ? possible().length + ' available connections.' : '');
  });
  document.querySelector('main').addEventListener('click', event => {
    const button = event.target.closest('[data-favorite]');
    if (!button) return;
    const id = button.dataset.favorite;
    const remove = data.favorites.includes(id);
    if (remove) data.favorites = data.favorites.filter(value => value !== id);
    else data.favorites.push(id);
    localStorage.setItem(key, JSON.stringify(data));
    button.setAttribute('aria-pressed', !remove);
    if (!$('timetable').hidden && $('favorites').checked && remove) {
      renderTable();
      $('favorites').focus();
    }
    $('updates').textContent = id + (remove ? ' removed from favorites.' : ' added to favorites.');
  });
  $('route').addEventListener('change', renderTable);
  $('favorites').addEventListener('change', renderTable);
  $('plan').addEventListener('click', () => show('plan'));
  $('board').addEventListener('click', () => show('board'));
  $('download').addEventListener('click', () => download('lantern-rail.json', data));
  renderPlan();
  if (onward && window.innerWidth <= 760) revealPlan();
}

function download(name, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

openTimetable();
