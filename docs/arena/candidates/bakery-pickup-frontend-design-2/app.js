const $ = selector => document.querySelector(selector);
const storageKey = 'crumb_pickup_v1';
const historyKey = 'crumb_pickup_undo';
const search = $('#query');
const filter = $('#filter');
const orders = $('#orders');
const download = $('#download');
const undo = $('#undo');
const problem = $('#problem');
const dialog = $('dialog');
const qty = $('#qty');
const issue = $('#issue');
const confirmButton = $('#confirm');
const toast = $('#toast');

let batch, lastPickup, dismissTimer;
const left = line => line.ordered - line.collected;
const complete = order => order.lines.every(line => !left(line));
const nameFor = line => batch.products.find(product => product.sku === line.sku).name;
const identity = order => [order.time, order.customer, order.id].join(', ');

function add(parent, tag, className, text = '') {
  const child = document.createElement(tag);
  child.className = className;
  child.textContent = text;
  parent.append(child);
  return child;
}

function icon(parent, id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', '#' + id + '-icon');
  svg.append(use);
  parent.append(svg);
}

function notify(text) {
  clearTimeout(dismissTimer);
  toast.textContent = text;
  dismissTimer = setTimeout(() => { toast.textContent = ''; }, 3100);
}

// Store a single receipt separately so order files retain their original format.
function save(next, receipt, message, targetId) {
  try {
    if (receipt) localStorage.setItem(historyKey, JSON.stringify(receipt));
    else localStorage.removeItem(historyKey);
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    const alert = dialog.open ? issue : problem;
    alert.textContent = 'Could not save. Check browser storage and try again. Your orders are unchanged.';
    if (lastPickup) localStorage.setItem(historyKey, JSON.stringify(lastPickup));
    else localStorage.removeItem(historyKey);
    return;
  }
  batch = next;
  lastPickup = receipt;
  if (dialog.open) dialog.close();
  problem.textContent = '';
  render();
  notify(message);
  (document.getElementById(targetId) || search).focus({preventScroll: true});
  document.activeElement.scrollIntoView({block: 'nearest'});
}

function change(order, index, amount, editing = false) {
  const next = structuredClone(batch);
  const copy = next.orders.find(o => o.id === order.id);
  let receipt = lastPickup;
  let message;
  if (editing) {
    copy.lines[index].ordered = amount;
    message = order.id + ' updated. ' + nameFor(copy.lines[index]) + ' × ' + amount;
  } else {
    receipt = {batchId: batch.batchId, orderId: order.id, before: order.lines.map(l => l.collected)};
    if (index === undefined) {
      for (const line of copy.lines) line.collected = line.ordered;
      message = order.id + ' collected in full';
    } else {
      copy.lines[index].collected += amount;
      message = order.id + ' picked up ' + amount + ' × ' + nameFor(copy.lines[index]);
    }
  }
  save(next, receipt, message, order.id);
}

undo.onclick = () => {
  const next = structuredClone(batch);
  const order = next.orders.find(o => o.id === lastPickup.orderId);
  order.lines.forEach((line, i) => { line.collected = lastPickup.before[i]; });
  save(next, null, 'Undid last pickup for ' + order.id, order.id);
};

function openDialog(who, title, details, action, submit, field = '') {
  $('#who').textContent = who;
  $('#action').textContent = title;
  $('#detail').textContent = details;
  $('#quantity').hidden = !field;
  $('#label').textContent = field;
  confirmButton.textContent = action;
  issue.textContent = '';
  $('#adjust').onsubmit = e => {
    e.preventDefault();
    submit();
  };
  dialog.showModal();
  if (field) {
    qty.focus();
    qty.select();
  } else {
    $('#cancel').focus();
  }
}

