const byId = id => document.getElementById(id);
const storageKey = 'seed-library:' + new URL('.', location.href).pathname;
const search = byId('search');
const qty = byId('quantity');
const list = byId('lots');
const form = byId('give');
const { handouts = [], selected } = JSON.parse(localStorage.getItem(storageKey) || '{}');
let lots = [], current, visible = [];

const given = lot => handouts.reduce((sum, h) => sum + (h.id === lot.id ? h.quantity : 0), 0);
const remaining = lot => lot.initialPackets - given(lot);
const save = () => localStorage.setItem(storageKey, JSON.stringify({ handouts, selected: current?.id }));
const lotById = id => lots.find(lot => lot.id === id);

function buildRow(lot) {
  const row = document.createElement('label');
  row.className = 'row lot';
  row.innerHTML = '<input type="radio" name="lot" value="' + lot.id + '">' +
    '<span class="identity">' + illustration(lot.id) +
    '<span class="name">' + lot.variety + '<small>' + lot.crop + ', ' + lot.year + '</small></span></span>' +
    '<span class="wide">' + lot.crop + '</span><span class="wide">' + lot.year + '</span>' +
    '<span class="sent"></span><strong class="left"></strong>';
  const radio = row.querySelector('input');
  radio.addEventListener('change', () => {
    current = lot;
    render();
    save();
  });
  list.append(row);
  return { row, radio };
}

function setQuantity(value) {
  byId('receipt').textContent = '';
  byId('error').textContent = '';
  qty.removeAttribute('aria-invalid');
  if (value !== undefined) qty.value = value;
  byId('minus').disabled = qty.disabled || +qty.value <= 1;
  byId('plus').disabled = qty.disabled || +qty.value >= +qty.max;
}

function render() {
  let total = 0;
  for (const lot of lots) {
    const { row, radio } = lot.view;
    row.hidden = !visible.includes(lot);
    radio.checked = current === lot;
    const left = remaining(lot);
    total += left;
    radio.setAttribute('aria-label', [lot.variety, lot.crop, lot.year, lot.id, given(lot) + ' given', left + ' left'].join(', '));
    row.querySelector('.sent').textContent = given(lot);
    row.querySelector('.left').textContent = left;
    row.classList.toggle('depleted', !left);
  }
  byId('total').textContent = total;
  byId('empty').hidden = !!current;
  list.hidden = !current;
  byId('lotCode').textContent = current?.id || '';
  byId('year').textContent = current?.year || '';
  byId('picture').innerHTML = current ? illustration(current.id) : '';
  byId('crop').textContent = current?.crop || '';
  byId('variety').textContent = current?.variety || 'Choose a variety';
  form.style.setProperty('--paper', current ? pigments[current.id] : '#e7eddf');
  const left = current ? remaining(current) : 0;
  byId('stock').textContent = current ? left + ' of ' + current.initialPackets + ' left' : '';
  qty.max = left;
  qty.disabled = byId('submit').disabled = !left;
  byId('submit').textContent = current && !left ? 'Out of stock' : 'Hand out';
  setQuantity(left ? 1 : '');
  const previous = handouts.at(-1);
  byId('undo').disabled = !previous;
  const description = previous && previous.quantity + ' × ' + lotById(previous.id).variety;
  byId('last').textContent = previous ? 'Last handout' : 'No handouts yet';
  if (previous) {
    const bold = document.createElement('b');
    bold.textContent = description;
    byId('last').append(bold);
  }
  byId('undo').setAttribute('aria-label', 'Undo last handout' + (previous ? ', ' + description : ''));
}

function filter() {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  visible = lots.filter(lot => {
    const text = [lot.variety, lot.crop, lot.id, lot.year].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
  if (!visible.includes(current)) current = visible[0];
  render();
  list.scrollTop = 0;
  if (current && list.scrollHeight > list.clientHeight) {
    current.view.row.scrollIntoView({block: 'nearest'});
  }
}

function showReceipt(message) {
  const receipt = byId('receipt');
  receipt.textContent = message;
  clearTimeout(showReceipt.timer);
  showReceipt.timer = setTimeout(() => { receipt.textContent = ''; }, 3500);
}

function start(data) {
  lots = data;
  for (const lot of lots) lot.view = buildRow(lot);
  current = lotById(selected) || lots[0];
  filter();
  search.addEventListener('input', filter);
  byId('clear').onclick = () => { search.value = ''; filter(); search.focus(); };
  qty.oninput = () => setQuantity();
  byId('minus').onclick = () => setQuantity(Math.max(1, Math.ceil(+qty.value) - 1));
  byId('plus').onclick = () => setQuantity(Math.max(1, Math.floor(+qty.value) + 1));
  form.onsubmit = event => {
    event.preventDefault();
    if (!current || !remaining(current)) return;
    const quantity = Number(qty.value);
    if (!/^\d+$/.test(qty.value) || quantity < 1 || quantity > remaining(current)) {
      byId('error').textContent = 'Enter a whole number from 1 to ' + remaining(current) + '.';
      qty.setAttribute('aria-invalid', 'true');
      qty.focus();
      qty.select();
      return;
    }
    handouts.push({id: current.id, quantity});
    save();
    render();
    showReceipt('Handed out ' + quantity + ' × ' + current.variety);
  };
  byId('undo').onclick = () => {
    const last = handouts.pop();
    if (!last) return;
    save();
    render();
    showReceipt('Returned ' + last.quantity + ' × ' + lotById(last.id).variety);
  };
  byId('download').onclick = download;
}

function download() {
  const rows = [['id','crop','variety','year','initialPackets','givenPackets','remainingPackets']];
  for (const lot of lots) {
    rows.push([lot.id, lot.crop, lot.variety, lot.year, lot.initialPackets, given(lot), remaining(lot)]);
  }
  function escapeCell(value) {
    const cell = String(value);
    return /[",\r\n]/.test(cell) ? '"' + cell.replaceAll('"', '""') + '"' : cell;
  }
  const csv = rows.map(row => row.map(escapeCell).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
  link.download = 'seed-library.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

fetch('./lots.json').then(response => response.json()).then(start);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js');
