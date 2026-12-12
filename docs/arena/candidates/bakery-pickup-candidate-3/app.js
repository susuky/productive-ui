// Three hand-drawn stock marks for the day's bake.
const marks = {
RYE: `<g transform="rotate(-14 50 39)">
  <path fill="#c5662e" d="M6 44Q3 27 24 17Q46 7 73 17Q94 25 94 44Q91 63 48 64Q9 63 6 44Z"/>
  <path fill="#ed9c47" d="M6 39Q5 23 27 13Q57 3 81 19Q95 29 93 40Q88 55 49 56Q10 56 6 39Z"/>
  <path fill="#ffd785" d="M13 38Q25 13 45 14Q32 20 27 34Q22 42 13 38ZM32 43Q44 14 63 16Q50 23 46 37Q41 46 32 43ZM54 43Q63 19 79 23Q70 27 67 39Q64 46 54 43Z"/>
  <path d="M16 48l1 1m9-4 1 1m23-27 1-1m-1 29 2 1m27-17 1 1m4 4 1 1m-11 3 2-1M26 56l3 4m4-3 2 4m5-3 1 3m27-5 2 3m4-4 2 2"/>
</g>`,
BUN: `<g transform="rotate(-12 50 38)">
  <path fill="#bf5926" d="M14 39Q15 15 51 12Q84 14 85 40Q90 61 58 65Q33 70 17 54Z"/>
  <path fill="#ffbd58" d="M26 57Q4 49 18 27Q31 4 61 12Q83 14 85 35Q89 54 71 56Q58 35 43 34Q27 34 26 57Z"/>
  <path fill="#df762d" d="M32 47C10 16 65 5 77 32Q83 42 71 50Q73 30 51 30Q34 28 32 47Z"/>
  <path fill="#ffbe5b" d="M24 52Q22 17 57 20Q82 24 77 49Q69 64 42 61Q27 60 24 52Z"/>
  <path fill="#cd632a" d="M33 49C20 30 59 16 69 37C75 53 44 62 38 45Q37 34 54 34Q65 39 56 45Q51 49 47 44Q47 40 52 41"/>
  <path d="M15 39q3-10 6-11m9-8 4-3m24-2 5 1m-17 9 4-1m-20 13 3-4m28 23 5-3m-28 9 1 2m-8-4 1 2"/>
  <path stroke="#fff2bd" stroke-width="3.4" d="M35 26l1 1m18-12 1-1m-13 22 1-1m24-4 1 1M29 47l1 1m26 1 1 1"/>
</g>`,
TART: `<path fill="#c36227" d="M8 33L13 48Q13 54 20 54Q22 61 32 60Q36 65 46 63Q53 67 60 62Q68 64 74 58Q81 58 84 51Q90 51 92 33Z"/>
  <path fill="#ffcb68" d="M8 35Q3 28 12 24Q10 17 23 17Q26 10 37 12Q46 6 54 11Q66 7 72 14Q83 13 85 21Q98 23 92 32Q99 40 86 42Q84 51 74 49Q66 56 57 53Q47 58 39 53Q26 55 23 49Q12 49 13 42Q5 42 8 35Z"/>
  <ellipse fill="#ea8530" cx="50" cy="32" rx="33" ry="16"/>
  <path fill="#ffb537" d="M19 31C27 12 54 19 48 30Q33 25 19 31ZM53 19Q80 14 80 33Q70 28 60 32Q53 29 53 19ZM31 39Q43 24 62 36Q65 49 47 47Q31 47 31 39Z"/>
  <path stroke="#fff1ad" stroke-width="3" d="M28 25q4-4 10-3m25-1 6 2M40 38l6-2"/>
  <path d="M22 50l1 5m10-2 1 6m11-3 1 6m13-8-1 7m15-11-2 7m13-11-2 6"/>`
};
function art(sku) {
  return marks[sku] ? `<svg class="bake" viewBox="0 0 100 76" aria-hidden="true" fill="none" stroke="#682815" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${marks[sku]}</svg>` : '';
}

const storageKey = 'crumb_pickup_v1';
const undoKey = 'crumb_pickup_undo_v1';
const byId = id => document.getElementById(id);
const search = byId('query'), filter = byId('filter'), orders = byId('orders');
const detail = byId('detail'), download = byId('download'), undo = byId('undo');
const message = document.querySelector('[role="status"]'), issue = byId('issue');
const editor = document.querySelector('dialog'), ordered = byId('ordered');
const narrow = matchMedia('(max-width: 760px)');
const drafts = new Map();
let batch, last, chosen, editing, listY = 0, hasSaved = false;

