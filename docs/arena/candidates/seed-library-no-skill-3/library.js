const $ = id => document.getElementById(id);
const storageKey = 'seed-library/handouts/' + new URL('.', location.href).pathname;
const qty = $('quantity');
const query = $('query');
const year = $('year');
const readHistory = () => JSON.parse(localStorage.getItem(storageKey) || '[]');
let lots, selected, historyLog = readHistory();
const remaining = lot => lot.initialPackets - lot.given;

function buildList() {
  const years = [...new Set(lots.map(lot => lot.year))].sort().reverse();
  for (const value of years) year.add(new Option(value, value));
  lots.forEach((lot, i) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'lot';
    row.setAttribute('aria-label', `Select ${lot.crop} ${lot.variety}, ${lot.year}, ${lot.id}`);
    row.setAttribute('aria-describedby', 'counts-' + i);
    row.innerHTML = `<span class="identity">
        <span class="thumb" aria-hidden="true">${botanical(lot.id,'seed'+i)}</span>
        <span><span class="name">${lot.variety}</span>
        <span class="details">${lot.crop}<i></i>${lot.year}<i></i>${lot.id}</span></span>
      </span>
      <span class="given"></span><span class="left"></span>
      <span class="check"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg></span>
      <span class="visually-hidden" id="counts-${i}"></span>`;
    row.addEventListener('click', () => choose(lot));
    $('lots').append(row);
    lot.row = row;
  });
}

function updateCounts() {
  let totalGiven = 0, totalLeft = 0;
  for (const lot of lots) {
    lot.given = historyLog.reduce((n, item) => item.id === lot.id ? n + item.amount : n, 0);
    const left = remaining(lot);
    totalGiven += lot.given;
    totalLeft += left;
    lot.row.querySelector('.given').textContent = lot.given;
    lot.row.querySelector('.left').textContent = left;
    lot.row.querySelector('.left').classList.toggle('none', !left);
    lot.row.querySelector('.visually-hidden').textContent = `${lot.given} given, ${left} left of ${lot.initialPackets}`;
  }
  $('totalGiven').textContent = totalGiven;
  $('totalLeft').textContent = totalLeft;
  const last = historyLog.at(-1);
  $('last').textContent = last ? `Gave ${last.amount} · ${lots.find(l => l.id === last.id).variety}` : 'No handouts yet';
  $('undo').disabled = !last;
}

function validate() {
  const left = selected ? remaining(selected) : 0;
  const count = qty.valueAsNumber;
  let message = '';
  if (left && (!/^\d+$/.test(qty.value) || count < 1)) message = 'Enter a whole number of at least 1.';
  else if (count > left) message = `Only ${left} ${left === 1 ? 'packet' : 'packets'} left in this lot.`;
  qty.setAttribute('aria-invalid', Boolean(message));
  $('problem').textContent = message;
  $('problem').hidden = !message;
  $('give').disabled = !left || !!message;
  $('minus').disabled = !left || !(count > 1);
  $('plus').disabled = !left || count >= left;
  return !$('give').disabled;
}

function resetQuantity() {
  const left = selected ? remaining(selected) : 0;
  qty.disabled = !left;
  qty.max = left;
  qty.value = left ? '1' : '';
  $('available').innerHTML = selected ? `<b>${left}</b> of ${selected.initialPackets} left` : '';
  $('give').textContent = selected && !left ? 'Out of stock' : 'Hand out';
  validate();
}

function choose(lot) {
  selected = lot;
  for (const item of lots) item.row.setAttribute('aria-pressed', item === lot);
  $('variety').textContent = $('chosen').textContent = lot ? lot.variety : 'No lot selected';
  $('crop').textContent = lot?.crop || 'Seed library';
  $('lotNumber').textContent = lot?.id || '';
  $('vintage').textContent = lot?.year || '';
  $('picture').innerHTML = lot ? botanical(lot.id, 'plate') : '';
  $('packet').style.setProperty('--tint', ({
    'LOT-01':'#f9eac8', 'LOT-02':'#f8e2c9', 'LOT-03':'#e2edcc',
    'LOT-04':'#f9e7bd', 'LOT-05':'#eee9cb', 'LOT-06':'#f6e6db'
  })[lot?.id] || '#f3efdf');
  resetQuantity();
}

function filter() {
  const normalize = s => s.toLowerCase().replace(/['’,-]/g, '');
  const words = normalize(query.value.trim()).split(/\s+/);
  const matches = lots.filter(lot => {
    const fields = normalize(`${lot.id} ${lot.crop} ${lot.variety} ${lot.year}`);
    lot.row.hidden = !words.every(word => fields.includes(word)) || (year.value && lot.year != year.value);
    return !lot.row.hidden;
  });
  $('clear').hidden = !query.value;
  $('empty').hidden = matches.length !== 0;
  $('resultCount').textContent = '(' + matches.length + ')';
  choose(matches.includes(selected) ? selected : matches[0]);
  document.querySelector('.scroller').scrollTop = 0;
  $('status').textContent = `${matches.length} matching lots. ${selected?.variety || 'No lot'} selected.`;
}

function save() {
  localStorage.setItem(storageKey, JSON.stringify(historyLog));
  updateCounts();
  resetQuantity();
}

function downloadInventory() {
  const escape = value => /[",\r\n]/.test(value) ? '"' + value.replaceAll('"','""') + '"' : value;
  const data = [
    ['id','crop','variety','year','initialPackets','givenPackets','remainingPackets'],
    ...lots.map(l => [l.id,l.crop,l.variety,l.year,l.initialPackets,l.given,remaining(l)])
  ];
  const csv = data.map(row => row.map(escape).join(',')).join('\r\n') + '\r\n';
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], {type:'text/csv;charset=utf-8'}));
  link.download = 'seed-library.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function start() {
  lots = await (await fetch('lots.json')).json();
  buildList();
  updateCounts();
  choose(lots.find(l => l.id === historyLog.at(-1)?.id) || lots[0]);
  $('resultCount').textContent = '(' + lots.length + ')';
  query.addEventListener('input', filter);
  query.addEventListener('keydown', e => {
    if (e.key === 'Enter' && selected && !qty.disabled) {
      e.preventDefault();
      qty.focus();
      qty.select();
    }
  });
  year.addEventListener('change', filter);
  $('clear').onclick = () => { query.value = ''; filter(); query.focus(); };
  $('reset').onclick = () => { year.value = ''; $('clear').click(); };
  qty.addEventListener('input', validate);
  qty.addEventListener('focus', () => qty.select());
  $('minus').onclick = () => { qty.stepDown(); validate(); };
  $('plus').onclick = () => { qty.stepUp(); validate(); };
  $('handout').addEventListener('submit', e => {
    e.preventDefault();
    if (!selected || !validate()) return;
    const amount = qty.valueAsNumber;
    historyLog.push({id: selected.id, amount});
    save();
    $('status').textContent = `Gave ${amount} · ${selected.variety}. ${remaining(selected)} left.`;
  });
  $('undo').onclick = () => {
    const last = historyLog.pop();
    if (!last) return;
    const lot = lots.find(l => l.id === last.id);
    save();
    const text = `Restored ${last.amount} · ${lot.variety}`;
    if (!historyLog.length) $('last').textContent = text;
    $('status').textContent = text + '. ' + remaining(lot) + ' left.';
  };
  $('download').onclick = downloadInventory;
  window.addEventListener('storage', event => {
    if (event.key === storageKey) {
      historyLog = readHistory();
      updateCounts();
      resetQuantity();
    }
  });
}
start();
