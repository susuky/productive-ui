'use strict';

const $ = id => document.getElementById(id);
const copy = value => structuredClone(value);
const numberFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false
});
const fmt = n => numberFormat.format(n || 0);
const storageKey = 'dilution-desk.v1:' + location.pathname;
const starter = JSON.parse($('starter').textContent);

// Use a common decimal scale for all inputs and round only at the point of display.
function measure(plan) {
  const {stock, mixtures} = plan;
  const parts = n => {
    const [s,e = '0'] = String(n).split('e');
    return [BigInt(s.replace('.', '')), (s.split('.')[1] || '').length - Number(e)];
  };
  const values = [stock.concentration, stock.available];
  for (const m of mixtures) values.push(m.volume, m.concentration);
  const digits = values.reduce((d,n) => Math.max(d, parts(n)[1]), 0);
  const scaled = n => {
    const [mantissa, places] = parts(n);
    return mantissa * 10n ** BigInt(digits - places);
  };
  const strength = scaled(stock.concentration);
  const denominator = 10n ** BigInt(digits) * strength;
  const show = n => {
    const negative = n < 0n;
    const rounded = ((negative ? -n : n) * 100n + denominator / 2n) / denominator;
    const s = rounded.toString().padStart(3,'0');
    return (negative ? '-' : '') + s.slice(0,-2) + '.' + s.slice(-2);
  };
  let total = 0n, used = 0n;
  const items = mixtures.map(m => {
    const volume = scaled(m.volume);
    const dye = volume * scaled(m.concentration);
    total += volume * strength;
    used += dye;
    return {stock: show(dye), water: show(volume * strength - dye)};
  });
  const available = scaled(stock.available) * strength;
  const remaining = available - used;
  const short = remaining < 0n;
  const amount = short ? show(-remaining) : show(remaining);
  const left = short && amount === '0.00' ? '<0.01' : amount;
  const percent = available > 0n ? Number(used * 10000n / available) / 100 : used > 0n ? 100 : 0;
  return {items, short, left, percent, remaining: show(remaining), stock: show(used), water: show(total - used), volume: show(total)};
}

function invalidNumber(name, value, max) {
  if (!Number.isFinite(value)) return 'Enter a number.';
  if (name === 'strength' || name === 'volume') return value > 0 ? '' : 'Must be above zero.';
  if (value < 0) return 'Use zero or more.';
  if (name === 'concentration' && value > max) return 'Must be at most ' + max + '%.';
  return '';
}

function validatePlan(p) {
  const string = x => typeof x === 'string';
  const label = x => string(x) && x.trim() !== '';
  if (p?.schemaVersion !== 1 || !label(p.id) || !label(p.title) || !label(p.stock?.name) ||
      !Array.isArray(p.mixtures) || (p.notes !== undefined && !string(p.notes))) {
    throw Error('Choose a version 1 plan with a title, ID, stock and mixtures.');
  }
  const strength = p.stock.concentration;
  if (invalidNumber('strength', strength)) throw Error('Stock concentration must be a positive number.');
  if (invalidNumber('available', p.stock.available)) throw Error('Available stock must be zero or more.');
  const ids = new Set();
  for (const [i,m] of p.mixtures.entries()) {
    const prefix = 'Mixture ' + (i+1) + ' · ';
    if (!label(m?.id) || !label(m.name) || (m.note !== undefined && !string(m.note))) {
      throw Error(prefix + 'Check its ID, name and note.');
    }
    if (ids.has(m.id)) throw Error(prefix + 'The ID is already in use.');
    ids.add(m.id);
    if (invalidNumber('concentration',m.concentration,strength)) throw Error(prefix + 'Concentration must be between 0 and ' + strength + '%.');
    if (invalidNumber('volume',m.volume)) throw Error(prefix + 'Final volume must be a positive number.');
  }
  return p;
}

let state = {plan: starter, past: [], future: []};
let saved = true;
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (stored) {
    validatePlan(stored.plan);
    state = stored;
  }
} catch { saved = false; }

let dirty = false;
let bindings = [];
let rows = [];
function controls() {
  $('undo').disabled = !dirty && !state.past.length;
  $('redo').disabled = dirty || !state.future.length;
  $('save').textContent = dirty ? 'Unsaved changes' : saved ? 'Saved locally' : 'Local save unavailable';
  $('save').classList.toggle('bad',dirty || !saved);
  $('save').title = $('save').textContent;
  for (const id of ['add','export','details']) $(id).disabled = dirty;
  for (const row of rows) for (const b of row.querySelectorAll('button')) b.disabled = dirty;
}
function save() {
  try {
    localStorage.setItem(storageKey,JSON.stringify(state));
    saved = true;
  } catch { saved = false; }
  controls();
}
function commit(next, merge = false, redraw = true) {
  if (!merge) {
    state.past.push(state.plan);
    if (state.past.length > 100) state.past.shift();
  }
  state.future = [];
  state.plan = next;
  dirty = false;
  if (redraw) render();
  save();
}
function travel(from,to) {
  if (dirty) {
    render();
    return;
  }
  if (!from.length) return;
  to.push(state.plan);
  state.plan = from.pop();
  render();
  save();
}
$('undo').onclick = () => travel(state.past,state.future);
$('redo').onclick = () => travel(state.future,state.past);
function notice(message) {
  $('notice').firstElementChild.textContent = message;
  $('notice').hidden = !message;
}
$('notice').querySelector('button').onclick = () => notice('');