$('#close').onclick = $('#cancel').onclick = () => dialog.close();
function editLine(order, index, editing) {
  const line = order.lines[index];
  const product = nameFor(line);
  const floor = editing ? line.collected : 1;
  const ceiling = editing ? Number.MAX_SAFE_INTEGER : left(line);
  qty.min = floor;
  qty.max = ceiling;
  qty.value = editing ? line.ordered : 1;
  const problemText = () => {
    const amount = qty.valueAsNumber;
    if (!Number.isSafeInteger(amount)) return 'Enter a whole number.';
    if (amount < floor) return editing
      ? 'Already collected ' + floor + '. Order at least ' + floor + '.'
      : 'Pick up at least 1 item.';
    if (amount > ceiling) return 'Only ' + ceiling + ' left. Pick up ' + ceiling + ' or fewer.';
    return '';
  };
  function update() {
    issue.textContent = problemText();
    qty.setAttribute('aria-invalid', String(!!issue.textContent));
    $('#less').disabled = qty.valueAsNumber <= floor;
    $('#more').disabled = qty.valueAsNumber >= ceiling;
  }
  qty.oninput = update;
  $('#less').onclick = () => { qty.stepDown(); update(); };
  $('#more').onclick = () => { qty.stepUp(); update(); };
  openDialog(identity(order), product,
    line.ordered + ' ordered, ' + line.collected + ' collected, ' + left(line) + ' left',
    editing ? 'Save changes' : 'Pick up',
    () => {
      update();
      if (issue.textContent) { qty.focus(); qty.select(); return; }
      change(order, index, qty.valueAsNumber, editing);
    }, editing ? 'Quantity ordered' : 'Pick up now');
  update();
}

function renderOrder(order) {
  const done = complete(order);
  const ticket = add(orders, 'article', 'row ticket' + (done ? ' done' : ''));
  ticket.setAttribute('aria-labelledby', order.id);
  add(ticket, 'time', 'time', order.time);
  const info = add(ticket, 'div', 'info');
  const heading = add(info, 'h2', 'person', order.customer);
  heading.id = order.id;
  heading.tabIndex = -1;
  add(heading, 'span', 'code', order.id);
  heading.setAttribute('aria-label', identity(order));
  if (order.note) add(info, 'p', 'note', order.note);
  const list = add(ticket, 'ul', 'lines');
  order.lines.forEach((line, i) => {
    const product = nameFor(line);
    const label = product + ' for ' + order.id;
    const item = add(list, 'li', 'line');
    add(item, 'span', 'product', product);
    const edit = add(item, 'button', 'edit', line.ordered);
    icon(edit, 'edit');
    edit.title = 'Edit quantity ordered for ' + label;
    edit.setAttribute('aria-label', 'Edit ordered quantity for ' + label + ', ' + line.ordered + ' ordered');
    edit.onclick = () => editLine(order, i, true);
    for (const [kind, amount] of [['collected', line.collected], ['left', left(line)]]) {
      const count = add(item, 'span', kind, amount);
      add(count, 'span', 'unit', ' ' + kind);
    }
    if (left(line)) {
      const pick = add(item, 'button', 'pick', 'Pick up');
      pick.setAttribute('aria-label', 'Pick up ' + label);
      pick.onclick = () => editLine(order, i, false);
    } else {
      const marked = add(item, 'span', 'marked');
      icon(marked, 'check');
      marked.setAttribute('aria-label', 'Line collected');
    }
  });
  if (done) {
    const badge = add(ticket, 'strong', 'finished');
    icon(badge, 'check');
    badge.append('Collected');
  } else {
    const all = add(ticket, 'button', 'primary collect');
    icon(all, 'bag');
    all.append('Collect all');
    all.setAttribute('aria-label', 'Collect all remaining items for ' + order.id);
    all.onclick = () => change(order);
  }
}

function render() {
  if (!batch) return;
  const date = new Date(batch.date + 'T12:00:00');
  $('h1').textContent = date.toLocaleDateString('en-GB', {weekday:'long'}) + ' pickups';
  $('#batchDate').textContent = date.toLocaleDateString('en-GB', {dateStyle:'long'}) +
    (batch.sample ? ' (sample)' : '');
  const collected = batch.orders.filter(complete).length;
  const counts = {all: batch.orders.length, collected, outstanding: batch.orders.length - collected};
  filter.querySelectorAll('input').forEach(radio => {
    radio.nextElementSibling.textContent = counts[radio.value];
  });
  const totals = $('#totals');
  totals.replaceChildren();
  for (const product of batch.products) {
    const count = batch.orders.flatMap(o => o.lines)
      .filter(l => l.sku === product.sku).reduce((sum, l) => sum + left(l), 0);
    const item = add(totals, 'li', 'food');
    if (['BUN','RYE','TART'].includes(product.sku)) {
      const image = add(item, 'img', 'art');
      image.alt = '';
      image.src = product.sku.toLowerCase() + '.svg';
    }
    const tally = add(item, 'div', 'tally');
    add(tally, 'strong', 'number', count);
    add(tally, 'span', '', product.name);
  }
  orders.replaceChildren();
  const status = filter.querySelector(':checked').value;
  const query = search.value.trim().toLowerCase();
  for (const order of batch.orders) {
    if (status !== 'all' && status !== (complete(order) ? 'collected' : 'outstanding')) continue;
    if (!(order.customer + ' ' + order.id).toLowerCase().includes(query)) continue;
    renderOrder(order);
  }
  if (!orders.children.length) {
    const empty = add(orders, 'div', 'empty', 'No matching orders.');
    empty.setAttribute('role', 'status');
    const reset = add(empty, 'button', 'pick', 'Show all orders');
    reset.onclick = () => { resetFilters(); render(); search.focus(); };
  }
  download.disabled = false;
  undo.disabled = !lastPickup;
  undo.title = 'Undo last pickup' + (lastPickup ? ' for ' + lastPickup.orderId : '');
}

