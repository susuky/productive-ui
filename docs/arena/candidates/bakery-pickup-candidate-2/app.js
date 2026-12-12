const storageKey = 'crumb_pickup_v1';
const historyKey = storageKey + '_last_pickup';
const $ = id => document.getElementById(id);
const search = $('query'), filter = $('filter'), orders = $('orders');
const ticket = $('ticket'), dialog = $('quantity'), amount = $('amount');
const phone = matchMedia('(max-width: 760px)');
let batch, last, selected, editing, incoming;
let listScroll = 0;

function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
function button(parent, text, cls, handler, name, glyph) {
  const b = add(parent, 'button', undefined, cls);
  if (glyph) b.innerHTML = icon(glyph);
  if (text) b.append(text);
  if (name) b.setAttribute('aria-label', name);
  b.onclick = handler;
  return b;
}
const left = line => line.ordered - line.collected;
const remaining = order => order.lines.reduce((sum,line) => sum + left(line), 0);
const product = line => batch.products.find(p => p.sku === line.sku).name;
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
function dateOf(data) {
  return new Date(data.date + 'T12:00:00').toLocaleDateString('en-GB', {
    weekday:'short',day:'numeric',month:'short',year:'numeric'
  });
}
function summary() {
  const time = document.querySelector('time');
  time.dateTime = batch.date;
  time.textContent = dateOf(batch);
  const counts = $('counts');
  counts.replaceChildren();
  for (const item of batch.products) {
    const total = batch.orders.reduce((sum, order) =>
      sum + order.lines.reduce((s, line) => line.sku === item.sku ? s + left(line) : s, 0), 0);
    const li = add(counts, 'li');
    li.innerHTML = pastry(item.sku);
    add(li, 'strong', total);
    add(li, 'span', item.name);
  }
  $('download').disabled = false;
  $('undo').disabled = !last;
  const action = last ? 'Undo pickup · ' + last.description : 'Undo pickup';
  $('undo').setAttribute('aria-label', action);
  $('undo').title = action;
  $('undo').querySelector('span').textContent=last?'Undo pickup · '+last.id:'Undo pickup';
  $('undo').querySelector('small').textContent=last?'Undo pickup':'Undo';
}
function matching() {
  const query = normalize(search.value.trim().replace(/^#/,''));
  return batch.orders.filter(o => {
    const status = remaining(o) ? 'outstanding' : 'collected';
    return (filter.value === 'all' || filter.value === status) &&
      normalize(o.customer + ' ' + o.id).includes(query);
  });
}
function focus(el) {
  if (!el) return;
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'nearest'});
}
function showList() {
  document.body.classList.remove('detail');
  window.scrollTo(0, listScroll);
  focus(orders.querySelector('[aria-current]') || search);
}
$('back').onclick=showList;
function clearMessages() {
  $('message').textContent='';
  $('receiptMessage').textContent='';
}
function select(order) {
  selected = order.id;
  if (phone.matches) {
    listScroll = window.scrollY;
    document.body.classList.add('detail');
    window.scrollTo(0,0);
  }
  clearMessages();
  render();
  focus($('customer'));
}
function render() {
  if (!batch) return;
  const visible = matching();
  const chosen = visible.find(o => o.id === selected) ||
    visible.find(o => remaining(o)) || visible[0];
  selected = chosen?.id;
  orders.replaceChildren();
  ticket.replaceChildren();
  for (const order of visible) {
    const n = remaining(order);
    const row = button(orders, '', 'row', () => select(order));
    if (order === chosen) row.setAttribute('aria-current','true');
    add(row, 'time', order.time);
    const person = add(row, 'span', undefined, 'person');
    add(person, 'b', order.customer);
    add(person, 'span', order.id, 'orderId');
    const status = add(row, 'span', undefined, 'status' + (n ? '' : ' done'));
    if (!n) status.innerHTML = icon('check');
    status.append(n ? n + ' left' : 'Collected');
    add(row,'i').innerHTML=icon('right');
  }
  if (!chosen) {
    document.body.classList.remove('detail');
    add(orders, 'p', 'No matching orders.', 'empty');
    if (search.value || filter.value !== 'all') button(orders, 'Show all orders', 'reset', () => {
      search.value=''; filter.value='all'; render(); search.focus();
    });
    return;
  }

  const paper = add(ticket,'article');
  const info = add(paper, 'div', undefined, 'info');
  const top = add(info, 'div', undefined, 'top');
  add(top,'span', chosen.id, 'code');
  add(top,'time', chosen.time);
  const name = add(info,'h2',chosen.customer);
  name.id = 'customer';
  name.tabIndex=-1;
  if (chosen.note) {
    const note=add(info,'div',undefined,'note');
    note.innerHTML=icon('note');
    add(note,'p',chosen.note);
  }
  const lines = add(paper,'ul',undefined,'lines');
  chosen.lines.forEach((line,index) => {
    const p = product(line), n = left(line);
    const li = add(lines,'li');
    const desc = add(li,'div',undefined,'item');
    add(desc,'h3',p);
    const target = p + ' · ' + chosen.id + ' · ' + chosen.customer + ' ' + chosen.time;
    const edit = button(desc, line.ordered + ' ordered', 'change', () => change(chosen,index,'edit'), 'Edit ' + line.ordered + ' ordered · ' + target, 'edit');
    edit.id = 'edit-' + index;
    edit.title = 'Edit ordered quantity';
    const progress = add(li,'div',undefined,'progress');
    if (line.ordered > 0 && line.ordered <= 10) {
      const dots=add(progress,'span',undefined,'dots');
      dots.setAttribute('aria-hidden','true');
      for (let i=0;i<line.ordered;i++) add(dots,'i',undefined,i<line.collected?'filled':'');
    }
    add(progress,'span',line.collected + ' picked up');
    add(progress,'strong',n + ' left');
    if (n) {
      const pickup = button(li,'Pick up','pick', () => change(chosen,index,'pick'), 'Pick up ' + target);
      pickup.id='pick-' + index;
    } else {
      const done = add(li,'span',undefined,'done');
      done.innerHTML=icon('check');
      done.append('Collected');
    }
  });
  const count = remaining(chosen);
  if (count) {
    const label = 'Collect all ' + count + ' remaining';
    const all = button(paper,label,'primary collect',()=>pickup(chosen),label + ' · ' + chosen.id + ' · ' + chosen.customer + ' ' + chosen.time,'bag');
    all.id='collect';
  } else {
    const done = add(paper,'p',undefined,'complete');
    done.innerHTML=icon('check');
    done.append('Order collected');
  }
}
function change(order, index, mode) {
  const line=order.lines[index], pick=mode==='pick';
  const min=pick?1:line.collected;
  const max=pick?left(line):Number.MAX_SAFE_INTEGER;
  editing={order,index,mode,min,max};
  $('context').textContent=order.id + ' · ' + order.time + ' · ' + order.customer;
  $('action').textContent=product(line);
  $('current').textContent=line.ordered+' ordered · '+line.collected+' picked up · '+left(line)+' left';
  $('label').textContent=pick?'Quantity to pick up':'Quantity ordered';
  $('limit').textContent=pick?'Enter a whole number from 1 to '+max+'.':'Minimum '+min+' · already picked up';
  $('commit').textContent=pick?'Record pickup':'Save quantity';
  $('failure').textContent='';
  amount.removeAttribute('aria-invalid');
  amount.value=pick?'1':line.ordered;
  updateSteps();
  dialog.showModal();
  amount.select();
}
function updateSteps() {
  const value=Number(amount.value);
  $('less').disabled=value<=editing.min;
  $('more').disabled=value>=editing.max;
}
function step(by) {
  const n=Number(amount.value);
  amount.value=Number.isSafeInteger(n)?Math.max(editing.min,Math.min(editing.max,n+by)):editing.min;
  amount.dispatchEvent(new Event('input'));
}
$('less').onclick=()=>step(-1);
$('more').onclick=()=>step(1);
amount.oninput=()=>{
  $('failure').textContent='';
  amount.removeAttribute('aria-invalid');
  updateSteps();
};
$('cancel').onclick=()=>dialog.close();
$('edit').onsubmit=e=>{
  e.preventDefault();
  const {order,index,min,max,mode}=editing;
  const raw=amount.value.trim(), value=Number(raw);
  let error;
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(value)) error=mode==='pick'?'Enter a positive whole number.':'Enter a whole number of '+min+' or more.';
  else if (value<min) error=mode==='pick'?'Pick up at least 1.':min+' already picked up. Order at least '+min+'.';
  else if (value>max) error='Only '+max+' left. Pick up '+max+' or fewer.';
  if (error) {
    $('failure').textContent=error;
    amount.setAttribute('aria-invalid','true');
    amount.focus();amount.select();
    return;
  }
  if (mode==='pick') return pickup(order,index,value);
  const next=structuredClone(batch);
  next.orders.find(o=>o.id===order.id).lines[index].ordered=value;
  if (order.lines[index].ordered!==value && !save(next,last,$('failure'))) return;
  finish(order.id, order.id+' · '+product(order.lines[index])+': '+value+' ordered.', 'edit-'+index);
};
function pickup(order,index,value) {
  const next=structuredClone(batch);
  const updated=next.orders.find(o=>o.id===order.id);
  const previous=[];
  updated.lines.forEach((line,i)=>{
    if ((index===undefined || i===index) && left(line)>0) {
      previous.push({index:i,collected:line.collected});
      line.collected+=index===undefined ? left(line) : value;
    }
  });
  const details = index===undefined?remaining(order)+(remaining(order)===1?' item':' items'):value+' × '+product(order.lines[index]);
  const description=order.id+' · '+details;
  const undo={batchId:batch.batchId,id:order.id,previous,description};
  if (!save(next,undo,dialog.open?$('failure'):$('error'))) return;
  finish(order.id,description+' picked up.', 'pick-'+index);
}
function putLast(value) {
  if (value) localStorage.setItem(historyKey,JSON.stringify(value));
  else localStorage.removeItem(historyKey);
}
function save(next,history,error) {
  // Publish quantities only after the corresponding undo is stored.
  let historyChanged=false;
  try {
    if (history!==last) {
      putLast(history);
      historyChanged=true;
    }
    localStorage.setItem(storageKey,JSON.stringify(next));
  } catch {
    if (historyChanged) {
      try { putLast(last); } catch { /* Browser storage unavailable. */ }
    }
    error.textContent='Could not save in this browser. Orders unchanged. Check storage and try again.';
    error.scrollIntoView({block:'nearest'});
    return false;
  }
  batch=next;
  last=history;
  $('error').textContent='';
  return true;
}
function finish(id,message,control) {
  if (dialog.open) dialog.close();
  selected=id;
  summary(); render();
  clearMessages();
  const filteredOut = selected!==id;
  if (filteredOut) document.body.classList.remove('detail');
  const inList=phone.matches && !document.body.classList.contains('detail');
  $(filteredOut || inList ? 'message':'receiptMessage').textContent=message;
  if (filteredOut) {
    focus(filter);
  } else if (inList) {
    focus(orders.querySelector('[aria-current]') || search);
  } else {
    focus($(control) || $('customer') || search);
  }
}
$('undo').onclick=()=>{
  if (!last) return;
  const next=structuredClone(batch);
  const order=next.orders.find(o=>o.id===last.id);
  const details=last.description;
  for (const old of last.previous) order.lines[old.index].collected=old.collected;
  if (save(next,null,$('error'))) finish(order.id,'Undone · '+details);
};
$('search').onsubmit=e=>e.preventDefault();
search.oninput=filter.onchange=()=>{
  clearMessages();
  render();
};
$('download').onclick=()=>{
  const file=new Blob([JSON.stringify(batch,null,2)], {type:'application/json'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download=batch.batchId + '.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
function isBatch(b) {
  const text=s=>typeof s==='string' && !!s.trim();
  const number=n=>Number.isSafeInteger(n) && n>=0;
  if (!text(b?.batchId) || !text(b.bakery) || !text(b.date) || isNaN(Date.parse(b.date+'T12:00:00')) ||
      !Array.isArray(b.products) || !Array.isArray(b.orders)) return false;
  const skus=new Set(b.products.map(p=>p.sku)), ids=new Set(b.orders.map(o=>o.id));
  return skus.size===b.products.length && ids.size===b.orders.length &&
    b.products.every(p=>text(p.sku)&&text(p.name)) &&
    b.orders.every(o=>text(o.id)&&text(o.customer)&&text(o.time)&&typeof o.note==='string'&&
      Array.isArray(o.lines)&&o.lines.every(l=>skus.has(l.sku)&&number(l.ordered)&&number(l.collected)&&l.collected<=l.ordered));
}
$('openFile').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];
  if (!file) return;
  e.target.value='';
  try {
    const data=JSON.parse(await file.text());
    if (!isBatch(data)) throw Error();
    incoming=data;
    $('preview').textContent=data.batchId+' · '+dateOf(data)+' · '+data.orders.length+' orders';
    $('fileFailure').textContent='';
    $('replace').showModal();
  } catch {
    $('error').textContent='Could not open that file. Choose a valid orders JSON with whole quantities and no excess pickups. Orders unchanged.';
  }
};
$('keep').onclick=()=>$('replace').close();
$('load').onclick=()=>{
  if (!save(incoming,null,$('fileFailure'))) return;
  $('replace').close();
  selected=undefined;
  search.value=''; filter.value='all';
  document.body.classList.remove('detail');
  summary(); render();
  clearMessages();
  $('message').textContent='Opened '+batch.batchId+' · '+batch.orders.length+' orders.';
  search.focus();
};
async function start() {
  const saved=localStorage.getItem(storageKey);
  batch=saved?JSON.parse(saved):location.protocol==='file:'?
    JSON.parse($('local-orders').textContent):await fetch('orders.json').then(r=>r.json());
  if (!isBatch(batch)) throw Error();
  const undo=JSON.parse(localStorage.getItem(historyKey));
  if (undo && undo.batchId===batch.batchId) last=undo;
  summary();
  render();
}
start().catch(()=>{ $('error').textContent='Could not open pickup records. Check browser storage or open an orders JSON file.'; });
