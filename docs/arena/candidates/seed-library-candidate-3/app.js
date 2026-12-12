'use strict';

const get = id => document.getElementById(id);
const recordsKey = 'seed-library:handouts:1';
const selectedKey = 'seed-library:selected';
const rows = new Map(), drafts = new Map();
const quantity = get('quantity'), search = get('query');
const csv = document.querySelector('.export');
let lots, current, handouts = [];

function readHistory() {
  return JSON.parse(localStorage.getItem(recordsKey) || '[]');
}

function given(lot) {
  return handouts.reduce((n, entry) => n + (entry.id === lot.id ? entry.quantity : 0), 0);
}

function left(lot) {
  return lot.initialPackets - given(lot);
}

function lotButton(lot) {
  const row = document.createElement('button');
  row.className = 'columns row';
  row.innerHTML = '<span class="name">' + specimen(lot.id) +
    '<span><strong></strong><span class="details"></span></span></span>' +
    '<span class="code"></span><span><span class="out"></span><span class="sr"> given</span></span><span><span class="left"></span><span class="sr"> left</span></span>';
  row.querySelector('strong').textContent = lot.variety;
  row.querySelector('.details').textContent = lot.crop + ' · ' + lot.year;
  row.querySelector('.code').textContent = lot.id;
  row.addEventListener('click', () => {
    select(lot);
    row.scrollIntoView({block:'nearest'});
    get('announcement').textContent = lot.variety + ', ' + left(lot) + ' packets left.';
  });
  rows.set(lot, row);
  return row;
}

// Keep the selected line in view when a taller receipt or an error shortens the list.
function revealCurrent() {
  const list = get('rows');
  if (!current || list.scrollHeight <= list.clientHeight) return;
  const row = rows.get(current);
  const top = row.offsetTop - list.scrollTop;
  if (top < 0) list.scrollTop = row.offsetTop;
  else if (top + row.offsetHeight > list.clientHeight) {
    list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  }
}

function report(message = '', invalid = false) {
  get('error').textContent = message;
  quantity.setAttribute('aria-invalid', String(invalid));
  if (message) revealCurrent();
}

function select(lot) {
  if (current !== lot) {
    if (current) drafts.set(current, quantity.value);
    current = lot;
    quantity.value = drafts.get(lot) ?? '1';
    report();
    if (lot) {
      get('tag').textContent = lot.id;
      get('year').textContent = lot.year;
      get('picture').innerHTML = specimen(lot.id);
      get('crop').textContent = lot.crop;
      get('variety').textContent = lot.variety;
      try { sessionStorage.setItem(selectedKey, lot.id); } catch {}
    }
  }
  get('packet').hidden = get('issue').hidden = !lot;
  rows.forEach((row, item) => row.setAttribute('aria-pressed', String(item === lot)));
  refresh();
}

function updateControls() {
  if (!current) return;
  const count = left(current);
  quantity.disabled = get('give').disabled = count === 0;
  get('minus').disabled = count === 0 || quantity.value.trim() === '1';
  get('plus').disabled = count === 0 || quantity.value.trim() === String(count);
  get('give').textContent = count ? 'Give packets' : 'Out of stock';
}

function refresh(note = '') {
  let remain = 0, distributed = 0;
  rows.forEach((row, lot) => {
    const stock = left(lot), out = given(lot);
    remain += stock;
    distributed += out;
    row.querySelector('.out').textContent = out;
    row.querySelector('.left').textContent = stock;
    row.classList.toggle('depleted', stock === 0);
    row.setAttribute('aria-description', lot.id);
  });
  get('totals').innerHTML = '<span>All lots</span> <b>' + remain + '</b> left <i>·</i> <b>' + distributed + '</b> given';
  const last = handouts.at(-1);
  const receipt = last ? last.quantity + ' × ' + lots.find(l => l.id === last.id).variety : '';
  get('undo').disabled = !last;
  get('undo').setAttribute('aria-label', 'Undo last handout' + (last ? ', ' + receipt : ''));
  get('receipt').textContent = note || (last ? 'Gave ' + receipt : 'No handouts yet');
  if (note && last) get('receipt').textContent += ' · Last ' + receipt;
  if (!current) return;
  const count = left(current);
  get('balance').innerHTML = '<b>' + count + '</b> of ' + current.initialPackets + ' packets left';
  const gauge = get('gauge');
  gauge.innerHTML = '<i></i>'.repeat(current.initialPackets);
  for (let i = 0; i < count; i++) gauge.children[i].className = 'full';
  updateControls();
}

