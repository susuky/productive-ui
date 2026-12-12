const $ = selector => document.querySelector(selector);
const lots = await (await fetch('lots.json')).json();
const key = 'seed-library:' + new URL('.', location.href).pathname;
const search = $('#search');
const quantity = $('#quantity');
const rows = $('#rows');
const history = JSON.parse(localStorage.getItem(key) || '[]');
const given = lot => history.reduce((total, entry) =>
  total + (entry.id === lot.id ? entry.amount : 0), 0);
const remaining = lot => lot.initialPackets - given(lot);
const byId = id => lots.find(lot => lot.id === id);
const picture = lot => 'botanicals.svg#' + lot.id;
const matches = (lot, words) => {
  const label = [lot.crop, lot.variety, lot.id, lot.year].join(' ').toLowerCase();
  return words.every(word => label.includes(word));
};
let selected = lots[0];
let restored = null;

const lotRows = lots.map(lot => {
  const row = $('#record').content.firstElementChild.cloneNode(true);
  const radio = row.querySelector('input');
  radio.value = lot.id;
  row.querySelector('use').setAttribute('href', picture(lot));
  row.querySelector('b').textContent = lot.variety;
  row.querySelector('small').textContent = [lot.crop, lot.year, lot.id].join(' · ');
  radio.addEventListener('change', () => {
    selected = lot;
    quantity.value = '1';
    render();
    row.scrollIntoView({ block: 'nearest' });
  });
  rows.append(row);
  return { lot, row, radio };
});

function available() {
  return selected && remaining(selected) > 0;
}
function checkQuantity() {
  const count = Number(quantity.value);
  const max = available() ? remaining(selected) : 0;
  let error = '';
  if (max > 0) {
    if (!/^\d+$/.test(quantity.value) || count < 1)
      error = 'Enter a whole number of 1 or more.';
    else if (count > max) error = 'Only ' + max + (max === 1 ? ' packet left.' : ' packets left.');
  }
  $('#error').textContent = error;
  quantity.setAttribute('aria-invalid', String(Boolean(error)));
  quantity.disabled = !max;
  $('#minus').disabled = !max || count <= 1 || !Number.isInteger(count);
  $('#plus').disabled = !max || count >= max || !Number.isInteger(count);
  $('#give').disabled = !max || Boolean(error);
}
function render() {
  const words = search.value.trim().toLowerCase().split(/\s+/);
  const visible = lots.filter(lot => matches(lot, words));
  if (!visible.includes(selected)) {
    selected = visible[0];
    quantity.value = '1';
  }
  $('#clear').hidden = !search.value;
  $('#empty').hidden = visible.length > 0;
  for (const { lot, row, radio } of lotRows) {
    row.hidden = !visible.includes(lot);
    radio.disabled = row.hidden;
    radio.checked = selected === lot;
    const left = remaining(lot);
    row.querySelector('.sent').textContent = given(lot);
    row.querySelector('.left').textContent = left;
    row.classList.toggle('depleted', !left);
    radio.setAttribute('aria-label', [lot.variety, lot.crop, lot.year, lot.id,
      given(lot) + ' given', left + ' left'].join(', '));
  }
  const total = fn => lots.reduce((sum, lot) => sum + fn(lot), 0);
  $('#left').textContent = total(remaining);
  $('#given').textContent = total(given);
  $('#lot').textContent = selected?.id ?? '';
  $('#year').textContent = selected?.year ?? '';
  $('#crop').textContent = selected?.crop ?? '';
  $('#variety').textContent = selected?.variety ?? 'No lot selected';
  if (selected) $('#art').setAttribute('href', picture(selected));
  else $('#art').removeAttribute('href');
  $('#stock').textContent = !selected ? '' : available() ?
    remaining(selected) + ' of ' + selected.initialPackets + ' left' : 'Out of stock';
  checkQuantity();

  const last = history.at(-1);
  $('#undo').disabled = !last;
  $('#recent').textContent = last ? 'Last given · ' + describe(last) :
    restored ? 'Returned · ' + describe(restored) : 'No handouts yet';
}
function describe(entry) {
  return entry.amount + ' × ' + byId(entry.id).variety;
}
function save(message) {
  localStorage.setItem(key, JSON.stringify(history));
  quantity.value = '1';
  render();
  $('#announce').textContent = message;
}
$('form').addEventListener('submit', event => {
  event.preventDefault();
  checkQuantity();
  if ($('#give').disabled) return;
  const entry = { id: selected.id, amount: Number(quantity.value) };
  history.push(entry);
  restored = null;
  save('Gave ' + describe(entry) + '. ' + remaining(selected) + ' packets left.');
  if (document.activeElement === quantity) quantity.select();
});
$('#undo').addEventListener('click', () => {
  if (!history.length) return;
  restored = history.pop();
  const target = byId(restored.id);
  save('Returned ' + describe(restored) + '. ' + remaining(target) + ' packets left.');
});
quantity.addEventListener('input', checkQuantity);
quantity.addEventListener('focus', () => quantity.select());
function step(by) {
  quantity.value = Math.min(remaining(selected), Math.max(1, Number(quantity.value) + by));
  checkQuantity();
}
$('#minus').onclick = () => step(-1);
$('#plus').onclick = () => step(1);
function filter() {
  render();
  $('.results').scrollTop = 0;
}
function clear() {
  search.value = '';
  search.focus();
  filter();
  rows.querySelector(':checked')?.closest('label').scrollIntoView({ block: 'nearest' });
}
search.addEventListener('input', filter);
search.addEventListener('keydown', event => {
  if (event.key === 'Enter' && available()) quantity.focus();
  if (event.key === 'Escape') clear();
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    rows.querySelector(':checked')?.focus();
  }
});
$('#clear').onclick = clear;
$('#reset').onclick = clear;

$('#export').onclick = () => {
  const data = [
    ['id', 'crop', 'variety', 'year', 'initialPackets', 'givenPackets', 'remainingPackets'],
    ...lots.map(lot => [lot.id, lot.crop, lot.variety, lot.year, lot.initialPackets, given(lot), remaining(lot)])
  ];
  const field = x => typeof x === 'string' && /[",\r\n]/.test(x) ? '"' + x.replaceAll('"', '""') + '"' : x;
  const csv = data.map(row => row.map(field).join(',')).join('\r\n') + '\r\n';
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'seed-library.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$('#export').disabled = false;
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js');
