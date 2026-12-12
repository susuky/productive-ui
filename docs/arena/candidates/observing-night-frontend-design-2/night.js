'use strict';

const $ = selector => document.querySelector(selector);
const key = 'hollow-ridge.observing-night.v1';
const mobile = matchMedia('(max-width: 900px)');
const statuses = ['planned', 'observed', 'skipped'];
let night, selected, pending;
const next = () => night.targets.find(t => t.status === 'planned');
const sheet = $('#sheet');
const search = $('#search-input');
const notes = $('#notes');
const queue = $('#targets');
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const text = (selector, value) => { $(selector).textContent = value };
const announce = message => text('#announce', message);
const label = t => t.name + ' (' + t.id + ')';
const folded = str => str.toLowerCase().normalize('NFKD').replace(/[\s\u0300-\u036f'’.-]+/g, '');
function matches(t) {
  const q = folded(search.value);
  return folded(t.name).includes(q) || folded(t.id).includes(q);
}

function valid(data) {
  const string = value => typeof value === 'string' && value.trim() !== '';
  return data && ['sessionId','club','site','night'].every(k => string(data[k])) &&
    typeof data.synthetic === 'boolean' &&
    Array.isArray(data.targets) && data.targets.length > 0 &&
    data.targets.every(t => t && ['id','name','type','constellation'].every(k => string(t[k])) &&
      statuses.includes(t.status) && typeof t.note === 'string' && Number.isFinite(t.minutes)) &&
    new Set(data.targets.map(t => t.id)).size === data.targets.length;
}

function message(value = '') {
  $('#error').hidden = !value;
  text('#error', value);
}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(night));
    $('#save').innerHTML = icon('check') + 'Saved locally';
  } catch {
    text('#save', 'Storage full. Download JSON.');
  }
}