function filter() {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  const found = lots.filter(lot => {
    const text = [lot.crop,lot.variety,lot.year,lot.id].join(' ').toLowerCase();
    const matches = terms.every(t => text.includes(t));
    rows.get(lot).hidden = !matches;
    return matches;
  });
  get('rows').hidden = !found.length;
  get('rows').scrollTop = 0;
  get('clear').hidden = !search.value;
  get('empty').hidden = !!found.length;
  get('empty').textContent = 'No matching varieties';
  get('count').textContent = (found.length === 1 ? 'Variety' : 'Varieties') + ' (' + found.length + ')';
  select(found.includes(current) ? current : found[0]);
  if (current) rows.get(current).scrollIntoView({block:'nearest'});
  get('announcement').textContent = found.length + ' results' + (current ? '. Selected ' + current.variety : '');
}

function commit(next, message, undo = false) {
  try {
    localStorage.setItem(recordsKey, JSON.stringify(next));
  } catch {
    report('Could not save. Check browser storage and try again.');
    return;
  }
  handouts = next;
  report();
  if (!undo) quantity.value = '1';
  refresh(undo ? message : '');
  revealCurrent();
  if (!undo && quantity.disabled) get('undo').focus();
  else if (undo && get('undo').disabled) {
    if (current && !quantity.disabled) quantity.focus();
    else search.focus();
  }
  get('announcement').textContent = message + (current ? '. ' + left(current) + ' left for ' + current.variety : '');
}

function give(event) {
  event.preventDefault();
  if (!current || !left(current)) return;
  const value = quantity.value.trim(), amount = Number(value);
  if (!/^\d+$/.test(value) || amount < 1 || amount > left(current)) {
    report('Enter a whole number from 1 to ' + left(current) + '.', true);
    quantity.focus();
    quantity.select();
    return;
  }
  commit([...handouts, { id:current.id, quantity:amount }], 'Gave ' + amount + ' × ' + current.variety);
}

function undo() {
  const last = handouts.at(-1);
  if (!last) return;
  const lot = lots.find(l => l.id === last.id);
  commit(handouts.slice(0, -1), 'Returned ' + last.quantity + ' × ' + lot.variety, true);
}

function step(change) {
  const amount = Number(quantity.value);
  quantity.value = Number.isInteger(amount) ? Math.max(1, Math.min(left(current), amount + change)) : 1;
  report();
  updateControls();
}

function download() {
  const fields = ['id','crop','variety','year','initialPackets','givenPackets','remainingPackets'];
  const data = lots.map(lot => [lot.id,lot.crop,lot.variety,lot.year,lot.initialPackets,given(lot),left(lot)]);
  const quote = value => /[",\r\n]/.test(value) ? '"' + value.replaceAll('"','""') + '"' : value;
  const body = [fields,...data].map(row => row.map(quote).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF',body,'\r\n'],{type:'text/csv;charset=utf-8'}));
  a.download = 'seed-library.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function openLibrary() {
  try {
    const response = await fetch('lots.json');
    if (!response.ok) throw Error();
    lots = await response.json();
    handouts = readHistory();
  } catch {
    get('empty').textContent = 'Inventory unavailable. ';
    const retry = document.createElement('button');
    retry.textContent = 'Try again';
    retry.onclick = openLibrary;
    get('empty').append(retry);
    return;
  }
  get('rows').append(...lots.map(lotButton));
  let selected;
  try { selected = sessionStorage.getItem(selectedKey); } catch {}
  select(lots.find(l => l.id === selected) || lots[0]);
  filter();
  search.addEventListener('input', filter);
  search.onkeydown = event => {
    if (event.isComposing || event.key !== 'Enter' || !current) return;
    event.preventDefault();
    if (quantity.disabled) rows.get(current).focus();
    else { quantity.focus(); quantity.select(); }
  };
  get('rows').onkeydown = event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const visible = [...rows.values()].filter(row => !row.hidden);
    const next = visible[visible.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1)];
    if (next) { next.focus(); next.click(); }
  };
  get('clear').onclick = () => { search.value = ''; filter(); search.focus(); };
  quantity.oninput = () => { report(); updateControls(); };
  get('minus').onclick = () => step(-1);
  get('plus').onclick = () => step(1);
  get('issue').onsubmit = give;
  get('undo').onclick = undo;
  csv.disabled = false;
  csv.onclick = download;
  window.addEventListener('storage', event => {
    if (event.key === recordsKey || event.key === null) {
      handouts = readHistory();
      report();
      refresh();
      get('announcement').textContent = 'Inventory updated in another tab.';
    }
  });
}

openLibrary();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./worker.js');