function el(tag,cls,content) {
  const node = document.createElement(tag);
  node.className = cls;
  if (content !== undefined) node.textContent = content;
  return node;
}
function parseNumber(raw) {
  const s = raw.trim();
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s) ? Number(s) : NaN;
}

function field(key, title, unit, value, context, id) {
  const label = el('label','numeric');
  const control = el('span','control');
  const input = el('input','');
  input.type = 'text';
  input.inputMode = 'decimal';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('aria-label', title + (context ? ' · ' + context : ''));
  input.id = id;
  input.value = value === '' ? '' : fmt(value);
  input.dataset.raw = String(value);
  const error = el('span','error');
  error.id = id + '-error';
  input.setAttribute('aria-describedby',error.id);
  control.append(input,el('span','unit',unit));
  label.append(el('span','fieldTitle',title),control,error);
  input.addEventListener('focus', () => {
    input.value = input.dataset.raw;
    input.select();
  });
  input.addEventListener('input', () => { input.dataset.raw = input.value; });
  input.addEventListener('blur', () => {
    const n = parseNumber(input.dataset.raw);
    if (Number.isFinite(n) && input.getAttribute('aria-invalid') !== 'true') input.value = fmt(n);
  });
  return {key,label,input,error};
}
function mark(binding,message) {
  binding.error.textContent = message;
  binding.input.setAttribute('aria-invalid',String(Boolean(message)));
}
function bind(parent,key,title,unit,index) {
  const stock = index === undefined;
  const target = stock ? state.plan.stock : state.plan.mixtures[index];
  const prop = key === 'strength' ? 'concentration' : key;
  const b = field(key,title,unit,target[prop],stock ? 'Stock' : target.name + ' · ' + target.id,key + (stock ? '-stock' : '-' + index));
  b.index = index;
  b.prop = prop;
  let merge = false;
  b.input.addEventListener('input', () => {
    const valid = recalculate(merge);
    if (valid) merge = true;
  });
  b.input.addEventListener('blur', () => { merge = false; });
  b.input.addEventListener('keydown', e => {
    if (e.key === 'Enter') b.input.blur();
    if (e.key === 'Escape') {
      if (dirty) render();
      else if (merge) $('undo').click();
      else b.input.blur();
    }
  });
  bindings.push(b);
  parent.append(b.label);
}

function recalculate(merge) {
  const p = copy(state.plan);
  for (const b of bindings) {
    const obj = b.index === undefined ? p.stock : p.mixtures[b.index];
    obj[b.prop] = parseNumber(b.input.dataset.raw);
  }
  dirty = false;
  const cap = p.stock.concentration > 0 ? p.stock.concentration : Infinity;
  for (const b of bindings) {
    const obj = b.index === undefined ? p.stock : p.mixtures[b.index];
    const error = invalidNumber(b.key,obj[b.prop],cap);
    mark(b,error);
    if (error) dirty = true;
  }
  if (dirty) {
    controls();
    display(null);
    return false;
  }
  if (JSON.stringify(p) !== JSON.stringify(state.plan)) commit(p,merge,false);
  else controls();
  display(measure(p));
  return true;
}

function dose(parent,title,value) {
  parent.replaceChildren(el('span','mobileLabel',title));
  const amount = el('span','amount',value ?? '—');
  if (value !== undefined) amount.append(el('span','unit',' mL'));
  parent.append(amount);
}
function display(result) {
  const {plan} = state;
  $('balance').classList.toggle('short',!result || result.short);
  $('level').style.width = result ? Math.min(100,result.percent) + '%' : '0%';
  if (!result) {
    $('left').textContent = 'Check highlighted values';
    $('needed').textContent = 'Fix them or undo to restore the last saved plan.';
  } else {
    const amount = el('b','',result.left);
    $('left').replaceChildren(...(result.short ? ['Short by ',amount,' mL'] : [amount,' mL left']));
    $('needed').textContent = result.stock + ' mL stock needed';
  }
  rows.forEach((row,i) => {
    const item = result?.items[i];
    dose(row.querySelector('.stockInk'),'Stock',item?.stock);
    dose(row.querySelector('.water'),'Water',item?.water);
    const strength = plan.mixtures[i].concentration / plan.stock.concentration;
    row.querySelector('.liquid').style.opacity = result ? Math.sqrt(strength) : 0;
  });
  dose($('totalVol'),'Final volume',result?.volume);
  dose($('totalStock'),'Stock',result?.stock);
  dose($('totalWater'),'Water',result?.water);
}

