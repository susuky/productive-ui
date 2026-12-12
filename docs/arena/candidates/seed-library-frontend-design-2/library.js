'use strict';

const $ = id => document.getElementById(id);
const storage = 'seed-library.handouts';
let historyLog = JSON.parse(localStorage.getItem(storage) || '[]');
let lots = [];
let selected;
let printed = null;
const quantity = $('quantity');
const rows = new Map();
const given = lot => historyLog.reduce((n, entry) => n + (entry.id === lot.id ? entry.count : 0), 0);
const left = lot => lot.initialPackets - given(lot);
const packets = n => n === 1 ? '1 packet' : n + ' packets';
const byId = id => lots.find(lot => lot.id === id);
const searchable = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/’/g, "'");

function createRows() {
  for (const [i, lot] of lots.entries()) {
    const row = document.createElement('label');
    row.className = 'row';
    row.dataset.print = i;
    row.innerHTML = `
      <span class="name">
        <span class="mini">${printFor(i, true)}</span>
        <span><strong></strong><small></small></span>
      </span>
      <span class="year"></span><span class="given"></span><strong class="left"></strong>
      <input class="radio" type="radio" name="lot">`;
    row.querySelector('strong').textContent = lot.variety;
    row.querySelector('small').textContent = lot.crop;
    const compactYear = document.createElement('span');
    compactYear.className = 'compact-year';
    compactYear.textContent = ' ' + lot.year;
    row.querySelector('small').append(compactYear);
    row.querySelector('.year').textContent = lot.year;
    const choice = row.querySelector('input');
    choice.value = lot.id;
    choice.addEventListener('change', () => {
      selected = lot;
      render();
    });
    rows.set(lot, row);
    $('lots').append(row);
  }
}

function filter() {
  const words = searchable($('search').value.trim()).split(/\s+/);
  const matches = lots.filter(lot => {
    const name = searchable([lot.crop, lot.variety, lot.id, lot.year].join(' '));
    return words.every(word => name.includes(word));
  });
  for (const [lot, row] of rows) row.hidden = !matches.includes(lot);
  if (!matches.includes(selected)) selected = matches[0];
  $('empty').hidden = matches.length > 0;
  $('lot-count').textContent = matches.length === 1 ? '1 variety' : matches.length + ' varieties';
  render();
  if (selected && $('lots').scrollHeight > $('lots').clientHeight) {
    rows.get(selected).scrollIntoView({block:'nearest'});
  }
  $('updates').textContent = $('lot-count').textContent + ' found';
}

function render() {
  const total = lots.reduce((n, lot) => n + given(lot), 0);
  $('total-left').textContent = lots.reduce((n, lot) => n + lot.initialPackets, 0) - total;
  $('total-given').textContent = total;
  for (const [lot, row] of rows) {
    const choice = row.querySelector('input');
    choice.checked = selected === lot;
    choice.setAttribute('aria-label', `${lot.crop} ${lot.variety}, ${lot.year}, ${lot.id}, ${given(lot)} given, ${left(lot)} left`);
    row.querySelector('.given').textContent = given(lot);
    row.querySelector('.left').textContent = left(lot);
  }
  if (selected !== printed) {
    printed = selected;
    $('packet').dataset.print = lots.indexOf(selected);
    $('kind').textContent = selected ? selected.crop + ', ' + selected.year : '';
    $('lot-id').textContent = selected?.id || '';
    $('variety').textContent = selected?.variety || 'No matching seeds';
    $('art').innerHTML = selected ? printFor(lots.indexOf(selected)) : '';
    quantity.value = '1';
  }
  $('stock').textContent = selected ? packets(left(selected)) + ' left' : '';
  quantity.max = selected ? left(selected) : 0;
  quantity.disabled = $('give').disabled = !selected || !left(selected);
  refreshAmount();
  const last = historyLog.at(-1);
  const lot = last && byId(last.id);
  $('last').textContent = last ? `Last handout  ${last.count} × ${lot.variety}` : 'No handouts yet';
  $('undo').disabled = !last;
  $('undo').setAttribute('aria-label', last ? `Undo last handout of ${packets(last.count)} of ${lot.variety}` : 'Undo last handout');
}

function refreshAmount() {
  quantity.removeAttribute('aria-invalid');
  $('error').textContent = '';
  const n = quantity.valueAsNumber;
  $('less').disabled = quantity.disabled || n <= 1;
  $('more').disabled = quantity.disabled || n >= Number(quantity.max);
  $('give').textContent = selected && !left(selected) ? 'Out of stock' : 'Hand out';
}

function changeQuantity(delta) {
  const n = quantity.valueAsNumber || 0;
  quantity.value = Math.max(1, Math.min(Number(quantity.max), Math.trunc(n) + delta));
  refreshAmount();
}

function save(entries, message) {
  try {
    localStorage.setItem(storage, JSON.stringify(entries));
  } catch {
    $('error').textContent = 'Could not save. Allow browser storage and try again.';
    return;
  }
  historyLog = entries;
  quantity.value = '1';
  render();
  $('updates').textContent = message;
}

$('handout').addEventListener('submit', event => {
  event.preventDefault();
  if (!selected || !left(selected)) return;
  const count = quantity.valueAsNumber;
  let error;
  if (!/^\d+$/.test(quantity.value) || !Number.isInteger(count) || count < 1) {
    error = 'Enter a whole number of 1 or more.';
  } else if (count > left(selected)) {
    error = `Only ${packets(left(selected))} left.`;
  }
  if (error) {
    $('error').textContent = error;
    quantity.setAttribute('aria-invalid','true');
    quantity.focus();
    quantity.select();
    return;
  }
  save([...historyLog, {id:selected.id, count}],
    `Handed out ${packets(count)} of ${selected.variety}. ${left(selected) - count} left.`);
});

$('undo').addEventListener('click', () => {
  const last = historyLog.at(-1);
  if (!last) return;
  const lot = byId(last.id);
  const message = `Returned ${packets(last.count)} of ${lot.variety}.`;
  save(historyLog.slice(0,-1), message);
  if (!historyLog.length) $('last').textContent = `Returned ${last.count} × ${lot.variety}`;
});

$('export').addEventListener('click', () => {
  const fields = ['id','crop','variety','year','initialPackets','givenPackets','remainingPackets'];
  const quote = v => '"' + String(v).replaceAll('"','""') + '"';
  const data = lots.map(lot => {
    const entry = {...lot, givenPackets:given(lot), remainingPackets:left(lot)};
    return fields.map(field => quote(entry[field])).join(',');
  });
  const csv = [fields.join(','), ...data].join('\r\n') + '\r\n';
  const file = new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'seed-library.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

$('search').addEventListener('input', filter);
$('clear').addEventListener('click', () => {
  $('search').value = '';
  filter();
  $('search').focus();
});
$('less').addEventListener('click', () => changeQuantity(-1));
$('more').addEventListener('click', () => changeQuantity(1));
quantity.addEventListener('input', refreshAmount);
quantity.addEventListener('focus', () => quantity.select());

async function start() {
  lots = await (await fetch('./lots.json')).json();
  createRows();
  filter();
  $('export').disabled = false;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js');
}
start();
