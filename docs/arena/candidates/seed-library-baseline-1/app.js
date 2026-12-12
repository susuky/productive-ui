const el = id => document.getElementById(id);
const quantity = el('quantity');
const key = 'seed-library:' + new URL('.', location.href).pathname;
const drafts = new Map();
const lots = [];
let selected, events = [], timer;
const lookup = id => lots.find(lot => lot.id === id);
const read = () => JSON.parse(localStorage.getItem(key) || '[]');
const packets = n => n + (n === 1 ? ' packet' : ' packets');

function notify(text) {
  clearTimeout(timer);
  el('notice').textContent = text;
  timer = setTimeout(() => el('notice').textContent = '', 3600);
}

function updateStepper() {
  const n = quantity.valueAsNumber;
  el('less').disabled = n <= 1 || !selected.left;
  el('more').disabled = n >= selected.left || !selected.left;
}

function select(lot) {
  if (selected !== lot) {
    if (selected) {
      drafts.set(selected.id, quantity.value);
      selected.row.setAttribute('aria-pressed', 'false');
    }
    selected = lot;
    el('packet').hidden = !lot;
    if (!lot) return;
    lot.row.setAttribute('aria-pressed', 'true');
    el('packet').dataset.index = lot.index;
    el('name').textContent = lot.variety;
    el('crop').textContent = lot.crop;
    el('code').textContent = lot.id + ' · ' + lot.year;
    el('art').innerHTML = plates[lot.index];
    quantity.value = drafts.get(lot.id) ?? '1';
    el('error').textContent = '';
    quantity.removeAttribute('aria-invalid');
  }
  if (!lot) return;
  el('stock').innerHTML = '<b>' + (lot.left ? packets(lot.left) + ' left' : 'Out of stock') +
    '</b><span>' + lot.given + ' of ' + lot.initialPackets + ' given</span>';
  quantity.disabled = el('give').disabled = !lot.left;
  quantity.max = lot.left;
  updateStepper();
}

function refresh(history) {
  events = history;
  let balance = 0;
  for (const lot of lots) {
    lot.given = events.reduce((n,entry) => n + (entry.id === lot.id ? entry.n : 0), 0);
    lot.left = lot.initialPackets - lot.given;
    balance += lot.left;
    lot.row.querySelector('.given b').textContent = lot.given;
    lot.row.querySelector('.left b').textContent = lot.left;
  }
  el('total').innerHTML = '<b>' + balance + '</b> <span>packets left</span>';
  const last = events.at(-1);
  const summary = last ? last.n + ' × ' + lookup(last.id).variety : '';
  el('undo').disabled = !last;
  el('undo').setAttribute('aria-label','Undo last handout' + (last ? ', ' + summary : ''));
  el('last').textContent = summary;
  select(selected);
}

function filter() {
  const terms = el('search').value.trim().toLowerCase().split(/\s+/);
  const matches = lots.filter(lot => {
    const haystack = [lot.id,lot.variety,lot.crop,lot.year].join(' ').toLowerCase();
    lot.row.hidden = !terms.every(term => haystack.includes(term));
    return !lot.row.hidden;
  });
  el('count').textContent = matches.length + (matches.length === 1 ? ' seed lot' : ' seed lots');
  el('empty').hidden = !!matches.length;
  if (!matches.includes(selected)) select(matches[0]);
  el('list').scrollTop = 0;
}

function fail(text, field=false) {
  if (!selected) return notify(text);
  el('error').textContent = text;
  if (field) {
    quantity.setAttribute('aria-invalid','true');
    quantity.focus();
    quantity.select();
  }
}