function render() {
  const p = state.plan;
  dirty = false;
  notice('');
  $('title').textContent = p.title;
  document.title = p.title + ' · Dilution desk';
  $('stockName').textContent = p.stock.name;
  $('notes').textContent = p.notes || '';
  $('notes').parentElement.hidden = !p.notes;
  $('count').textContent = p.mixtures.length;
  $('empty').hidden = p.mixtures.length > 0;
  $('rows').replaceChildren();
  $('strength').replaceChildren();
  $('supply').replaceChildren();
  bindings = [];
  bind($('strength'),'strength','Concentration','%');
  bind($('supply'),'available','Available','mL');
  rows = p.mixtures.map((m,i) => {
    const row = el('article','row grid');
    row.setAttribute('aria-label',m.name + ' · ' + m.id);
    row.innerHTML =
      '<div class="identity"><svg class="vial" viewBox="0 0 36 44" aria-hidden="true">' +
      '<path d="M3 5h30M6 5l2 32a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3l2-32" fill="#f8fbff" stroke="#99acd1" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path class="liquid" d="M8.6 17q5-3 10-.5t8.8-.5l-1.3 20q0 2-2 2H12q-2 0-2-2Z" fill="#154bdc"/>' +
      '<path d="M21 11h8m-6 6h5m-8 6h7m-5 6h5" stroke="#8299c6" stroke-width="1.5"/></svg><div class="identityText"></div></div>' +
      '<div class="dose stockInk"></div><div class="dose water"></div>' +
      '<div class="actions"><button class="bare edit"><svg class="i"><use href="#editIcon"/></svg></button>' +
      '<button class="bare remove"><svg class="i"><use href="#trashIcon"/></svg></button></div>';
    const text = row.querySelector('.identityText');
    text.append(el('h3','',m.name));
    if (m.note) text.append(el('p','',m.note));
    text.title = m.id;
    const fields = document.createDocumentFragment();
    bind(fields,'concentration','Final concentration','%',i);
    bind(fields,'volume','Final volume','mL',i);
    row.querySelector('.identity').after(fields);
    const edit = row.querySelector('.edit'), remove = row.querySelector('.remove');
    for (const [button,action] of [[edit,'Edit'],[remove,'Remove']]) {
      button.title = action + ' ' + m.name + ' · ' + m.id;
      button.setAttribute('aria-label',button.title);
    }
    edit.onclick = () => openEditor(i);
    remove.onclick = () => {
      const next = copy(state.plan);
      next.mixtures.splice(i,1);
      commit(next);
      (rows[Math.min(i,rows.length-1)]?.querySelector('.remove') || $('add')).focus({preventScroll:true});
    };
    $('rows').append(row);
    return row;
  });
  display(measure(p));
  controls();
}

const editor = $('editor');
const form = $('editForm');
const fields = $('editFields');
const preview = $('preview');
function textField(label,value,multiline = false) {
  const container = el('label','wide');
  const field = el(multiline ? 'textarea' : 'input','');
  field.value = value ?? '';
  if (multiline) field.rows = 3;
  container.append(el('span','fieldTitle',label),field);
  fields.append(container);
  return field;
}

