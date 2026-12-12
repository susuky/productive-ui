'use strict';

const storageKey = 'crumb_pickup_v1';
const historyKey = 'crumb_last_pickup';
const $ = id => document.getElementById(id);
const search = $('query');
const filter = $('filter');
const orders = $('orders');
const editor = $('editor');
const amount = $('amount');
const announcement = document.querySelector('[role=status]');
let batch;
let historyEntry;
let pendingImport;

function add(parent, tag, text = '', className = '') {
  const child = document.createElement(tag);
  child.textContent = text;
  child.className = className;
  parent.append(child);
  return child;
}

function icon(parent, name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');
  const use = document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#' + name);
  svg.append(use);
  parent.append(svg);
}

function action(parent, text, label, className, handler) {
  const button = add(parent, 'button', text, className);
  button.setAttribute('aria-label',label);
  button.onclick = handler;
  return button;
}

const left = line => line.ordered - line.collected;
const complete = order => order.lines.every(line => !left(line));
const productName = sku => batch.products.find(p => p.sku === sku).name;

function totals() {
  const sums = new Map(batch.products.map(p => [p.sku, 0]));
  for (const {lines} of batch.orders) {
    for (const line of lines) sums.set(line.sku, sums.get(line.sku) + left(line));
  }
  $('remaining').replaceChildren();
  for (const {sku, name} of batch.products) {
    const item = add($('remaining'), 'li');
    const art = {RYE:'rye', BUN:'bun', TART:'tart'}[sku];
    if (typeof art === 'string') {
      const img = add(item, 'img');
      img.alt = '';
      img.src = art + '.svg';
    }
    add(item, 'strong', sums.get(sku));
    add(item, 'span', name);
    item.setAttribute('aria-label',name + ', ' + sums.get(sku) + ' left today');
  }
}

function ticket(order) {
  const done = complete(order);
  const row = add(orders,'article','',done ? 'finished' : '');
  const head = add(row,'header');
  const title = add(head, 'h3', order.customer);
  title.id = order.id;
  title.tabIndex = -1;
  add(head, 'span', order.id, 'number');
  add(head, 'time', order.time);
  row.setAttribute('aria-label',order.customer + ' · ' + order.id + ' · ' + order.time);
  add(row,'p',order.note,'note');
  const items = add(row,'ul');
  let total = 0;
  order.lines.forEach((line, i) => {
    const name = productName(line.sku);
    const target = name + ' for ' + order.id + ', ' + order.customer + ' at ' + order.time;
    const remaining = left(line);
    total += remaining;
    const item = add(items,'li','',remaining ? '' : 'gone');
    const count = add(item,'div','','quantity');
    add(count,'strong',remaining);
    add(count,'span','left');
    const progress = line.collected + ' of ' + line.ordered + ' collected';
    const edit = action(item,'', 'Edit ordered quantity · ' + name + ' ' + progress + ' for ' + order.id + ' at ' + order.time, 'edit',
      () => editLine(order, i, 'edit'));
    edit.title = 'Edit ordered quantity of ' + name;
    add(edit,'span',name,'product');
    edit.append(document.createTextNode(' '));
    const status = add(edit,'span',progress,'progress');
    icon(status,'pencil');
    if (remaining) {
      action(item,'Pick up','Pick up ' + target + ', ' + remaining + ' left','pickup',
        () => editLine(order, i, 'pickup'));
    } else {
      const picked = add(item,'span','Collected','picked');
      icon(picked,'check');
    }
  });
  const footer = add(row, 'footer');
  add(footer,'span',done ? 'Collected' : 'Outstanding','state');
  if (!done) {
    const button = action(footer,'Collect all','Collect all remaining items for ' + order.id + ', ' + order.customer + ' at ' + order.time + ', ' + total + ' left',
      'all',() => collect(order));
    icon(button,'check');
  }
  add(row, 'p', '', 'problem').setAttribute('role','alert');
  return row;
}

function renderOrders() {
  const query = search.value.trim().toLowerCase();
  orders.replaceChildren();
  for (const order of batch.orders) {
    const status = complete(order) ? 'collected' : 'outstanding';
    if (filter.value !== 'all' && filter.value !== status) continue;
    if (!(order.customer + ' ' + order.id).toLowerCase().includes(query)) continue;
    ticket(order);
  }
  const n = orders.childElementCount;
  $('matches').textContent = n;
  $('empty').hidden = n > 0;
  announcement.textContent = n ? n + ' matching orders.' : 'No matching orders.';
}

function historyLabel() {
  if (!historyEntry) return '';
  const {id, items, whole} = historyEntry;
  const detail = whole ? 'all remaining items' : (items[0].after - items[0].before) + ' × ' + productName(items[0].sku);
  return id + ' · ' + detail;
}