async function change(handout) {
  const write = () => {
    try {
      const history = read();
      const entry = handout || history.pop();
      if (!entry) return refresh(history);
      const lot = lookup(entry.id);
      if (handout) {
        const stock = lot.initialPackets - history.reduce((n,e)=>e.id===lot.id?n+e.n:n,0);
        if (entry.n > stock) {
          refresh(history);
          return fail('Only ' + packets(stock) + ' left.', true);
        }
        history.push(entry);
      }
      localStorage.setItem(key, JSON.stringify(history));
      if (handout) {
        drafts.delete(lot.id);
        if (lot === selected) quantity.value = 1;
      }
      el('error').textContent = '';
      refresh(history);
      notify((handout ? 'Gave ' : 'Restored ') + entry.n + ' × ' + lot.variety + ' · ' + lot.left + ' left');
    } catch {
      fail('Could not save. Allow local storage and try again.');
    }
  };
  if (navigator.locks) await navigator.locks.request(key, write);
  else write();
}

function exportCsv() {
  const rows = [['ID','Crop','Variety','Year','Initial packets','Given packets','Remaining packets'],
    ...lots.map(l => [l.id,l.crop,l.variety,l.year,l.initialPackets,l.given,l.left])];
  const csv = rows.map(row => row.map(value => /[",\r\n]/.test(value) ?
    '"' + String(value).replaceAll('"','""') + '"' : value).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'seed-library.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function clearError() {
  quantity.removeAttribute('aria-invalid');
  el('error').textContent = '';
  updateStepper();
}
quantity.addEventListener('input',clearError);
for (const id of ['less','more']) {
  el(id).onclick = () => {
    const n = quantity.valueAsNumber;
    quantity.value = Number.isInteger(n) ? Math.min(selected.left,Math.max(1,n + (id === 'less' ? -1 : 1))) : 1;
    clearError();
  };
}
document.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const n = quantity.valueAsNumber;
  if (!selected?.left) return;
  if (!Number.isInteger(n) || n <= 0) return fail('Enter a whole number of at least 1.',true);
  if (n > selected.left) return fail('Only ' + packets(selected.left) + ' left.',true);
  change({id:selected.id,n});
};
el('search').oninput = () => {
  el('notice').textContent = '';
  filter();
};
el('search').onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing && selected?.left) {
    event.preventDefault();
    quantity.focus();
    quantity.select();
  }
};
el('clear').onclick = () => {
  el('search').value = '';
  filter();
  el('search').focus();
};
el('undo').onclick = () => change();
el('csv').onclick = exportCsv;
window.addEventListener('storage',event => {
  if (event.key === key || event.key === null) refresh(read());
});

async function start() {
  const response = await fetch('lots.json');
  const records = await response.json();
  records.forEach((lot,index) => {
    const row = document.createElement('button');
    row.className = 'row';
    row.dataset.index = index;
    row.setAttribute('aria-pressed','false');
    row.innerHTML = '<span class="identity"><span class="thumb">' + plates[index] +
      '</span><span class="label"><strong></strong><small></small></span></span>' +
      '<span class="given"><b></b><span class="sr"> given</span></span>' +
      '<span class="left"><b></b><span class="sr"> left</span></span>';
    row.querySelector('strong').textContent = lot.variety;
    row.querySelector('small').textContent = lot.crop + ' · ' + lot.year;
    row.setAttribute('aria-description',lot.id);
    row.onclick = () => {
      select(lot);
      row.scrollIntoView({block:'nearest'});
    };
    row.onkeydown = event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const visible = lots.filter(candidate => !candidate.row.hidden);
        visible[visible.indexOf(lot) + (event.key === 'ArrowDown' ? 1 : -1)]?.row.focus();
      }
    };
    el('list').append(row);
    lots.push(Object.assign(lot,{row,index}));
  });
  el('loading').hidden = true;
  el('csv').disabled = false;
  try { refresh(read()); }
  catch { refresh([]); notify('Allow local storage to save handouts.'); }
  if (events.length) select(lookup(events.at(-1).id));
  filter();
  if (events.length && selected) selected.row.scrollIntoView({block:'nearest'});
}
start().catch(() => el('loading').textContent = 'Could not open the inventory. Reload to try again.');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js');
