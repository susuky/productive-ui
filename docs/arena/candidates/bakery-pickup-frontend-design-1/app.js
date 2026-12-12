'use strict';

const storageKey = 'crumb_pickup_v1';
const undoKey = storageKey + '_last_pickup';
const $ = selector => document.querySelector(selector);
const search = $('#query'), filter = $('#filter'), orders = $('#orders');
const dialog = $('dialog'), quantity = $('#quantity'), error = $('#error');
const undo = $('#undo'), download = $('#download');
const drawings = {RYE:'rye.svg', BUN:'bun.svg', TART:'tart.svg'};
let batch, lastPickup, noticeTimer, submitChange;

function add(parent, tag, text, className) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (className) el.className = className;
  parent.append(el);
  return el;
}

function icon(parent, name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('aria-hidden','true');
  const use = document.createElementNS(ns,'use');
  use.setAttribute('href','#i-' + name);
  svg.append(use);
  parent.prepend(svg);
}

function button(parent, label, className, onclick, accessName) {
  const el = add(parent, 'button', label, className);
  el.type = 'button';
  el.onclick = onclick;
  if (accessName) el.setAttribute('aria-label', accessName);
  return el;
}

const remaining = line => line.ordered - line.collected;
const complete = order => order.lines.every(line => remaining(line) === 0);
const productName = line => batch.products.find(p => p.sku === line.sku).name;
const identity = order => [order.id, order.customer, order.time].join(', ');
const amount = value => Number.isSafeInteger(value) && value >= 0;

function drawDay() {
  const date = new Date(batch.date + 'T00:00:00');
  $('h1').textContent = date.toLocaleDateString('en-GB', {weekday:'long'}) + ' pickups';
  $('#date').dateTime = batch.date;
  $('#date').textContent = date.toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric'});
  $('#sample').hidden = !batch.sample;
  const n = batch.orders.length;
  $('#dayCount').textContent = n === 1 ? '1 order today' : 'All ' + n + ' orders today';
  const totals = $('#totals');
  totals.replaceChildren();
  const counts = new Map(batch.products.map(p => [p.sku,0]));
  for (const order of batch.orders) {
    for (const line of order.lines) counts.set(line.sku,counts.get(line.sku) + remaining(line));
  }
  for (const product of batch.products) {
    const li = add(totals,'li');
    if (Object.hasOwn(drawings,product.sku)) {
      const img = add(li,'img');
      img.alt = '';
      img.src = drawings[product.sku];
    }
    const title = add(li,'span',product.name);
    add(li,'strong',counts.get(product.sku));
  }
  undo.disabled = !lastPickup;
  undo.title = lastPickup ? 'Undo last pickup for ' + lastPickup.id : 'No pickups to undo';
  undo.setAttribute('aria-label',lastPickup ? undo.title : 'Undo last pickup');
  download.disabled = false;
}

function drawOrder(order) {
  const done = complete(order);
  const row = add(orders, 'article', null, done ? 'done' : '');
  row.id = 'order-' + order.id;
  row.tabIndex = -1;
  row.setAttribute('aria-label',identity(order) + (done ? ', Collected' : ', Outstanding'));
  const stub = add(row,'div',null,'stub');
  add(stub,'time',order.time);
  add(stub,'b',order.id);
  const person = add(row,'div',null,'customer');
  add(person,'h2',order.customer);
  if (order.note) add(person,'p',order.note,'note');

  const list = add(row, 'ul', null, 'products');
  order.lines.forEach((line,i) => {
    const name = productName(line);
    const left = remaining(line);
    const li = add(list,'li',null,left ? '' : 'finished');
    const product = add(li,'span',name,'product');
    const editLabel = 'Edit ordered quantity for ' + name + ', ' + identity(order);
    const edit = button(product,'','edit',() => openLine(order,i,true),editLabel);
    edit.title = editLabel;
    icon(edit,'edit');
    const picked = add(li,'span',null,'picked');
    add(picked,'b',line.collected);
    add(picked,'span',' / ','divider');
    add(picked,'span',line.ordered);
    add(picked,'span',' collected','small-label');
    const count = add(li,'span',null,'left');
    add(count,'b',left);
    add(count,'span',' left','small-label');
    if (left) {
      button(li,'Pick up','pick',() => openLine(order,i,false),'Pick up ' + name + ', ' + identity(order));
    } else {
      const checked = add(li,'span',null,'check');
      icon(checked,'check');
      add(checked,'span','Collected','sr');
    }
  });
  const whole = add(row,'div',null,'whole');
  if (done) {
    icon(add(whole,'strong','Collected'),'check');
  } else {
    const partial = order.lines.some(l => l.collected > 0);
    const label = partial ? 'Collect rest' : 'Collect all';
    button(whole,label,'primary',() => pickup(order),label + ' for ' + identity(order));
  }
}

