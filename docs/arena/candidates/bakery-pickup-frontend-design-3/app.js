const storageKey = 'crumb_pickup_v1';
const undoKey = storageKey + '_last_pickup';
const $ = selector => document.querySelector(selector);
const query = $('#query'), filter = $('#filter'), orders = $('#orders');
const compact = matchMedia('(max-width: 750px)');
function labelSearch() {
  query.placeholder = compact.matches ? 'Name or #' : 'Customer or order number';
}
compact.addEventListener('change',labelSearch);
labelSearch();
const dialog = $('dialog'), amount = $('#amount'), undo = $('#undo');
const error = $('#error'), notice = $('#notice'), reason = $('#reason');
let batch, last, pending;
const remaining = line => line.ordered - line.collected;
const complete = order => order.lines.every(line => !remaining(line));
const normalize = value => value.normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase();
const itemCount = n => n + (n === 1 ? ' item' : ' items');
const product = line => batch.products.find(p => p.sku === line.sku).name;

function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  parent.append(el);
  return el;
}
function icon(name) {
  const el = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(el.namespaceURI, 'use');
  el.setAttribute('aria-hidden','true');
  use.setAttribute('href','#' + name);
  el.append(use);
  return el;
}
function button(parent, text, label, cls, action) {
  const btn = add(parent, 'button', text, cls);
  btn.setAttribute('aria-label', label);
  btn.title = label;
  btn.onclick = action;
  return btn;
}
function showDay() {
  const date = new Date(batch.date + 'T12:00:00');
  $('h1').textContent = date.toLocaleDateString('en-GB', {weekday:'long'}) + ' pickups';
  $('time').dateTime = batch.date;
  $('time').textContent = date.toLocaleDateString('en-GB', {dateStyle:'long'});
  const done = batch.orders.filter(complete).length;
  const all = batch.orders.length, open = all - done;
  $('#remaining').textContent = 'All day • ' + open + (open === 1 ? ' order left' : ' orders left');
  const totals = $('#totals');
  totals.replaceChildren();
  for (const p of batch.products) {
    const count = batch.orders.flatMap(o => o.lines).filter(l => l.sku === p.sku)
      .reduce((total,l) => total + remaining(l),0);
    const item = add(totals,'li');
    if (['BUN','TART','RYE'].includes(p.sku)) {
      const img = add(item,'img');
      img.alt = '';
      img.src = p.sku + '.svg';
    }
    add(item,'span',p.name);
    add(item,'strong',count);
  }
  [...$('#tabs').children].forEach((tab,i) => {
    tab.querySelector('span').textContent = [all,open,done][i];
  });
  undo.disabled = !last;
  undo.title = undo.ariaLabel = last ? 'Undo last pickup for ' + last.id : 'Undo last pickup';
  $('#undo span').textContent = last ? 'Undo pickup (' + last.id + ')' : 'Undo pickup';
  $('#download').disabled = false;
}