function resetFilters() {
  search.value = '';
  filter.querySelector('[value="all"]').checked = true;
}
$('.filterbar').onsubmit = e => e.preventDefault();
search.oninput = filter.onchange = render;

download.onclick = () => {
  const file = new Blob([JSON.stringify(batch, null, 2)], {type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = batch.batchId + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

$('#open').onclick = () => $('#file').click();
$('#file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  problem.textContent = '';
  try {
    const data = JSON.parse(await file.text());
    const products = new Set(data.products.map(p => p.sku));
    if (!data.batchId || !data.date || !Array.isArray(data.orders) ||
        !data.orders.every(o => o.id && o.customer && o.time && Array.isArray(o.lines) &&
          o.lines.every(l => products.has(l.sku) && Number.isSafeInteger(l.ordered) &&
            Number.isSafeInteger(l.collected) && l.collected >= 0 && l.ordered >= l.collected))) {
      throw new Error();
    }
    const load = () => {
      resetFilters();
      save(data, null, 'Opened ' + data.batchId);
    };
    if (!localStorage.getItem(storageKey)) load();
    else openDialog(data.batchId, 'Open ' + data.orders.length + ' orders?',
      'This replaces the orders and undo history saved in this browser.', 'Open file', load);
  } catch {
    problem.textContent = 'Could not open that file. Choose a Crumb orders JSON download with valid quantities.';
  }
};

async function start() {
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    batch = JSON.parse(saved);
    const receipt = JSON.parse(localStorage.getItem(historyKey));
    if (receipt?.batchId === batch.batchId) lastPickup = receipt;
  } else {
    batch = location.protocol === 'file:' ? sampleOrders : await fetch('orders.json').then(r => r.json());
  }
  render();
}

// A browser opened directly from disk cannot fetch a neighboring JSON file.
const sampleOrders = {"batchId":"CRUMB-20270417","bakery":"Crumb","date":"2027-04-17","sample":true,"products":[{"sku":"RYE","name":"Rye loaf"},{"sku":"BUN","name":"Cardamom bun"},{"sku":"TART","name":"Apricot tart"}],"orders":[{"id":"CR-101","customer":"Lou Park","time":"07:30","note":"Two small bags.","lines":[{"sku":"RYE","ordered":2,"collected":2},{"sku":"BUN","ordered":2,"collected":2}]},{"id":"CR-102","customer":"Kim Rowan","time":"08:00","note":"Tarts in a flat box.","lines":[{"sku":"RYE","ordered":1,"collected":0},{"sku":"TART","ordered":4,"collected":0}]},{"id":"CR-103","customer":"Alex Chen","time":"08:15","note":"Label the bag “Quai 3”.\nBuns first, bread later.","lines":[{"sku":"BUN","ordered":4,"collected":0},{"sku":"RYE","ordered":2,"collected":0}]},{"id":"CR-104","customer":"Zoë Huang","time":"08:30","note":"Write \"For Léa\" on the box.","lines":[{"sku":"BUN","ordered":6,"collected":0},{"sku":"TART","ordered":2,"collected":0}]},{"id":"CR-105","customer":"Alex Chen","time":"09:00","note":"Café pickup · side door.","lines":[{"sku":"BUN","ordered":3,"collected":0},{"sku":"TART","ordered":3,"collected":0}]},{"id":"CR-106","customer":"Noah Díaz","time":"09:15","note":"No slicing, please.","lines":[{"sku":"RYE","ordered":3,"collected":0},{"sku":"TART","ordered":1,"collected":0}]}]};
start().catch(() => { problem.textContent = 'Could not open the pickup list. Open an orders file to continue.'; });
