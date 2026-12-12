const storageKey = 'crumb_pickup_v1';
const search = document.querySelector('#query');
const filter = document.querySelector('#filter');
const orders = document.querySelector('#orders');
const download = document.querySelector('#download');
const message = document.querySelector('[role="status"]');
const error = document.querySelector('[role="alert"]');
let batch;

function add(parent, tag, text) {
  const child = document.createElement(tag);
  child.textContent = text;
  parent.append(child);
  return child;
}

function collect(order) {
  const previous = order.lines;
  order.lines = previous.map(line => ({...line, collected:line.ordered}));
  try {
    localStorage.setItem(storageKey, JSON.stringify(batch));
  } catch {
    order.lines = previous;
    error.textContent = 'Could not save this pickup. The order is unchanged.';
    return;
  }
  error.textContent = '';
  render();
  message.textContent = order.id + ' collected. ' + message.textContent;
  (document.getElementById(order.id) || search).focus();
}

function render() {
  if (!batch) return;
  const query = search.value.trim().toLowerCase();
  orders.replaceChildren();
  for (const order of batch.orders) {
    const complete = order.lines.every(line => line.collected === line.ordered);
    const status = complete ? 'collected' : 'outstanding';
    if (filter.value !== 'all' && filter.value !== status) continue;
    if (!(order.customer + ' ' + order.id).toLowerCase().includes(query)) continue;
    const row = add(orders, 'article', '');
    const info = add(row, 'div', '');
    const title = add(info, 'h2', order.time + ' · ' + order.customer + ' · ' + order.id);
    title.id = order.id;
    title.tabIndex = -1;
    row.setAttribute('aria-labelledby', order.id);
    add(info, 'p', order.note).className = 'note';
    const list = add(row, 'ul', '');
    for (const line of order.lines) {
      const product = batch.products.find(item => item.sku === line.sku);
      add(list, 'li', line.ordered + ' × ' + product.name);
    }
    if (complete) add(row, 'strong', 'Collected');
    else add(row, 'button', 'Collect ' + order.id).onclick = () => collect(order);
  }
  message.textContent = orders.childElementCount ? '' : 'No matching orders.';
}

async function start() {
  const saved = localStorage.getItem(storageKey);
  batch = saved ? JSON.parse(saved) : await fetch('orders.json').then(response => response.json());
  render();
  download.disabled = false;
}

document.querySelector('form').onsubmit = event => event.preventDefault();
search.oninput = filter.onchange = render;
download.onclick = () => {
  const file = new Blob([JSON.stringify(batch, null, 2)], {type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = batch.batchId + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
start().catch(() => { error.textContent = 'Could not open the pickup list.'; });