const safe = text => String(text).replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
const product = line => batch.products.find(p => p.sku === line.sku).name;
const remaining = line => line.ordered - line.collected;
const left = order => order.lines.reduce((n,line) => n + remaining(line), 0);
const identity = order => [order.id, order.time, order.customer].join(' · ');
const actionIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 16-1 5 5-1 13-13-4-4zM14 6l4 4"/></svg>';
const moreIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>';
const tick = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 13 5 5L20 6"/></svg>';
const integer = value => Number.isSafeInteger(value) && value >= 0;
function quantity(input) {
  const text = input.value.trim();
  return /^\d+$/.test(text) && integer(Number(text)) ? Number(text) : NaN;
}

function validBatch(data) {
  if (!data || typeof data.batchId !== 'string' || typeof data.bakery !== 'string' ||
      typeof data.date !== 'string' || !Number.isFinite(Date.parse(data.date)) ||
      !Array.isArray(data.products) || !Array.isArray(data.orders)) return false;
  const skus = new Set(data.products.map(p => p.sku));
  return data.products.every(p => typeof p.sku === 'string' && typeof p.name === 'string') &&
    skus.size === data.products.length && new Set(data.orders.map(o=>o.id)).size === data.orders.length &&
    data.orders.every(o => [o.id,o.customer,o.time,o.note].every(v => typeof v === 'string') &&
      Array.isArray(o.lines) && o.lines.every(l => skus.has(l.sku) &&
      integer(l.ordered) && integer(l.collected) && l.ordered >= l.collected));
}

// Keep the original batch shape. Stage the undo record first and restore it if saving fails.
function save(next, history, target) {
  const replaceHistory = history !== last;
  let previous;
  try {
    if (replaceHistory) {
      previous = localStorage.getItem(undoKey);
      if (history) localStorage.setItem(undoKey, JSON.stringify(history));
      else localStorage.removeItem(undoKey);
    }
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    if (replaceHistory && previous !== undefined) {
      try {
        if (previous === null) localStorage.removeItem(undoKey);
        else localStorage.setItem(undoKey, previous);
      } catch {}
    }
    target.textContent = 'Could not save in this browser. Records unchanged. Check storage and try again.';
    target.scrollIntoView({block:'nearest'});
    return false;
  }
  hasSaved = true;
  batch = next;
  last = history;
  return true;
}

function day() {
  const date = new Date(batch.date);
  byId('date').textContent = date.toLocaleDateString('en-GB',
    {weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}) + (batch.sample ? ' · Sample' : '');
  const counts = new Map(batch.products.map(p => [p.sku,0]));
  for (const order of batch.orders) for (const line of order.lines)
    counts.set(line.sku, counts.get(line.sku) + remaining(line));
  byId('totals').innerHTML = batch.products.map(p => `
    <li>${art(p.sku)}<div><strong>${counts.get(p.sku)}</strong> <span>${safe(p.name)}</span></div></li>`).join('');
}

function labelForUndo() {
  if (!last) return 'Undo pickup';
  const order = batch.orders.find(order => order.id === last.id);
  return 'Undo pickup ' + identity(order) + ' · ' +
    last.changed.map(({i,amount}) => amount + ' × ' + product(order.lines[i])).join(', ');
}

function showList() {
  document.body.classList.remove('showOrder');
  const button = orders.querySelector('[aria-current="true"]') || search;
  window.scrollTo(0,listY);
  button.focus({preventScroll:true});
  button.scrollIntoView({block:'nearest'});
}

function choose(order) {
  if (narrow.matches) {
    listY = window.scrollY;
    document.body.classList.add('showOrder');
    window.scrollTo(0,0);
  }
  chosen = order;
  render();
  byId('slipName').focus({preventScroll:narrow.matches});
}

