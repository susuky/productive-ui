'use strict';
const byId = id => document.getElementById(id);
const search = byId('search');
const quantity = byId('quantity');
const storageKey = 'seedLibrary:handouts:v1';
let historyLog = JSON.parse(localStorage.getItem(storageKey) || '[]');
let records, selected;
const given = lot => historyLog.reduce((n, event) => event.id === lot.id ? n + event.count : n, 0);
const left = lot => lot.initialPackets - given(lot);
const packets = n => n + (n === 1 ? ' packet' : ' packets');
const lotName = lot => [lot.crop, lot.variety, lot.year, lot.id].join(', ');

function makeRow(lot) {
  const row = document.createElement('label');
  row.className = 'row lot';
  row.style.setProperty('--paper', papers[lot.id]);
  row.innerHTML = `
    <input type="radio" name="lot" value="${lot.id}" aria-label="${lotName(lot)}">
    <span class="identity">
      <span class="thumb" aria-hidden="true">${plant(lot.id)}</span>
      <span class="detail"><strong>${lot.variety}</strong><span>${lot.crop}, ${lot.year}</span></span>
    </span>
    <span class="lot-id">${lot.id}</span>
    <span class="initial">${lot.initialPackets}</span>
    <span class="given"></span>
    <strong class="left"></strong>`;
  row.querySelector('input').addEventListener('change', () => {
    pick(lot);
    row.scrollIntoView({block: 'nearest'});
  });
  byId('lots').append(row);
  return row;
}

function updateSummary() {
  const matches = records.filter(lot => !lot.row.hidden);
  const count = matches.length;
  byId('variety-count').textContent = count === 1 ? '1 variety' : count + ' varieties';
  const total = matches.reduce((sum, lot) => sum + left(lot), 0);
  byId('totals').textContent = count ? packets(total) + ' left' : '';
}

function updateCounts() {
  for (const lot of records) {
    lot.row.querySelector('.given').textContent = given(lot);
    lot.row.querySelector('.left').textContent = left(lot);
    lot.row.querySelector('input').setAttribute('aria-label', lotName(lot) + ', ' + packets(left(lot)) + ' left, ' + given(lot) + ' given');
  }
  updateSummary();
  const latest = historyLog.at(-1);
  byId('undo').disabled = !latest;
  const undoName = latest ? 'Undo last handout of ' + packets(latest.count) + ' of ' + records.find(lot => lot.id === latest.id).variety : 'Undo last handout';
  byId('undo').setAttribute('aria-label', undoName);
  byId('undo').title = undoName;
  byId('undo-note').textContent = latest ? ' ' + latest.count + ' × ' + records.find(lot => lot.id === latest.id).variety : ' last handout';
}

function chooseMatches() {
  const words = search.value.toLowerCase().trim().split(/\s+/);
  const visible = records.filter(lot => {
    lot.row.hidden = !words.every(word => lotName(lot).toLowerCase().includes(word));
    return !lot.row.hidden;
  });
  updateSummary();
  byId('clear').hidden = !search.value;
  byId('empty').hidden = Boolean(visible.length);
  byId('lots').hidden = !visible.length;
  pick(visible.includes(selected) ? selected : visible[0]);
  byId('lots').scrollTop = 0;
}

function pick(lot) {
  const changed = selected !== lot;
  selected = lot;
  byId('packet').hidden = !lot;
  byId('message').textContent = '';
  if (!lot) return;
  lot.row.querySelector('input').checked = true;
  if (changed) {
    byId('packet').style.setProperty('--paper', papers[lot.id]);
    byId('art').innerHTML = plant(lot.id);
    for (const key of ['year', 'crop', 'variety']) byId(key).textContent = lot[key];
    byId('code').textContent = lot.id;
    quantity.value = 1;
  }
  byId('stock').textContent = left(lot) ? left(lot) + ' left' : 'Out of stock';
  quantity.max = left(lot);
  quantity.disabled = !left(lot);
  if (quantity.disabled) quantity.value = 0;
  validate();
}

function validate() {
  const stock = left(selected);
  const n = quantity.valueAsNumber;
  let error = '';
  if (stock && !(Number.isInteger(n) && n > 0)) error = 'Enter a whole number of 1 or more.';
  else if (stock && n > stock) error = stock === 1 ? 'Only 1 packet left. Enter 1.' : 'Only ' + packets(stock) + ' left. Enter ' + stock + ' or fewer.';
  byId('error').textContent = error;
  quantity.setAttribute('aria-invalid', String(Boolean(error)));
  byId('minus').disabled = !stock || n <= 1;
  byId('plus').disabled = !stock || n >= stock;
  byId('give').disabled = !stock || Boolean(error);
  byId('give').textContent = !stock ? 'Out of stock' : error ? 'Hand out packets' : 'Hand out ' + packets(n);
  return !error && stock > 0;
}

function save(log) {
  localStorage.setItem(storageKey, JSON.stringify(log));
  historyLog = log;
  updateCounts();
  quantity.value = 1;
  pick(selected);
}

byId('packet').addEventListener('submit', event => {
  event.preventDefault();
  if (!selected || !validate()) return;
  const count = quantity.valueAsNumber;
  save([...historyLog, {id: selected.id, count}]);
  byId('message').textContent = 'Handed out ' + packets(count) + ' of ' + selected.variety + '.';
  selected.row.scrollIntoView({block: 'nearest'});
});

byId('undo').addEventListener('click', () => {
  const last = historyLog.at(-1);
  if (!last) return;
  const original = records.find(lot => lot.id === last.id);
  save(historyLog.slice(0, -1));
  byId('message').textContent = 'Returned ' + packets(last.count) + ' to ' + original.variety + '.';
});

byId('download').addEventListener('click', () => {
  const header = ['ID', 'Crop', 'Variety', 'Year', 'Initial packets', 'Given packets', 'Remaining packets'];
  const lines = [header, ...records.map(lot => [lot.id, lot.crop, lot.variety, lot.year, lot.initialPackets, given(lot), left(lot)])];
  const csv = lines.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n');
  const link = document.createElement('a');
  link.download = 'seed-library.csv';
  link.href = URL.createObjectURL(new Blob(['\ufeff', csv], {type: 'text/csv;charset=utf-8'}));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

function clearSearch() {
  search.value = '';
  chooseMatches();
  search.focus();
}
search.addEventListener('input', chooseMatches);
byId('clear').onclick = byId('show').onclick = clearSearch;
quantity.addEventListener('input', () => {
  byId('message').textContent = '';
  validate();
});
for (const [id, change] of [['minus', -1], ['plus', 1]]) {
  byId(id).onclick = () => {
    const current = quantity.valueAsNumber;
    quantity.value = Number.isInteger(current) ? Math.max(1, Math.min(left(selected), current + change)) : 1;
    quantity.dispatchEvent(new Event('input'));
  };
}
fetch('lots.json').then(response => response.json()).then(lots => {
  records = lots;
  for (const lot of records) lot.row = makeRow(lot);
  updateCounts();
  chooseMatches();
});