function render() {
  const date = new Date(batch.date+'T12:00:00');
  $('bakery').textContent = batch.bakery;
  $('day').textContent = date.toLocaleDateString('en-GB', {weekday:'long',day:'numeric',month:'short',year:'numeric'}) + (batch.sample ? ' · Sample' : '');
  $('history').hidden = !historyEntry;
  if (historyEntry) {
    const verb = historyEntry.undone ? 'Redo' : 'Undo';
    $('historyText').textContent = verb + ' ' + historyEntry.id;
    const label = verb + ' ' + historyLabel() + ' pickup';
    $('history').title = label;
    $('history').setAttribute('aria-label',label);
    $('history').classList.toggle('redo',!!historyEntry.undone);
  }
  totals();
  renderOrders();
  $('download').disabled = false;
}

function clearMessages() {
  $('fileError').textContent = '';
  $('notice').textContent = '';
  for (const node of orders.querySelectorAll('.problem')) node.textContent = '';
}

function showError(node,message) {
  node.textContent = message;
  node.scrollIntoView({block:'nearest'});
}

// Keep the order file unchanged in shape. Write the pickup inverse separately,
// restoring it if the batch write fails.
function save(next, nextHistory, error) {
  let oldHistory;
  const changeHistory = nextHistory !== historyEntry;
  try {
    if (changeHistory) {
      oldHistory = localStorage.getItem(historyKey);
      if (nextHistory) localStorage.setItem(historyKey, JSON.stringify(nextHistory));
      else localStorage.removeItem(historyKey);
    }
    localStorage.setItem(storageKey,JSON.stringify(next));
  } catch {
    if (changeHistory && oldHistory !== undefined) {
      try {
        if (oldHistory === null) localStorage.removeItem(historyKey);
        else localStorage.setItem(historyKey,oldHistory);
      } catch {}
    }
    showError(error,'Could not save in this browser. Orders are unchanged. Check browser storage and try again.');
    return false;
  }
  batch = next;
  historyEntry = nextHistory;
  clearMessages();
  return true;
}

function changed(orderId,index,control,text) {
  const old = $(orderId)?.closest('article');
  const nextId = (old?.nextElementSibling || old?.previousElementSibling)?.querySelector('h3').id;
  const oldTop = old?.getBoundingClientRect().top;
  if (editor.open) editor.close();
  render();
  const current = $(orderId);
  const card = current?.closest('article');
  let target = current || $(nextId) || search;
  if (card && index !== undefined) {
    const item = card.querySelectorAll('li')[index];
    target = item.querySelector('.'+control) || item.querySelector('.edit');
  }
  if (card && oldTop !== undefined) window.scrollBy(0,card.getBoundingClientRect().top - oldTop);
  if (!card) $('notice').textContent = text;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
  announcement.textContent = text;
}

function collect(order,index,n) {
  const next = structuredClone(batch);
  const lines = next.orders.find(o => o.id === order.id).lines;
  const items = [];
  lines.forEach((line,i) => {
    if (!left(line) || (index !== undefined && i !== index)) return;
    const before = line.collected;
    line.collected += index === undefined ? left(line) : n;
    items.push({i,sku:line.sku,before,after:line.collected});
  });
  const error = editor.open ? $('refusal') : $(order.id).closest('article').querySelector('.problem');
  const entry = {batchId:batch.batchId,id:order.id,items,whole:index === undefined,undone:false};
  if (save(next,entry,error)) {
    changed(order.id,index,'pickup','Picked up ' + historyLabel() + '.');
  }
}

function applyHistory() {
  if (!historyEntry) return;
  const {id,items,undone} = historyEntry;
  const next = structuredClone(batch);
  const order = next.orders.find(o => o.id === id);
  for (const {i,before,after} of items) {
    const line = order.lines[i];
    if (undone && after > line.ordered) {
      showError($('fileError'),id + ' now has only ' + line.ordered + ' × ' + productName(line.sku) + ' ordered. Increase the order before redoing this pickup.');
      return;
    }
    line.collected = undone ? after : before;
  }
  const result = (undone ? 'Redid' : 'Undid') + ' pickup · ' + historyLabel() + '.';
  if (save(next,{...historyEntry,undone:!undone},$('fileError'))) {
    changed(id,historyEntry.whole ? undefined : items[0].i,'pickup',result);
  }
}