function render(note = '') {
  if (!batch) return;
  message.textContent = issue.textContent = '';
  download.disabled = false;
  undo.disabled = !last;
  byId('undoId').textContent = last?.id ?? '';
  undo.title = labelForUndo();
  undo.setAttribute('aria-label',undo.title);
  day();
  const q = search.value.trim().toLowerCase();
  const visible = batch.orders.filter(order =>
    [order.customer,order.id].some(s => s.toLowerCase().includes(q)) &&
    (filter.value === 'all' || filter.value === (left(order) ? 'outstanding' : 'collected')));
  if (!visible.includes(chosen)) {
    chosen = visible.find(left) || visible[0];
    document.body.classList.remove('showOrder');
  }
  byId('count').textContent = visible.length + ' / ' + batch.orders.length;
  orders.replaceChildren();
  visible.forEach(order => {
    const row = document.createElement('button');
    row.className = 'row';
    if (order === chosen) row.setAttribute('aria-current','true');
    const n = left(order);
    row.innerHTML = `<time>${safe(order.time)}</time>
      <span class="person"><b>${safe(order.customer)}</b><span>${safe(order.id)}</span></span>
      <span class="amount ${n ? '' : 'done'}">${n ? n+' left' : tick+'Collected'}</span>${moreIcon}`;
    row.onclick = () => choose(order);
    orders.append(row);
  });
  if (!visible.length) {
    orders.innerHTML = '<p class="empty">No matching orders.</p><button class="reset">Clear search &amp; filters</button>';
    orders.querySelector('button').onclick = () => {
      filter.value='all'; search.value=''; render(); search.focus();
    };
  }
  detail.hidden = !chosen;
  detail.innerHTML = chosen ? orderView(chosen) : '';
  if (chosen) bindOrder(chosen);
  if (chosen && note.startsWith(chosen.id+' · ') && (!narrow.matches || document.body.classList.contains('showOrder'))) {
    byId('receiptStatus').textContent = note;
  } else message.textContent = note;
}