function comparable(text) {
  return text.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase();
}

function renderOrders() {
  if (!batch) return;
  const query = comparable(search.value.trim()).replace(/^#/,'');
  const matches = batch.orders.filter(order =>
    comparable(order.customer + ' ' + order.id).includes(query));
  const collected = matches.filter(complete).length;
  const counts = {all:matches.length, outstanding:matches.length-collected, collected};
  for (const tab of $('#tabs').children) {
    tab.setAttribute('aria-pressed',String(tab.value === filter.value));
    tab.lastChild.textContent = counts[tab.value];
  }
  orders.replaceChildren();
  for (const order of matches) {
    const status = complete(order) ? 'collected' : 'outstanding';
    if (filter.value === 'all' || filter.value === status) drawOrder(order);
  }
  if (!orders.childElementCount) {
    const empty = add(orders,'div',null,'empty');
    add(empty,'h2','No matching orders.');
    button(empty,'Clear search and filters','',() => {
      resetFilters();
      renderOrders();
      search.focus();
    });
  }
}

function resetFilters() {
  search.value = '';
  filter.value = 'all';
}

for (const option of filter.options) {
  const tab = button($('#tabs'),option.textContent,'',() => {
    filter.value = option.value;
    renderOrders();
  });
  tab.value = option.value;
  add(tab,'span');
}
$('form[role="search"]').onsubmit = event => event.preventDefault();
search.oninput = filter.onchange = renderOrders;

function notify(text) {
  const message = $('.notice');
  clearTimeout(noticeTimer);
  message.textContent = text;
  noticeTimer = setTimeout(() => message.textContent = '', 3000);
}

function refuse(text) {
  if (dialog.open) {
    $('#refusal').textContent = text;
  } else {
    error.textContent = text;
    error.scrollIntoView({block:'nearest'});
  }
}

// A single undo record contains collected quantities only. Later order edits survive undo.
function commit(next, history, message, focusId) {
  const writeHistory = record => record
    ? localStorage.setItem(undoKey, JSON.stringify(record))
    : localStorage.removeItem(undoKey);
  try {
    if (history !== lastPickup) writeHistory(history);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (failure) {
      writeHistory(lastPickup);
      throw failure;
    }
  } catch {
    refuse('Could not save. The orders are unchanged. Check browser storage and try again.');
    return;
  }
  if (dialog.open) dialog.close();
  batch = next;
  lastPickup = history;
  error.textContent = '';
  if (!focusId) resetFilters();
  drawDay();
  renderOrders();
  const row = document.getElementById('order-' + focusId);
  (row || search).focus({preventScroll:true});
  if (row) row.scrollIntoView({block:'nearest'});
  else search.scrollIntoView({block:'nearest'});
  notify(message);
}

function updateOrder(order, change, history, message) {
  const next = structuredClone(batch);
  change(next.orders[batch.orders.indexOf(order)].lines);
  commit(next,history,order.id + '  ' + message,order.id);
}

function pickup(order, index, count) {
  const all = index === undefined;
  const history = {id:order.id, before:order.lines.map(l => l.collected)};
  updateOrder(order, lines => {
    if (all) lines.forEach(line => line.collected = line.ordered);
    else lines[index].collected += count;
  }, history, all ? 'Order collected' : count + ' × ' + productName(order.lines[index]) + ' collected');
}

undo.onclick = () => {
  const order = batch.orders.find(o => o.id === lastPickup.id);
  updateOrder(order,lines => {
    lines.forEach((l,i) => l.collected = lastPickup.before[i]);
  },null,'Last pickup undone');
};

function openLine(order,i,editing) {
  const line = order.lines[i], left = remaining(line);
  const min = editing ? line.collected : 1;
  const max = editing ? Number.MAX_SAFE_INTEGER : left;
  $('#context').textContent = order.id + '  /  ' + order.time + '  /  ' + order.customer;
  $('#action').textContent = productName(line);
  $('#current').textContent = line.collected + ' of ' + line.ordered + ' collected, ' + left + ' left';
  $('#entry').hidden = false;
  $('#entry label').textContent = editing ? 'Quantity ordered' : 'Quantity to collect';
  $('#rule').textContent = editing ? 'Minimum ' + min + ' already collected.' : 'Up to ' + left + ' this time.';
  $('#confirm').textContent = editing ? 'Save quantity' : 'Record pickup';
  quantity.value = editing ? line.ordered : 1;
  function refresh() {
    $('#refusal').textContent = '';
    quantity.removeAttribute('aria-invalid');
    $('#less').disabled = Number(quantity.value) <= min;
    $('#more').disabled = Number(quantity.value) >= max;
  }
  for (const [id,delta] of [['#less',-1],['#more',1]]) {
    $(id).onclick = () => {
      const current = Number(quantity.value);
      quantity.value = amount(current) ? Math.max(min,Math.min(max,current + delta)) : min;
      refresh();
    };
  }
  quantity.oninput = refresh;
  refresh();
  submitChange = () => {
    const n = Number(quantity.value);
    let reason;
    if (!/^\d+$/.test(quantity.value.trim()) || !amount(n)) {
      reason = editing ? 'Enter a whole number of at least ' + min + '.' : 'Enter a whole number from 1 to ' + max + '.';
    } else if (n < min) {
      reason = editing ? 'Already collected ' + min + '. Enter ' + min + ' or more.' : 'Collect at least 1 item.';
    } else if (n > max) {
      reason = 'Only ' + left + ' left. Enter ' + left + ' or less.';
    }
    if (reason) {
      refuse(reason);
      quantity.setAttribute('aria-invalid','true');
      quantity.select();
    } else if (editing) {
      updateOrder(order,lines => lines[i].ordered = n,lastPickup,productName(line) + ' order updated to ' + n);
    } else {
      pickup(order,i,n);
    }
  };
  dialog.showModal();
  quantity.select();
}

$('#change').onsubmit = event => {
  event.preventDefault();
  submitChange();
};
$('.close').onclick = $('#cancel').onclick = () => dialog.close();

download.onclick = () => {
  const file = new Blob([JSON.stringify(batch, null, 2)], {type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = batch.batchId + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

function validBatch(data) {
  if (!data?.batchId || !data.bakery || !data.date || !Array.isArray(data.products) ||
      !Array.isArray(data.orders)) return false;
  const skus = new Set(data.products.map(p => p.sku));
  return data.products.every(p => p.sku && typeof p.name === 'string') &&
    new Set(data.orders.map(o => o.id)).size === data.orders.length &&
    data.orders.every(o => o.id && o.customer && o.time && Array.isArray(o.lines) &&
      o.lines.every(l => skus.has(l.sku) && amount(l.ordered) && amount(l.collected) && remaining(l) >= 0));
}

$('#open').onclick = () => $('#file').click();
$('#file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  let incoming;
  try {
    incoming = JSON.parse(await file.text());
    if (!validBatch(incoming)) throw Error();
  } catch {
    refuse('Could not open this file. Choose a Crumb orders JSON file with valid quantities.');
    return;
  }
  const count = incoming.orders.length;
  const open = () => commit(incoming,null,'Opened ' + incoming.batchId);
  if (!localStorage.getItem(storageKey)) return open();
  $('#entry').hidden = true;
  $('#context').textContent = incoming.batchId;
  $('#action').textContent = 'Open ' + count + (count === 1 ? ' order?' : ' orders?');
  $('#current').textContent = 'This will replace the orders and undo history saved in this browser.';
  $('#refusal').textContent = '';
  $('#confirm').textContent = 'Open orders';
  submitChange = open;
  dialog.showModal();
};

async function start() {
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    batch = JSON.parse(saved);
    lastPickup = JSON.parse(localStorage.getItem(undoKey));
  } else if (location.protocol === 'file:') {
    batch = JSON.parse($('#starter').textContent);
  } else {
    batch = await fetch('orders.json').then(response => response.json());
  }
  drawDay();
  renderOrders();
}
start().catch(() => refuse('Could not open the pickup list. Use Open file to load an orders JSON file.'));

const compact = matchMedia('(max-width: 660px)');
function fitHint() {
  search.placeholder = compact.matches ? 'Name or ID' : 'Search customer or order number';
}
compact.onchange = fitHint;
fitHint();