function editLine(order,index,kind) {
  clearMessages();
  const line = order.lines[index];
  const name = productName(line.sku);
  const pickup = kind === 'pickup';
  const min = pickup ? 1 : line.collected;
  const max = pickup ? left(line) : Number.MAX_SAFE_INTEGER;
  $('identity').textContent = [order.id, order.time, order.customer].join(' · ');
  $('editTitle').textContent = name;
  $('detail').textContent = line.ordered + ' ordered · ' + line.collected + ' collected · ' + left(line) + ' left';
  $('caption').textContent = pickup ? 'Quantity to pick up now' : 'Quantity ordered';
  $('commit').textContent = pickup ? 'Pick up' : 'Save quantity';
  amount.value = pickup ? '1' : line.ordered;
  function update() {
    $('refusal').textContent = '';
    amount.removeAttribute('aria-invalid');
    $('less').disabled = Number(amount.value) <= min;
    $('more').disabled = Number(amount.value) >= max;
  }
  function adjust(delta) {
    const value = Number(amount.value);
    amount.value = Number.isSafeInteger(value) ? Math.max(min,Math.min(max,value + delta)) : min;
    update();
  }
  $('less').onclick = () => adjust(-1);
  $('more').onclick = () => adjust(1);
  amount.oninput = update;
  update();
  editor.showModal();
  amount.focus();
  amount.select();
  editor.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const raw = amount.value.trim();
    const n = Number(raw);
    let refusal;
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(n)) {
      refusal = 'Enter a whole number of ' + min + ' or more.';
    } else if (pickup && n < 1) {
      refusal = 'Pick up at least 1 item.';
    } else if (pickup && n > max) {
      refusal = 'Only ' + max + ' left for this item. Enter 1 to ' + max + '.';
    } else if (n < min) {
      refusal = 'Already collected ' + min + '. Order at least ' + min + '.';
    }
    if (refusal) {
      amount.setAttribute('aria-invalid','true');
      amount.focus();
      amount.select();
      showError($('refusal'),refusal);
      return;
    }
    if (pickup) return collect(order,index,n);
    if (n === line.ordered) return editor.close();
    const next = structuredClone(batch);
    next.orders.find(o => o.id === order.id).lines[index].ordered = n;
    if (save(next,historyEntry,$('refusal'))) {
      changed(order.id,index,'edit',order.id + ' · ' + n + ' × ' + name + ' ordered.');
    }
  };
}

function readOrders(raw) {
  const data = JSON.parse(raw);
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const valid = text(data.batchId) && text(data.bakery) && text(data.date) &&
    Number.isFinite(Date.parse(data.date + 'T12:00:00')) &&
    Array.isArray(data.products) && Array.isArray(data.orders) &&
    data.products.every(p => text(p.sku) && text(p.name)) &&
    new Set(data.products.map(p => p.sku)).size === data.products.length &&
    new Set(data.orders.map(o => o.id)).size === data.orders.length &&
    data.orders.every(o => text(o.id) && text(o.customer) && text(o.time) &&
      typeof o.note === 'string' && Array.isArray(o.lines) &&
      o.lines.every(line => data.products.some(p => p.sku === line.sku) &&
        Number.isSafeInteger(line.ordered) && Number.isSafeInteger(line.collected) &&
        line.collected >= 0 && line.collected <= line.ordered));
  if (!valid) throw Error();
  return data;
}

function resetView() {
  search.value = '';
  filter.value = 'all';
}

function importBatch() {
  const modal = $('replacement');
  if (!save(pendingImport,null,modal.open ? $('importError') : $('fileError'))) return;
  if (modal.open) modal.close();
  resetView();
  render();
  $('notice').textContent = announcement.textContent = 'Opened ' + batch.batchId + ' · ' + batch.orders.length + ' orders.';
  search.focus();
}

$('open').onclick = () => $('upload').click();
$('upload').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  clearMessages();
  try {
    pendingImport = readOrders(await file.text());
  } catch {
    showError($('fileError'),'Could not open this file. Choose a Crumb orders JSON with valid whole quantities. Orders are unchanged.');
    return;
  }
  try {
    if (!localStorage.getItem(storageKey)) return importBatch();
  } catch {
    showError($('fileError'),'Allow browser storage to open this file.');
    return;
  }
  $('summary').textContent = pendingImport.batchId + ' · ' + pendingImport.orders.length + ' orders';
  $('importError').textContent = '';
  $('replacement').showModal();
};
$('replace').onclick = importBatch;
$('download').onclick = () => {
  const file = new Blob([JSON.stringify(batch,null,2)],{type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = batch.batchId + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
};

$('history').onclick = applyHistory;
document.addEventListener('keydown', event => {
  if (event.target.matches('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open]')) return;
  if (historyEntry && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && event.shiftKey === historyEntry.undone) {
    event.preventDefault();
    applyHistory();
  }
});
for (const button of document.querySelectorAll('.cancel')) button.onclick = () => button.closest('dialog').close();
document.querySelector('[role=search]').onsubmit = event => event.preventDefault();
search.oninput = filter.onchange = () => {
  if (!batch) return;
  clearMessages();
  renderOrders();
};
$('empty').querySelector('button').onclick = () => {
  resetView();
  search.oninput();
  search.focus();
};

async function start() {
  const saved = localStorage.getItem(storageKey);
  const raw = saved ?? (location.protocol === 'file:' ? $('starter').textContent : await fetch('orders.json').then(r => r.text()));
  batch = readOrders(raw);
  if (saved) {
    const prior = JSON.parse(localStorage.getItem(historyKey));
    if (prior?.batchId === batch.batchId) {
      const order = batch.orders.find(o => o.id === prior.id);
      if (order && prior.items.every(item => {
        const line = order.lines[item.i];
        return line?.sku === item.sku && line.collected === (prior.undone ? item.before : item.after);
      })) historyEntry = prior;
    }
  }
  render();
}

start().catch(() => showError($('fileError'),'Could not load orders. Check browser storage or open an orders JSON file.'));