function nextID(plan) {
  const used = new Set(plan.mixtures.map(m => m.id));
  let n = 1;
  while (used.has('M-' + String(n).padStart(2,'0'))) n++;
  return 'M-' + String(n).padStart(2,'0');
}
function openEditor(index) {
  const workshop = index === 'workshop';
  const add = index === undefined;
  const next = copy(state.plan);
  if (add) {
    index = next.mixtures.length;
    next.mixtures.push({id:nextID(next),name:'',concentration:'',volume:'',note:''});
  }
  const m = next.mixtures[index];
  const heading = workshop ? 'Edit workshop' : add ? 'Add mixture' : 'Edit mixture';
  $('editHeading').textContent = heading;
  $('apply').textContent = add ? heading : 'Save changes';
  fields.replaceChildren();
  $('editError').textContent = '';
  preview.textContent = '';
  preview.classList.remove('short');
  const name = textField(workshop ? 'Workshop title' : 'Mixture name',workshop ? next.title : m.name);
  let stockName, conc, volume;
  if (workshop) stockName = textField('Stock name',next.stock.name);
  else {
    conc = field('concentration','Final concentration','%',m.concentration,'','editConc');
    volume = field('volume','Final volume','mL',m.volume,'','editVol');
    fields.append(conc.label,volume.label);
  }
  const note = textField(workshop ? 'Workshop notes' : 'Note',workshop ? next.notes : m.note,true);
  function readForm(submitting) {
    $('editError').textContent = '';
    let firstError;
    if (submitting && !name.value.trim()) {
      firstError = name;
      $('editError').textContent = workshop ? 'Enter a workshop title.' : 'Enter a mixture name.';
    }
    if (workshop) {
      if (submitting && !firstError && !stockName.value.trim()) {
        firstError = stockName;
        $('editError').textContent = 'Enter a stock name.';
      }
      next.title = name.value;
      next.stock.name = stockName.value;
      next.notes = note.value;
    } else {
      m.name = name.value;
      m.note = note.value;
      let valid = true;
      for (const b of [conc,volume]) {
        const n = parseNumber(b.input.dataset.raw);
        const error = invalidNumber(b.key,n,next.stock.concentration);
        mark(b,submitting || b.input.dataset.raw !== '' ? error : '');
        if (error) {
          valid = false;
          firstError ||= b.input;
        } else m[b.key] = n;
      }
      preview.textContent = '';
      if (valid) {
        const result = measure(next);
        const amounts = result.items[index];
        preview.classList.toggle('short',result.short);
        preview.append('Stock ' + amounts.stock + ' mL · Water ' + amounts.water + ' mL',document.createElement('br'),
          result.short ? 'Short by ' + result.left + ' mL' : result.left + ' mL stock left');
      }
    }
    if (submitting && firstError) firstError.focus();
    return !firstError;
  }
  form.oninput = () => readForm(false);
  form.onsubmit = e => {
    e.preventDefault();
    if (!readForm(true)) return;
    editor.close();
    if (JSON.stringify(next) !== JSON.stringify(state.plan)) commit(next);
    if (!workshop) {
      rows[index].querySelector('.edit').focus({preventScroll:true});
      rows[index].scrollIntoView({block:'nearest'});
    }
  };
  readForm(false);
  editor.showModal();
  name.focus();
  name.select();
}
for (const button of document.querySelectorAll('.cancel')) button.onclick = () => editor.close();
$('add').onclick = () => openEditor();
$('details').onclick = () => openEditor('workshop');

function csv(plan) {
  const result = measure(plan);
  const lines = [['id','name','concentration_percent','volume_ml','stock_ml','water_ml','note',
    'stock_name','stock_concentration_percent','available_ml','remaining_ml','stock_status','plan_id','title','notes']];
  plan.mixtures.forEach((m,i) => {
    const item = result.items[i];
    lines.push([m.id,m.name,fmt(m.concentration),fmt(m.volume),item.stock,item.water,m.note,
      plan.stock.name,fmt(plan.stock.concentration),fmt(plan.stock.available),result.remaining,
      result.short ? 'Short by ' + result.left + ' mL' : 'Enough stock',plan.id,plan.title,plan.notes]);
  });
  const quote = value => '"' + String(value ?? '').replaceAll('"','""') + '"';
  return lines.map(line => line.map(quote).join(',')).join('\r\n') + '\r\n';
}
function download(ext) {
  const json = ext === 'json';
  const blob = new Blob([json ? JSON.stringify(state.plan,null,2) + '\n' : csv(state.plan)], {
    type: json ? 'application/json' : 'text/csv;charset=utf-8'
  });
  const a = el('a','');
  a.href = URL.createObjectURL(blob);
  a.download = state.plan.id + '.' + ext;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href),1000);
  setMenu(false);
  $('export').focus();
}
function setMenu(open) {
  $('menu').hidden = !open;
  $('export').setAttribute('aria-expanded',String(open));
  if (open) $('json').focus();
}
$('export').onclick = () => setMenu($('menu').hidden);
$('json').onclick = () => download('json');
$('csv').onclick = () => download('csv');
document.addEventListener('click', e => { if (!e.target.closest('.exports')) setMenu(false); });
document.addEventListener('focusin', e => { if (!e.target.closest('.exports')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (editor.open) return;
  if (e.key === 'Escape' && !$('menu').hidden) {
    setMenu(false);
    $('export').focus();
  }
  if ((e.ctrlKey || e.metaKey) && ['z','y'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    $(e.shiftKey || e.key.toLowerCase() === 'y' ? 'redo' : 'undo').click();
  }
});
$('import').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  if (!file) return;
  $('file').value = '';
  try {
    const next = validatePlan(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));
    commit(next);
  } catch (error) {
    notice('Import failed. ' + (error instanceof SyntaxError ? 'Choose a valid JSON file.' : error.message));
    $('notice').scrollIntoView({block:'nearest'});
  }
};
render();
if (saved) save();

