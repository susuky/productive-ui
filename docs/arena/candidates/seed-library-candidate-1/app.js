const $ = id => document.getElementById(id);
const key = 'seed-library:' + new URL('./', location.href).pathname;
const mobile = matchMedia('(max-width: 820px)');
const search = $('find'), field = $('quantity'), side = document.querySelector('.side');
const cards = new Map(), drafts = new Map();
let lots = [], journal = [], selected, matches, undone;

function readLog() {
  return JSON.parse(localStorage.getItem(key) || '[]');
}
function record(id) {
  return lots.find(lot => lot.id === id);
}
function given(lot) {
  return journal.reduce((n,entry) => entry.id === lot.id ? n + entry.amount : n, 0);
}
function left(lot) {
  return lot.initialPackets - given(lot);
}
function addRow(lot, i) {
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML = '<button class="columns choice" type="button">' +
    '<span class="identity"><span class="sr">Select lot</span><svg aria-hidden="true" class="thumb" viewBox="0 0 300 210"><use href="#plate'+i+'"/></svg>' +
    '<span><b class="variety"></b><span class="meta"></span></span></span>' +
    '<span class="year"></span><span class="number"><span class="used"></span><span class="sr unit"> given</span></span><span class="number"><strong class="balance"></strong><span class="sr unit"> left</span></span>' +
    '<span class="tick" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></span></button>';
  row.querySelector('.variety').textContent = lot.variety;
  row.querySelector('.meta').textContent = lot.crop + ' · ' + lot.id;
  const vintage = document.createElement('span');
  vintage.className = 'mobile-year';
  vintage.textContent = ' · ' + lot.year;
  row.querySelector('.meta').append(vintage);
  row.querySelector('.year').textContent = lot.year;
  const button = row.querySelector('button');
  button.addEventListener('click', e => {
    select(lot);
    if (e.detail === 0 && !field.disabled) {
      field.focus({preventScroll:true});
      field.select();
    }
    if (mobile.matches) row.scrollIntoView({block:'nearest'});
  });
  $('lots').append(row);
  cards.set(lot, row);
}
function notice(message = '') {
  $('error').textContent = message;
  if (message) field.setAttribute('aria-invalid','true');
  else field.removeAttribute('aria-invalid');
}
function select(lot) {
  if (lot !== selected) {
    if (selected) drafts.set(selected.id,field.value);
    selected = lot;
    field.value = lot ? drafts.get(lot.id) ?? '1' : '1';
    notice();
  }
  render();
}
function filter() {
  const words = search.value.trim().toLowerCase().split(/\s+/);
  matches = lots.filter(lot => {
    const description = [lot.crop,lot.variety,lot.id,lot.year].join(' ').toLowerCase();
    const match = words.every(word => description.includes(word));
    cards.get(lot).hidden = !match;
    return match;
  });
  $('clear').hidden = !search.value;
  $('empty').hidden = !!matches.length;
  $('empty').textContent = 'No matching lots. Try a different crop or variety.';
  $('count').textContent = matches.length + ' matching lots';
  select(matches.includes(selected) ? selected : matches[0]);
}
function stepState() {
  const value = field.valueAsNumber;
  $('less').disabled = field.disabled || value <= 1;
  $('more').disabled = field.disabled || value >= left(selected);
}
function render() {
  const assigned = journal.reduce((n,item)=>n+item.amount,0);
  $('stock').textContent = lots.reduce((n,lot)=>n+lot.initialPackets,0) - assigned;
  $('given').textContent = assigned;
  for (const [lot,row] of cards) {
    const button = row.querySelector('button');
    const n = left(lot);
    row.classList.toggle('active',lot===selected);
    button.setAttribute('aria-pressed',lot===selected);
    row.querySelector('.used').textContent = given(lot);
    row.querySelector('.balance').textContent = n;
    row.classList.toggle('out',!n);
  }
  const parent = mobile.matches && selected ? cards.get(selected) : document.querySelector('main');
  if (side.parentElement !== parent) parent.append(side);
  $('packet').hidden = !selected;
  if (selected) {
    const n = left(selected);
    $('lot').textContent = selected.id;
    $('season').textContent = selected.year;
    $('name').textContent = selected.variety;
    $('crop').textContent = selected.crop;
    $('illustration').setAttribute('href','#plate'+lots.indexOf(selected));
    $('available').textContent = n+' of '+selected.initialPackets+' left';
    field.max = n;
    $('submit').disabled = field.disabled = !n;
    $('submit').textContent = n ? 'Give packets' : 'Out of stock';
    $('submit').setAttribute('aria-label',$('submit').textContent+' · '+selected.variety+' '+selected.crop);
    stepState();
  }
  const last = journal.at(-1);
  $('undo').disabled = !last;
  const describe = item => item.amount+' × '+record(item.id).variety;
  $('undo').setAttribute('aria-label', last ? 'Undo last handout of '+describe(last) : 'Undo last handout');
  $('latest').textContent = undone ? 'Returned '+describe(undone) : last ? 'Gave '+describe(last) : 'No handouts yet';
  if (undone && last) $('latest').textContent += ' · Last gave '+describe(last);
}
function save(next, reversal) {
  try { localStorage.setItem(key,JSON.stringify(next)); }
  catch {
    $('failure').textContent = 'Could not save. Allow site storage and try again.';
    return;
  }
  $('failure').textContent = '';
  journal = next;
  undone = reversal;
  if (!reversal) field.value = '1';
  notice();
  render();
  if (!reversal && field.disabled) $('undo').focus();
  if (reversal && !journal.length && selected) cards.get(selected).querySelector('button').focus({preventScroll:true});
}
function latestLog() {
  const current = readLog();
  if (JSON.stringify(current) !== JSON.stringify(journal)) {
    journal = current;
    undone = null;
    render();
  }
}
function change(delta) {
  const n = field.valueAsNumber;
  field.value = Number.isInteger(n) ? Math.max(1, Math.min(left(selected), n + delta)) : 1;
  notice();
  stepState();
}
function give(event) {
  event.preventDefault();
  latestLog();
  const amount = field.valueAsNumber;
  if (!/^[0-9]+$/.test(field.value) || amount < 1) {
    notice('Enter a positive whole number.');
  } else if (amount > left(selected)) {
    notice('Only '+left(selected)+' packets left.');
  } else {
    save([...journal,{id:selected.id, amount}]);
    return;
  }
  field.focus();
  field.select();
}
function download() {
  latestLog();
  const table = [['id','crop','variety','year','initialPackets','givenPackets','remainingPackets'],
    ...lots.map(lot=>[lot.id,lot.crop,lot.variety,lot.year,lot.initialPackets,given(lot),left(lot)])];
  const csv = table.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF',csv,'\r\n'],{type:'text/csv;charset=utf-8'}));
  link.download = 'seed-library.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
async function start() {
  try {
    const response = await fetch('./lots.json');
    lots = await response.json();
    journal = readLog();
  } catch {
    $('empty').textContent = 'Could not open inventory. Allow site storage and reload this page.';
    return;
  }
  lots.forEach(addRow);
  selected = record(journal.at(-1)?.id);
  filter();
  $('download').disabled = false;
  $('download').onclick = download;
  field.oninput = () => { notice(); stepState(); };
  $('less').onclick = () => change(-1);
  $('more').onclick = () => change(1);
  $('give').onsubmit = give;
  $('undo').onclick = () => {
    latestLog();
    if (journal.length) save(journal.slice(0,-1),journal.at(-1));
  };
  search.oninput = filter;
  search.onkeydown = event => {
    if (event.key==='Enter' && !event.isComposing && selected) {
      if (field.disabled) cards.get(selected).querySelector('button').focus();
      else { field.focus(); field.select(); }
    }
  };
  $('clear').onclick = () => { search.value=''; filter(); search.focus(); };
  mobile.onchange = render;
  window.addEventListener('storage',latestLog);
  window.addEventListener('pageshow',latestLog);
}
start();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js');
