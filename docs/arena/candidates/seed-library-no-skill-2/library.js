'use strict';

const get = id => document.getElementById(id);
const search = get('search');
const qty = get('quantity');
const ledgerKey = 'seed-library:handouts:' + location.pathname.replace(/index\.html$/, '');
let lots = [];
let handouts = [];
let selected;
let notice;

const lookup = id => lots.find(lot => lot.id === id);
const packets = n => n + (n === 1 ? ' packet' : ' packets');

function announce(message, variety) {
  clearTimeout(notice);
  const name = document.createElement('strong');
  name.textContent = variety;
  get('feedback').replaceChildren(message, name);
  notice = setTimeout(() => { get('feedback').textContent = ''; }, 3000);
}

function buildRow(lot) {
  const row = document.createElement('label');
  row.className = 'lot grid';
  row.innerHTML = `
    <span class="identity">
      <input type="radio" name="lot" value="${lot.id}"
        aria-label="${lot.crop}, ${lot.variety}, ${lot.id}, ${lot.year}" aria-describedby="stats-${lot.id}">
      <span class="specimen" aria-hidden="true">${specimen(lot.id)}</span>
      <span class="details">
        <strong>${lot.variety}</strong>
        <span>${lot.crop} · ${lot.year} <span class="code">· ${lot.id}</span></span>
      </span>
    </span>
    <span class="initial">${lot.initialPackets}</span>
    <span class="given"></span>
    <span class="left"></span>
    <span class="sr" id="stats-${lot.id}"></span>`;
  lot.row = row;
  lot.radio = row.querySelector('input');
  lot.radio.addEventListener('change', () => choose(lot));
  get('lots').append(row);
}

function filter() {
  const words = search.value.trim().toLowerCase().split(/\s+/);
  get('clear').hidden = !search.value;
  const matches = lots.filter(lot => {
    const text = [lot.id, lot.crop, lot.variety, lot.year].join(' ').toLowerCase();
    lot.row.hidden = !words.every(word => text.includes(word));
    return !lot.row.hidden;
  });
  get('count').textContent = matches.length + (matches.length === 1 ? ' lot' : ' lots');
  document.querySelector('.empty').hidden = !!matches.length;
  if (!matches.includes(selected)) choose(matches[0]);
  document.querySelector('.sheet').scrollTop = 0;
}

function choose(lot) {
  selected = lot;
  for (const other of lots) other.radio.checked = lot === other;
  get('lot-id').textContent = lot?.id || '';
  get('year').textContent = lot?.year || '';
  get('name').textContent = lot?.variety || 'No lot selected';
  get('crop').textContent = lot?.crop || '';
  get('illustration').innerHTML = lot ? specimen(lot.id) : '';
  qty.value = 1;
  refresh();
}

function refresh() {
  let totalGiven = 0, totalLeft = 0;
  for (const lot of lots) {
    lot.given = handouts.reduce((sum, event) => event.id === lot.id ? sum + event.count : sum, 0);
    lot.left = lot.initialPackets - lot.given;
    totalGiven += lot.given;
    totalLeft += lot.left;
    lot.row.querySelector('.given').textContent = lot.given;
    lot.row.querySelector('.left').textContent = lot.left;
    lot.row.querySelector('.sr').textContent = lot.initialPackets + ' initially, ' + lot.given + ' given, ' + lot.left + ' left';
    lot.row.classList.toggle('depleted', lot.left === 0);
  }
  get('totals').innerHTML = `<b>${totalLeft}</b> packets left <span>·</span> <b>${totalGiven}</b> given`;
  const last = handouts.at(-1);
  get('last-title').textContent = last ? 'Last handout · ' + packets(last.count) : 'No handouts yet';
  get('last-lot').textContent = last ? lookup(last.id).variety : '';
  get('undo').disabled = !last;
  const stock = selected?.left || 0;
  get('available').textContent = selected ? stock ? stock + ' available' : 'Out of stock' : '';
  qty.disabled = get('give').disabled = stock === 0;
  qty.max = stock;
  validate();
}

function validate() {
  const number = qty.valueAsNumber;
  const stock = selected?.left || 0;
  let message = '';
  if (stock) {
    if (!Number.isInteger(number) || number < 1) message = 'Enter a positive whole number.';
    else if (number > stock) message = 'Only ' + packets(stock) + ' left. Enter ' + stock + ' or less.';
  }
  get('error').textContent = message;
  qty.setAttribute('aria-invalid', String(!!message));
  get('minus').disabled = !stock || number <= 1;
  get('plus').disabled = !stock || number >= stock;
  return stock > 0 && !message;
}

function record(events) {
  localStorage.setItem(ledgerKey, JSON.stringify(events));
  handouts = events;
  qty.value = 1;
  refresh();
}

function download() {
  const rows = [
    ['id', 'crop', 'variety', 'year', 'initialPackets', 'givenPackets', 'remainingPackets'],
    ...lots.map(lot => [lot.id, lot.crop, lot.variety, lot.year, lot.initialPackets, lot.given, lot.left])
  ];
  const csv = rows.map(row => row.map(value => {
    const s = String(value);
    return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
  }).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], {type:'text/csv;charset=utf-8'}));
  link.download = 'seed-library.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function start() {
  lots = await (await fetch('lots.json')).json();
  handouts = JSON.parse(localStorage.getItem(ledgerKey) || '[]');
  lots.forEach(buildRow);
  filter();
  get('download').disabled = false;
  get('download').addEventListener('click', download);
  search.addEventListener('input', filter);
  search.addEventListener('keydown', event => {
    if ((event.key === 'Enter' || event.key === 'ArrowDown') && selected) {
      event.preventDefault();
      selected.radio.focus();
    }
  });
  function clearSearch() {
    search.value = '';
    filter();
    search.focus();
  }
  get('clear').addEventListener('click', clearSearch);
  get('show-all').addEventListener('click', clearSearch);
  qty.addEventListener('input', validate);
  qty.addEventListener('focus', () => qty.select());
  for (const [id, delta] of [['minus', -1], ['plus', 1]]) {
    get(id).addEventListener('click', () => {
      const n = qty.valueAsNumber;
      qty.value = Number.isInteger(n) ? Math.max(1, Math.min(n + delta, selected.left)) : 1;
      validate();
    });
  }
  get('handout').addEventListener('submit', event => {
    event.preventDefault();
    if (!validate()) {
      if (!qty.disabled) qty.focus();
      return;
    }
    const count = qty.valueAsNumber;
    record([...handouts, { id: selected.id, count }]);
    if (document.activeElement === qty) qty.select();
    announce('Gave ' + packets(count), selected.variety);
  });
  get('undo').addEventListener('click', () => {
    const last = handouts.at(-1);
    if (!last) return;
    record(handouts.slice(0, -1));
    announce('Returned ' + packets(last.count), lookup(last.id).variety);
  });
}
start();