function render() {
  if (!batch) return;
  const term = normalize(query.value.trim()).replace(/^#/, '');
  orders.replaceChildren();
  for (const order of batch.orders) {
    const done = complete(order);
    if (filter.value !== 'all' && filter.value !== (done ? 'collected' : 'outstanding')) continue;
    if (!normalize(order.customer + ' ' + order.id).includes(term)) continue;
    const row = add(orders, 'article', '', 'grid' + (done ? ' done' : ''));
    row.tabIndex = -1;
    row.setAttribute('aria-label', [order.time, order.customer, order.id, done ? 'Collected' : 'Outstanding'].join(', '));
    row.dataset.order = order.id;
    const info = add(row,'div','','identity');
    add(info,'time',order.time);
    add(info,'h2', order.customer);
    add(info,'b',order.id);
    add(info,'p', order.note, 'note');
    const lines = add(row,'ul','','items');
    let left = 0;
    order.lines.forEach((line,i) => {
      const name = product(line), ref = name + ' for ' + order.id;
      const li = add(lines, 'li','','line');
      add(li,'span',name,'product');
      const edit = button(li,line.ordered,'Edit ordered quantity of ' + ref + ', ' + line.ordered + ' ordered','edit',()=>editLine(order,i,false));
      add(edit,'span',' ordered','small');
      edit.append(icon('pen'));
      add(add(li,'span',line.collected,'collected'),'span',' collected','small');
      add(add(li,'strong',remaining(line),'left'),'span',' left','small');
      if (remaining(line)) {
        left += remaining(line);
        button(li,'Pick up','Pick up ' + ref,'pick',()=>editLine(order,i,true));
      } else if (!done) {
        const check = add(li,'span','Done','check');
        check.prepend(icon('tick'));
      }
    });
    if (done) {
      const badge = add(row,'strong','Collected','check');
      badge.prepend(icon('tick'));
    } else {
      const collect = button(row,'Collect all','Collect all remaining ' + itemCount(left) + ' for ' + order.id, 'primary finish',()=>pickup(order));
      collect.prepend(icon('bag'));
    }
  }
  if (!orders.children.length) {
    const empty = add(orders,'div','','empty');
    add(empty,'p','No matching orders.');
    button(empty,'Show all orders','Show all orders','',()=>{resetFilters(); render(); query.focus()});
  }
}

function clearMessages() { notice.textContent = error.textContent = ''; }
function update(rowId, text) {
  clearMessages();
  showDay();
  render();
  notice.textContent = text;
  const target = [...orders.children].find(row => row.dataset.order === rowId);
  (target || query).focus();
}
function save(next, history) {
  const previous = localStorage.getItem(undoKey);
  let historyWritten = false;
  try {
    if (history) localStorage.setItem(undoKey, JSON.stringify(history));
    else localStorage.removeItem(undoKey);
    historyWritten = true;
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    if (historyWritten) {
      if (previous) localStorage.setItem(undoKey, previous);
      else localStorage.removeItem(undoKey);
    }
    (dialog.open ? reason : error).textContent = 'Could not save changes in this browser. Orders are unchanged.';
    return false;
  }
  batch = next;
  last = history;
  if (dialog.open) dialog.close();
  return true;
}

function pickup(order, index, quantity) {
  const next = structuredClone(batch);
  const copy = next.orders.find(o => o.id === order.id);
  const history = {id: order.id, lines: []};
  let count = 0;
  copy.lines.forEach((line,i) => {
    if (!remaining(line) || (index !== undefined && index !== i)) return;
    history.lines.push({index:i, collected:line.collected});
    const n = quantity ?? remaining(line);
    count += n;
    line.collected += n;
  });
  if (save(next,history)) update(order.id, order.id + ' picked up ' + (quantity ? quantity + ' × ' + product(order.lines[index]) : itemCount(count)) + '.');
}

undo.onclick = () => {
  const next = structuredClone(batch);
  const order = next.orders.find(o => o.id === last.id);
  for (const line of last.lines) order.lines[line.index].collected = line.collected;
  if (save(next,null)) update(order.id, 'Last pickup undone for ' + order.id + '.');
};

function openForm(who, title, context, submit, handler, initial) {
  clearMessages();
  $('#who').textContent = who;
  $('#action-title').textContent = title;
  $('#context').textContent = context;
  $('#submit').textContent = submit;
  $('#quantity').hidden = initial === undefined;
  reason.textContent = '';
  pending = handler;
  dialog.showModal();
  if (initial !== undefined) {
    amount.value = initial;
    amount.focus();
    amount.select();
    amount.oninput();
  } else $('#cancel').focus();
}

function editLine(order,i,pick) {
  const line = order.lines[i], name = product(line);
  const max = pick ? remaining(line) : Number.MAX_SAFE_INTEGER;
  const min = pick ? 1 : line.collected;
  $('#quantity label').textContent = pick ? 'Pick up now' : 'Quantity ordered';
  amount.oninput = () => {
    reason.textContent = '';
    $('#decrease').disabled = Number(amount.value) <= min;
    $('#increase').disabled = Number(amount.value) >= max;
  };
  const change = step => {
    if (!/^\d+$/.test(amount.value)) { amount.focus(); return; }
    amount.value = Number(amount.value) + step;
    amount.oninput();
  };
  $('#increase').onclick = () => change(1);
  $('#decrease').onclick = () => change(-1);
  openForm(order.time + '   ' + order.customer + '   ' + order.id, name,
    line.ordered + ' ordered, ' + line.collected + ' collected, ' + remaining(line) + ' left.',
    pick ? 'Record pickup' : 'Save quantity', () => {
      const value = amount.value.trim(), n = Number(value);
      if (!/^\d+$/.test(value) || !Number.isSafeInteger(n)) {
        reason.textContent = 'Enter a whole number of ' + min + ' or more.';
      } else if (n < min) {
        reason.textContent = pick ? 'Pick up at least 1 item.' : 'Already collected ' + min + '. Order at least ' + min + '.';
      } else if (n > max) {
        reason.textContent = 'Only ' + max + ' left to collect. Enter ' + max + ' or fewer.';
      } else if (pick) {
        pickup(order, i, n);
        return;
      } else {
        const next = structuredClone(batch);
        next.orders.find(o => o.id === order.id).lines[i].ordered = n;
        if (save(next,last)) update(order.id, order.id + ' now has ' + n + ' × ' + name + ' ordered.');
        return;
      }
      amount.focus();
      amount.select();
    }, pick ? 1 : line.ordered);
}
$('#action').onsubmit = event => { event.preventDefault(); pending(); };
$('#cancel').onclick = () => dialog.close();

for (const opt of filter.options) {
  const tab = button($('#tabs'),opt.text, opt.text, '',()=>{filter.value=opt.value; filter.onchange()});
  add(tab,'span');
}
function syncFilter() {
  [...$('#tabs').children].forEach((tab,i)=>tab.setAttribute('aria-pressed',i === filter.selectedIndex));
}
function resetFilters() {
  query.value = '';
  filter.value = 'all';
  syncFilter();
  clearMessages();
}
$('.controls').onsubmit = e => e.preventDefault();
query.oninput = filter.onchange = () => { clearMessages(); syncFilter(); render(); };

$('#download').onclick = () => {
  const file = new Blob([JSON.stringify(batch, null, 2)], {type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = batch.batchId + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
function valid(data) {
  if (!data.batchId || !data.bakery || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) ||
    isNaN(Date.parse(data.date)) ||
    !Array.isArray(data.products) || !Array.isArray(data.orders)) return false;
  const skus = new Set(data.products.map(p=>p.sku));
  return skus.size === data.products.length && data.products.every(p=>p.sku && p.name) &&
    new Set(data.orders.map(o=>o.id)).size === data.orders.length &&
    data.orders.every(o=> o.id && o.time && o.customer && Array.isArray(o.lines) &&
      o.lines.every(l => skus.has(l.sku) && Number.isSafeInteger(l.ordered) &&
      Number.isSafeInteger(l.collected) && l.collected >= 0 && l.collected <= l.ordered));
}
$('#import').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  clearMessages();
  try {
    const next = JSON.parse(await file.text());
    if (!valid(next)) throw Error();
    openForm(next.bakery + '   ' + next.date,'Open ' + next.orders.length + ' orders?',
      'This will replace the current list and clear the last pickup from undo.','Open orders',() => {
        if (save(next,null)) { resetFilters(); update(null,'Opened ' + file.name + '.'); }
      });
  } catch {
    error.textContent = 'Choose a valid Crumb orders JSON file. The list is unchanged.';
  }
};
async function start() {
  resetFilters();
  const saved = localStorage.getItem(storageKey);
  if (!saved && location.protocol === 'file:') {
    notice.textContent = 'Open orders.json or a downloaded shift with the folder button.';
    return;
  }
  batch = saved ? JSON.parse(saved) : await fetch('orders.json').then(response => response.json());
  last = saved && JSON.parse(localStorage.getItem(undoKey));
  showDay();
  render();
}
start().catch(()=> {error.textContent = 'Could not open the pickup list. Open an orders JSON file to continue.';});
