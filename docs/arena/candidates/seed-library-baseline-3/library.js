'use strict';
const $ = selector => document.querySelector(selector);
const query = $('input[type="search"]');
const quantity = $('#qty');
const key = 'seed-library:' + new URL('.', location.href).pathname;
let lots = [], selected, historyLog = [], rows = new Map();

function given(lot, log = historyLog) {
  return log.reduce((total, entry) => total + (entry.id === lot.id ? entry.amount : 0), 0);
}
function available(lot) {
  return lot.initialPackets - given(lot);
}
function matching() {
  const words = query.value.toLocaleLowerCase().trim().split(/\s+/);
  return lots.filter(lot => {
    const name = [lot.crop, lot.variety, lot.id, lot.year].join(' ').toLocaleLowerCase();
    return words.every(word => name.includes(word));
  });
}
function readLog() {
  return JSON.parse(localStorage.getItem(key) || '[]');
}
function createRow(lot) {
  const row = document.createElement('label');
  row.className = 'lot';
  row.innerHTML = '<input type="radio" name="lot"><span class="sample" aria-hidden="true">' +
    specimen(lot.id) + '</span><span class="name"><b></b><small></small></span>' +
    '<span class="out"></span><strong></strong><span class="check" aria-hidden="true"></span>';
  const radio = row.querySelector('input');
  radio.value = lot.id;
  radio.addEventListener('change', () => select(lot));
  row.querySelector('b').textContent = lot.variety;
  row.querySelector('small').textContent = lot.crop + ' · ' + lot.year + ' · ' + lot.id;
  $('#lots').append(row);
  rows.set(lot.id, row);
}
function showError(message, field = false) {
  $('#error').textContent = message;
  quantity.setAttribute('aria-invalid', String(field));
  if (field) {
    quantity.focus();
    quantity.select();
  }
}
function select(lot) {
  if (selected !== lot) quantity.value = '1';
  selected = lot;
  showError('');
  paint();
}
function filter() {
  const results = matching();
  if (!results.includes(selected)) select(results[0]);
  for (const lot of lots) rows.get(lot.id).hidden = !results.includes(lot);
  $('#matches').textContent = results.length + (results.length === 1 ? ' seed lot' : ' seed lots');
  $('#empty').hidden = results.length > 0;
  $('#lots').hidden = !results.length;
  $('#lots').scrollTop = 0;
  if (selected && $('#lots').scrollHeight > $('#lots').clientHeight) {
    rows.get(selected.id).scrollIntoView({block:'nearest'});
  }
}
function updateControls() {
  const availableCount = selected ? available(selected) : 0;
  const n = quantity.valueAsNumber;
  quantity.max = String(availableCount);
  quantity.disabled = !availableCount;
  $('#minus').disabled = !availableCount || n <= 1;
  $('#plus').disabled = !availableCount || n >= availableCount;
  $('#submit').disabled = !availableCount;
  $('#submit').textContent = selected && !availableCount ? 'Out of stock' : 'Give packets';
}
function paint() {
  let initial = 0, total = 0;
  for (const lot of lots) {
    initial += lot.initialPackets;
    total += given(lot);
    const row = rows.get(lot.id);
    const radio = row.querySelector('input');
    radio.checked = lot === selected;
    radio.setAttribute('aria-label', [lot.variety, lot.crop, lot.year, lot.id, given(lot) + ' given', available(lot) + ' left'].join(', '));
    row.querySelector('.out').textContent = given(lot);
    row.querySelector('strong').textContent = available(lot);
    row.classList.toggle('sold', !available(lot));
  }
  $('#left').textContent = initial - total;
  $('#given').textContent = total;
  $('#handout').hidden = !selected;
  if (selected) {
    $('#code').textContent = selected.id;
    $('#year').textContent = selected.year;
    $('#art').innerHTML = specimen(selected.id);
    $('#crop').textContent = selected.crop;
    $('#variety').textContent = selected.variety;
    $('#stock').textContent = available(selected) + ' of ' + selected.initialPackets + ' left';
  }
  updateControls();
  const last = historyLog.at(-1);
  $('#undo').disabled = !last;
  $('#receipt').textContent = last ? 'Gave ' + last.amount + ' × ' + lots.find(lot => lot.id === last.id).variety : 'No handouts yet';
}

function transact(change, isUndo = false) {
  const commit = () => {
    try {
      historyLog = readLog();
      const next = change(historyLog);
      if (!next) return;
      localStorage.setItem(key, JSON.stringify(next));
      historyLog = next;
      showError('');
      if (!isUndo) quantity.value = '1';
      paint();
    } catch {
      showError('Could not save. Allow site storage and try again.');
    }
  };
  return navigator.locks ? navigator.locks.request(key, commit) : commit();
}
$('#handout').addEventListener('submit', event => {
  event.preventDefault();
  const lot = selected;
  const n = quantity.valueAsNumber;
  if (!lot || !available(lot)) return;
  if (!Number.isInteger(n) || n < 1) return showError('Enter a whole number of 1 or more.', true);
  transact(log => {
    if (n > available(lot)) {
      paint();
      showError('Only ' + available(lot) + ' left. Enter a smaller quantity.', true);
      return;
    }
    return [...log, {id: lot.id, amount: n}];
  });
});
$('#undo').addEventListener('click', () => {
  const expected = historyLog.length;
  transact(log => {
    if (expected !== log.length) return paint();
    return log.slice(0, -1);
  }, true);
});
query.oninput = filter;
query.onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing && selected) {
    quantity.focus();
    quantity.select();
  }
};
$('#clear').onclick = () => {
  query.value = '';
  filter();
  query.focus();
};
quantity.oninput = () => { showError(''); updateControls(); };
for (const [name, delta] of [['#plus', 1], ['#minus', -1]]) {
  $(name).onclick = () => {
    quantity.value = Math.min(available(selected), Math.max(1, Math.trunc(quantity.valueAsNumber || 0) + delta));
    quantity.oninput();
  };
}
window.addEventListener('storage', event => {
  if (event.key === key) {
    historyLog = readLog();
    paint();
  }
});
$('#export').onclick = () => {
  const columns = ['ID','Crop','Variety','Year','Initial packets','Given packets','Remaining packets'];
  const records = lots.map(lot => [lot.id, lot.crop, lot.variety, lot.year, lot.initialPackets, given(lot), available(lot)]);
  const escape = v => /[",\r\n]/.test(v) ? '"' + String(v).replaceAll('"', '""') + '"' : v;
  const csv = [columns,...records].map(row => row.map(escape).join(',')).join('\r\n') + '\r\n';
  const href = URL.createObjectURL(new Blob(['\ufeff', csv], {type:'text/csv;charset=utf-8'}));
  const a = document.createElement('a');
  a.download = 'seed-library.csv';
  a.href = href;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 2000);
};

async function start() {
  const response = await fetch('./lots.json');
  lots = await response.json();
  lots.forEach(createRow);
  historyLog = readLog();
  const lastLot = lots.find(lot => lot.id === historyLog.at(-1)?.id);
  if (lastLot && !query.value) select(lastLot);
  filter();
  $('#export').disabled = false;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js');
}
start().catch(() => {
  $('#variety').textContent = 'Inventory unavailable';
  showError('Allow site storage and reload to open your inventory.');
});