function orderView(order) {
  const n = left(order);
  const id = safe(order.id);
  return `<button id="back">${moreIcon}Orders</button>
    <article aria-labelledby="slipName">
      <div class="slipHead">
        <div class="who">
          <h2 tabindex="-1" id="slipName">${safe(order.customer)}</h2>
          <div class="stamp"><b>${id}</b><time>${safe(order.time)}</time></div>
        </div>
        ${order.note ? `<p class="note"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8m-8 4h4"/></svg><span>${safe(order.note)}</span></p>` : ''}
      </div>
      <ul class="lines">${order.lines.map((line,i) => lineView(order,line,i)).join('')}</ul>
      <div class="finish">
        ${n ? `<button class="primary" id="all" aria-label="Collect all remaining for ${id}, ${n} items">${tick}Collect all remaining (${n})</button>` :
        `<strong class="done">${tick}Order collected</strong>`}
        <p id="allError" role="alert"></p><p id="receiptStatus" aria-live="polite"></p>
      </div>
    </article>`;
}

function lineView(order,line,i) {
  const title = safe(product(line)), target = title+' on '+safe(order.id);
  const n = remaining(line);
  const draft = drafts.get(order.id)?.[i] ?? '1';
  return `<li>
    <div class="lineInfo">
      <div><h3>${title}</h3>
      <p>${line.collected} of ${line.ordered} collected</p></div>
      <button class="edit" aria-label="Edit ordered quantity for ${target}" title="Edit ordered quantity">${actionIcon}<span>Edit</span></button>
    </div>
    ${n ? `<form class="pickup" novalidate>
      <span class="balance">${n} left</span>
      <input type="text" inputmode="numeric" autocomplete="off" required value="${safe(draft)}" aria-label="Quantity to pick up now for ${target}" aria-describedby="error-${i}">
      <button aria-label="Pick up ${target}" type="submit">Pick up</button>
    </form>` : `<strong class="done">${tick}Collected</strong>`}
    <p role="alert" id="error-${i}"></p>
  </li>`;
}

function refuse(input, alert, text) {
  alert.textContent = text;
  input.setAttribute('aria-invalid','true');
  input.focus();
  input.select();
  alert.scrollIntoView({block:'nearest'});
}

function bindOrder(order) {
  byId('back').onclick = showList;
  byId('all')?.addEventListener('click', () => collect(order, null));
  detail.querySelectorAll('li').forEach((li,i) => {
    const line = order.lines[i];
    li.querySelector('.edit').onclick = () => {
      editing = i;
      byId('editOrder').textContent = identity(order);
      byId('editProduct').textContent = product(line);
      byId('minimum').textContent = line.collected + ' already collected. Minimum ' + line.collected + '.';
      ordered.value = line.ordered;
      ordered.removeAttribute('aria-invalid');
      byId('editError').textContent = '';
      editor.showModal();
      ordered.select();
    };
    const form = li.querySelector('form');
    if (!form) return;
    const input = form.querySelector('input');
    const error = byId('error-'+i);
    input.onfocus = () => input.select();
    input.oninput = () => {
      if (!drafts.has(order.id)) drafts.set(order.id, {});
      drafts.get(order.id)[i] = input.value;
      input.removeAttribute('aria-invalid');
      error.textContent = '';
    };
    form.onsubmit = e => {
      e.preventDefault();
      const amount = quantity(input);
      if (!(amount > 0 && amount <= remaining(line))) {
        refuse(input,error,'Enter a whole number from 1 to '+remaining(line)+'. Only '+remaining(line)+' left.');
        return;
      }
      collect(order, i, amount);
    };
  });
}

function commit(order, lines, history, alert, note, index) {
  const updated = {...order,lines};
  const next = {...batch,orders:batch.orders.map(o => o === order ? updated : o)};
  if (!save(next, history, alert)) return;
  if (editor.open) editor.close();
  const focused = order === chosen;
  if (focused) chosen = updated;
  if (index === null) drafts.delete(order.id);
  else if (drafts.has(order.id)) delete drafts.get(order.id)[index];
  render(order.id+' · '+note);
  const line = detail.querySelectorAll('li')[index];
  const dest = (focused && chosen === updated) ?
    (line?.querySelector('input') || line?.querySelector('.edit') || byId('slipName')) : search;
  dest.focus({preventScroll:true});
  dest.scrollIntoView({block:'nearest'});
}

function collect(order, index, amount) {
  const changed = [];
  const lines = order.lines.map((line,i) => {
    if (!remaining(line) || (index !== null && i !== index)) return line;
    const count = amount ?? remaining(line);
    changed.push({i,before:line.collected,amount:count});
    return {...line,collected:line.collected+count};
  });
  const alert = index === null ? byId('allError') : byId('error-'+index);
  const note = index === null ? 'Order collected.' : 'Picked up '+amount+' × '+product(lines[index])+'.';
  commit(order,lines,{batchId:batch.batchId,id:order.id,changed},alert,note,index);
}

ordered.oninput = () => {
  ordered.removeAttribute('aria-invalid');
  byId('editError').textContent = '';
};
byId('cancel').onclick = () => editor.close();
byId('editForm').onsubmit = e => {
  e.preventDefault();
  const line = chosen.lines[editing];
  const value = quantity(ordered);
  const error = byId('editError');
  if (!(value >= line.collected)) {
    refuse(ordered,error,'Enter a whole number of at least '+line.collected+'.');
    return;
  }
  if (value === line.ordered) return editor.close();
  const lines = [...chosen.lines];
  lines[editing] = {...line,ordered:value};
  commit(chosen,lines,last,error,product(line)+' · '+value+' ordered.',editing);
};

undo.onclick = () => {
  if (!last) return;
  const order = batch.orders.find(o=>o.id === last.id);
  const lines = [...order.lines];
  for (const {i,before} of last.changed) lines[i] = {...lines[i],collected:before};
  commit(order, lines, null, issue, 'Pickup undone.', null);
};
search.oninput = filter.onchange = () => render();
byId('lookup').onsubmit = e => {
  e.preventDefault();
  if (chosen) choose(chosen);
};
narrow.onchange = () => {
  if (!narrow.matches) document.body.classList.remove('showOrder');
  else if (detail.contains(document.activeElement) || editor.open) document.body.classList.add('showOrder');
};
download.onclick = () => {
  const file = new Blob([JSON.stringify(batch,null,2)], {type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = batch.batchId+'.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
};

byId('open').onclick = () => byId('file').click();
byId('file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  let data;
  try {
    data = JSON.parse(await file.text());
    if (!validBatch(data)) throw Error();
  } catch {
    issue.textContent = 'Open a valid Crumb orders JSON file. Existing orders are unchanged.';
    return;
  }
  if (batch && JSON.stringify(data) === JSON.stringify(batch)) {
    issue.textContent = '';
    message.textContent = 'These orders are already open.';
    return;
  }
  if (hasSaved && !confirm('Open '+data.orders.length+' orders from '+file.name+'? This replaces the current list and clears pickup undo.')) return;
  if (!save(data,null,issue)) return;
  drafts.clear();
  filter.value = 'all'; search.value = '';
  render('Opened '+data.orders.length+' orders.');
  search.focus();
};

async function start() {
  const saved = localStorage.getItem(storageKey);
  hasSaved = Boolean(saved);
  batch = saved ? JSON.parse(saved) : await fetch('orders.json').then(r => r.json());
  last = saved ? JSON.parse(localStorage.getItem(undoKey)) : null;
  if (last && !(last.batchId === batch.batchId && batch.orders.some(o =>
    o.id === last.id && last.changed.every(c => o.lines[c.i]?.collected === c.before+c.amount)))) last = null;
  render();
}
start().catch(() => {
  issue.textContent = 'Could not load orders. Use Open JSON to choose your orders file.';
});