function load(data) {
  night = data;
  selected = next() || night.targets[0];
  search.value = '';
  text('#club', night.club);
  text('.phone-club', night.club);
  text('#site', night.site);
  const date = new Date(night.night + 'T12:00:00');
  text('#date', isNaN(date) ? night.night : date.toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'}));
  $('#date').dateTime = night.night;
  $('#sample').hidden = !night.synthetic;
  document.title = 'Observing night | ' + night.club;
  message();
  $('#download-night').disabled = false;
  save();
  render();
}

function setStatus(element, target) {
  const state = target === next() ? 'next' : target.status;
  element.dataset.state = state;
  element.innerHTML = {
    next: icon('spark') + 'Next up',
    planned: 'Planned',
    observed: icon('check') + 'Observed',
    skipped: icon('skip') + 'Skipped'
  }[state];
}

function renderNext() {
  const target = next();
  const hero = $('#mobile-next');
  hero.disabled = !target;
  text('#mobile-next small', target ? 'Next up' : 'Night complete');
  text('#mobile-next strong', target ? target.name : 'All targets logged');
  text('#mobile-next span span', target ? target.id + '   /   ' + target.minutes + ' min' : '');
  if (mobile.matches) drawEyepiece($('#mobile-next canvas'), target || night.targets[0]);
}

function renderDetail() {
  const t = selected;
  if (!t) return;
  const planned = t.status === 'planned';
  setStatus($('#current-status'), t);
  text('#index', (night.targets.indexOf(t) + 1) + ' of ' + night.targets.length);
  text('#name', t.name);
  text('#catalog', t.id);
  text('#type', t.type);
  text('#constellation', t.constellation);
  text('#minutes', t.minutes + ' min');
  $('#minutes').title = 'Club estimate';
  if (notes.value !== t.note) notes.value = t.note;
  notes.setAttribute('aria-label', 'Notes for ' + label(t));
  $('#observe').hidden = $('#skip-target').hidden = !planned;
  $('#restore').hidden = planned;
  if (!planned) text('#restore span', t.status === 'observed' ? 'Undo observation' : 'Undo skip');
  const upNext = next();
  $('#jump').hidden = !upNext || t === upNext;
  if (upNext) text('#jump strong', label(upNext));
  $('#complete').hidden = Boolean(upNext);
  if (!mobile.matches || sheet.open) drawEyepiece($('.illustration canvas'), t);
}

function renderQueue() {
  const filtered = night.targets.filter(matches);
  for (const status of statuses) {
    text('#' + status + '-count', night.targets.filter(t => t.status === status).length + ' ' + status);
  }
  $('#clear').hidden = !search.value;
  $('#matches').hidden = !search.value || !filtered.length;
  text('#matches', filtered.length + ' of ' + night.targets.length + ' shown. Arrows reorder the full queue.');
  $('#empty').hidden = filtered.length > 0;
  const rows = document.createDocumentFragment();
  for (const t of filtered) {
    const i = night.targets.indexOf(t);
    const item = $('#row').content.firstElementChild.cloneNode(true);
    const open = item.querySelector('.select');
    item.value = i + 1;
    item.dataset.id = t.id;
    item.querySelector('.number').textContent = i + 1;
    item.querySelector('strong').textContent = t.name;
    item.querySelector('.id').textContent = t.id;
    item.querySelector('.duration').textContent = t.minutes + ' min';
    item.querySelector('.duration').title = 'Club estimate';
    setStatus(item.querySelector('.status'), t);
    open.title = 'Open ' + label(t);
    open.setAttribute('aria-keyshortcuts', 'Alt+ArrowUp Alt+ArrowDown');
    open.onclick = event => {
      show(t);
      if (!mobile.matches && event.detail === 0) $('#name').focus();
    };
    item.onkeydown = event => {
      if (event.altKey && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        move(t, event.key === 'ArrowUp' ? -1 : 1, '0');
      }
    };
    for (const b of item.querySelectorAll('[data-move]')) {
      const step = Number(b.dataset.move);
      b.disabled = !night.targets[i + step];
      const description = 'Move ' + label(t) + (step < 0 ? ' up' : ' down');
      b.title = description;
      b.setAttribute('aria-label', description);
      b.onclick = () => move(t, step, b.dataset.move);
    }
    rows.append(item);
  }
  queue.replaceChildren(rows);
  highlight();
}

function highlight() {
  for (const row of queue.children) {
    const isActive = !mobile.matches && row.dataset.id === selected.id;
    row.classList.toggle('selected', isActive);
    row.querySelector('.select').setAttribute('aria-current', String(isActive));
  }
}

function render() {
  renderNext();
  renderDetail();
  renderQueue();
}

function show(t) {
  selected = t;
  if (mobile.matches && !sheet.open) {
    sheet.append($('#detail'));
    sheet.showModal();
  }
  renderDetail();
  highlight();
  if (sheet.open) sheet.scrollTop = 0;
  announce('Selected ' + label(t) + ', ' + t.status);
}

function move(t, step, focusMove) {
  const i = night.targets.indexOf(t);
  const j = i + step;
  if (!night.targets[j]) return;
  [night.targets[i], night.targets[j]] = [night.targets[j], night.targets[i]];
  selected = t;
  save();
  render();
  const item = Array.from(queue.children).find(row => row.dataset.id === t.id);
  const preferred = item.querySelector('[data-move="' + focusMove + '"]:enabled');
  const control = preferred || item.querySelector('.select');
  control.focus({preventScroll: true});
  control.scrollIntoView({block: 'nearest'});
  announce(label(t) + ' moved to position ' + (j + 1) + ' of ' + night.targets.length);
}

function result(status) {
  selected.status = status;
  save();
  render();
  const after = next();
  announce(label(selected) + ' ' + status + '. ' + (after ? 'Next up ' + label(after) : 'Night complete.'));
  const focus = status === 'planned' ? $('#observe') : $('#restore');
  focus.focus({preventScroll: true});
  if (sheet.open) $('.object').scrollIntoView({block:'nearest'});
}

notes.oninput = () => {
  selected.note = notes.value;
  save();
};
$('#observe').onclick = () => result('observed');
$('#skip-target').onclick = () => result('skipped');
$('#restore').onclick = () => result('planned');
$('.close').onclick = () => sheet.close();
sheet.onclick = event => {
  if (event.target === sheet && event.clientY < sheet.getBoundingClientRect().top) sheet.close();
};
sheet.addEventListener('close', () => {
  $('#desktop-detail').append($('#detail'));
  if (!mobile.matches) renderDetail();
  if (mobile.matches && document.activeElement === document.body) {
    const row = Array.from(queue.children).find(row => row.dataset.id === selected.id);
    if (row) row.querySelector('.select').focus({preventScroll:true});
  }
});
$('#mobile-next').onclick = () => show(next());
$('#jump').onclick = () => {
  const target = next();
  if (!matches(target)) {
    search.value = '';
    renderQueue();
  }
  show(target);
  $('#name').focus({preventScroll:true});
};
mobile.onchange = () => {
  if (sheet.open) sheet.close();
  if (night) render();
};

search.oninput = () => {
  if (!night) return;
  const firstMatch = night.targets.find(matches);
  if (firstMatch && !matches(selected)) selected = firstMatch;
  renderQueue();
  renderDetail();
  announce(queue.children.length + ' matching targets');
};
$('#clear').onclick = $('#show-all').onclick = () => {
  search.value = '';
  search.oninput();
  search.focus();
};

$('#download-night').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(night, null, 2) + '\n'], {type:'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = night.sessionId + '-' + night.night + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
};
$('#open').onclick = () => $('#file').click();
$('#file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (!valid(data)) throw new Error('Invalid night');
    pending = data;
    text('#file-description', data.club + ', ' + data.night + '. ' + data.targets.length + ' targets.');
    message();
    $('#import').returnValue = '';
    $('#import').showModal();
  } catch {
    message('Could not open this file. Choose a night JSON with complete targets and unique catalog IDs.');
  }
};
$('#import').onclose = () => {
  if ($('#import').returnValue === 'open') {
    load(pending);
    announce('Opened ' + night.club + ', ' + night.night);
  }
  pending = null;
};

async function start() {
  $('#download-night').disabled = true;
  let stored;
  try { stored = JSON.parse(localStorage.getItem(key)); } catch { stored = null; }
  if (valid(stored)) load(stored);
  else {
    const response = await fetch('night.json');
    load(await response.json());
  }
}
start().catch(() => message('Could not load the sample. Open a night JSON or reload the page.'));
