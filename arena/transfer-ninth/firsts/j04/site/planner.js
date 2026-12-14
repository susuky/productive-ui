import { $, $$, escape, icon, label, swatch, ledgerRow, metrics, shortage, windingSheet } from './components.js';
import { records, calculate, fields, metres, size, numericError, validate, count } from './warp.js';
import { mark, chooseStripe, draw } from './cloth.js';

const key = 'reed-room/v1:' + new URL('.', location.href).pathname;
const panel = $('#panel');
let yarns, samples, books, current, card, result;
let single = false, page = 'stripes', isSheet = false, returnScroll = 0;
let working, feedbackTimer;
const plan = data => ({data, undo:[], redo:[]});
const params = ['name', ...fields.map(f=>f[0])];

function save() {
  const saved = $('#saved');
  try {
    localStorage.setItem(key, JSON.stringify({books, current}));
    saved.className = '';
    saved.innerHTML = icon('check') + 'Saved on device';
  } catch {
    saved.className = 'danger problem';
    saved.textContent = 'Save failed · Export JSON';
  }
}
function note(message='',field) {
  clearTimeout(feedbackTimer);
  const feedback = $('#feedback');
  if (field) {
    const row=field.closest('.row');
    if (row) row.append(feedback);
    else field.closest('.repeat').after(feedback);
  }
  feedback.textContent = message;
  if (message) feedbackTimer = setTimeout(()=>$('#feedback').textContent='', 5500);
}
function updateLedger(display) {
  const all = [...display.stock];
  if ($('#all').checked) {
    for (const cone of Object.values(yarns)) {
      if (!all.some(s=>s.code===cone.code))
        all.push({...cone, ends:0, need:0, balance:cone.cm});
    }
  }
  $('#ledger').innerHTML = all.map(ledgerRow).join('');
  $('#supply').className = display.short.length ? 'danger' : 'ok';
  $('#supply').innerHTML = display.short.length>2 ? icon('warning')+' '+display.short.length+' yarns short' : shortage(display);
  $('#short').textContent = display.short.length ? display.short.length+' short' : '';
}
function preview(value=card, display=calculate(value,yarns)) {
  $('#metrics').innerHTML = metrics(display,value);
  $('#per').textContent = display.per + ' ends each';
  $('#full').setAttribute('aria-pressed', !single);
  $('#single').setAttribute('aria-pressed', single);
  draw(value, display, yarns, single);
  updateLedger(display);
}
function stepper(id, val, title) {
  return `<div class="stepper" data-stepper="${id}">
    <button aria-label="Decrease ${title}" data-change="-1" ${val===1?'disabled':''}>${icon('minus')}</button>
    <input type="text" inputmode="numeric" autocomplete="off" aria-label="${title}" value="${val}" size="3">
    <button aria-label="Increase ${title}" data-change="1">${icon('plus')}</button>
  </div>`;
}
function renderRows() {
  $('#stripes').append($('#feedback'));
  mark();
  $('#repeat-count').innerHTML = stepper('repeat',card.repeat,'Repeats');
  $('#order').innerHTML = card.stripes.map(({yarn, ends},i)=>{
    const cone = yarns[yarn];
    return `<li class="row" data-row="${i}">
      <span class="index">${i+1}</span>
      <button class="yarn" data-yarn="${i}" aria-label="Edit stripe ${i+1}, ${cone.shade} ${cone.code}">${label(cone)}${icon('down')}</button>
      ${stepper(i,ends,'Stripe '+(i+1)+' ends')}
      <button class="icon more" data-actions="${i}" aria-label="Stripe ${i+1} actions" title="Move, duplicate or delete stripe">${icon('more')}</button>
    </li>`;
  }).join('');
}
function render(rebuild=true) {
  const book = books[current];
  card = book.data;
  result = calculate(card,yarns);
  document.title = card.name+' · Reed Room';
  $('#name span').textContent = card.name;
  $('#name').title = card.name + ' · Edit plan';
  $('#undo').disabled = !book.undo.length;
  $('#redo').disabled = !book.redo.length;
  if (rebuild) renderRows();
  preview(card,result);
  note();
  save();
}
function commit(next,rebuild=true) {
  if (JSON.stringify(card) === JSON.stringify(next)) return;
  const book = books[current];
  book.undo.push(card);
  if (book.undo.length > 100) book.undo.shift();
  book.redo = [];
  book.data = next;
  render(rebuild);
}
function historyStep(from, to) {
  const book = books[current];
  if (!book[from].length) return;
  const focused = document.activeElement.closest('[data-stepper]')?.dataset.stepper;
  book[to].push(card);
  book.data = book[from].pop();
  render();
  if (focused) $(`[data-stepper="${focused}"] input`)?.focus({preventScroll:true});
}
function openPlan(index) {
  current=index;
  single=false;
  render();
  setView('stripes');
  window.scrollTo(0,0);
  panel.close();
  $('#name').focus({preventScroll:true});
}
function addPlan(newCard) {
  books.unshift(plan(newCard));
  openPlan(0);
}
function setView(next) {
  page=next;
  document.body.dataset.view=page;
  $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===page));
}
function modal(title, html, focus) {
  $('#panel-title').textContent=title;
  $('#panel-content').innerHTML=html;
  if (!panel.open) panel.showModal();
  $('#panel-content').scrollTop=0;
  panel.scrollTop=0;
  if (focus) $(focus)?.focus({preventScroll:true});
  else $('#close').focus({preventScroll:true});
}

function library() {
  modal('Plans',`
    <div class="library-actions">
      <button class="rust" id="new-plan">${icon('plus')}New plan</button>
      <button class="outline" id="open-file">${icon('upload')}Import JSON</button>
    </div>
    <div class="saved-label">${$('#saved').textContent}</div>
    <div id="book-list">${books.map(({data},i)=>{
      const r = calculate(data,yarns);
      return `<button data-book="${i}" ${i===current?'aria-current="true"':''}>
        <span class="mini">${data.stripes.map(s=>'<span style="background:'+yarns[s.yarn].hex+';flex:'+s.ends+'"></span>').join('')}</span>
        <span><strong>${escape(data.name)}</strong><small>${r.total} ends · ${size(r.width)} cm</small></span>
        ${i===current?icon('check'):''}
      </button>`;
    }).join('')}</div>
    <button id="duplicate-plan" class="plain">${icon('copy')}Duplicate current plan</button>`);
  $('#new-plan').onclick=()=>settings('new');
  $('#duplicate-plan').onclick=()=>settings('copy');
  $('#open-file').onclick=importPlan;
  $$('[data-book]').forEach(b=>b.onclick=()=>openPlan(Number(b.dataset.book)));
}

function importPlan() {
  modal('Import plan',`
    <p>Open a reed-warp/1 JSON file as a new plan.</p>
    <label class="file" for="file">Choose JSON file</label>
    <input type="file" id="file" accept="application/json,.json">
    <p id="file-error" class="error" role="alert"></p>
    <form id="paste">
      <label for="json">Or paste JSON</label>
      <textarea id="json" placeholder='{"schema": "reed-warp/1", …}' rows="4" spellcheck="false"></textarea>
      <div class="form-actions"><button class="rust" type="submit">Import plan</button></div>
    </form>`);
  const error = $('#file-error');
  function read(text) {
    let next;
    try { next = JSON.parse(text.replace(/^\uFEFF/,'')); }
    catch {error.textContent='Invalid JSON. Check the file or paste a complete plan.';return;}
    error.textContent = validate(next,yarns);
    if (!error.textContent) addPlan(next);
  }
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if (!file) return;
    e.target.value='';
    try {
      const text = await file.text();
      if (panel.open && error.isConnected) read(text);
    } catch {error.textContent='Could not read this file. Choose another JSON file.';}
  };
  $('#paste').onsubmit=e=>{e.preventDefault();read($('#json').value);};
}

function download() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(card,null,2)+'\n'],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=card.name.trim().replace(/[^\p{L}\p{N} _-]/gu,'-')+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}

function settings(mode='edit',focusName=false) {
  const draft = mode==='new'
    ? {...samples[0], name:'', pieces:1, repeat:1, stripes:[{yarn:'C01', ends:8}]}
    : {...card, name:card.name+(mode==='copy'?' copy':'')};
  const title=mode==='new'?'New plan':mode==='copy'?'Duplicate plan':'Warp settings';
  modal(title,`<form id="settings-form" novalidate>
    <label>Plan name<input name="name" type="text" autocomplete="off" value="${escape(draft.name)}" placeholder="Name your warp" required><span class="error"></span></label>
    <div class="fields">${fields.map(([key,label,unit,type])=>
      `<label>${label}<span class="unit"><input name="${key}" type="text" inputmode="${type==='count'?'numeric':'decimal'}" value="${draft[key]}" required><span>${unit}</span></span><span class="error"></span></label>`).join('')}
    </div>
    <div id="estimate" role="status"></div>
    <div class="form-actions"><button class="plain" type="button" id="cancel">Cancel</button>
      <button class="rust" type="submit">${mode==='edit'?'Apply settings':'Create plan'}</button>
    </div>
  </form>`,focusName?'[name="name"]':null);
  if (focusName) $('[name="name"]').select();
  $('#cancel').onclick=()=>panel.close();
  const form=$('#settings-form');
  const estimate=$('#estimate');
  function collect(submit) {
    let invalid;
    const next={...draft};
    for (const key of params) {
      const input=form.elements[key];
      const raw=input.value.trim();
      const num=raw && /^([0-9]+\.?[0-9]*|\.[0-9]+)$/.test(raw) ? Number(raw) : NaN;
      const message=key==='name' ? (raw?'':'Enter a plan name.') :
        numericError(num,fields.find(f=>f[0]===key)[3]);
      if (message) invalid ||= input;
      if (submit || !message) {
        input.setAttribute('aria-invalid',!!message);
        input.closest('label').querySelector('.error').textContent=message;
      }
      next[key]=key==='name'?raw:num;
    }
    if (invalid && submit) {
      invalid.focus();
      estimate.textContent='';
      return;
    }
    const test={...next,name:next.name || 'Untitled'};
    const reason=validate(test,yarns);
    if (reason) {
      estimate.textContent=submit?reason:'';
      return;
    }
    const r=calculate(test,yarns);
    estimate.innerHTML=`<strong>${r.length} cm</strong> per end · ${size(r.width)} cm wide<span class="${r.short.length?'danger':'ok'}">${shortage(r)}</span>`;
    return next;
  }
  form.oninput=()=>collect(false);
  collect(false);
  form.onsubmit=e=>{
    e.preventDefault();
    const next=collect(true);
    if (!next) return;
    if (mode==='edit') {
      panel.close();
      commit(next);
    } else addPlan(next);
  };
}

function focusStripe(i) {
  setView('stripes');
  const row = $(`[data-yarn="${i}"]`);
  row.focus({preventScroll:true});
  row.scrollIntoView({block:'nearest'});
  mark(i);
}
function stripeEdit(i=card.stripes.length, insert=false) {
  const adding=insert || i===card.stripes.length;
  const stripe = adding ? {yarn:card.stripes.at(i-1)?.yarn || 'C01', ends:4} : card.stripes[i];
  mark(adding?-1:i);
  modal(adding?'Add stripe':'Edit stripe '+(i+1),
    `<form id="stripe-form">
      <div class="end-line"><label for="stripe-ends">Ends</label>
        <div class="stepper">
          <button type="button" data-editor="-1" aria-label="Decrease ends">${icon('minus')}</button>
          <input id="stripe-ends" type="text" inputmode="numeric" value="${stripe.ends}" autocomplete="off">
          <button type="button" data-editor="1" aria-label="Increase ends">${icon('plus')}</button>
        </div>
      </div>
      <div id="edit-error" class="error" role="alert"></div>
      <fieldset><legend>Yarn</legend>
        <div class="cones">${Object.values(yarns).map(y=>
          `<label>${swatch(y)}<span>${y.shade}<small>${y.code} · ${metres(y.cm)} m</small></span>
            <input type="radio" name="yarn" value="${y.code}" ${y.code===stripe.yarn?'checked':''}></label>`
        ).join('')}</div>
      </fieldset>
      <div class="form-actions">
        ${adding?'<button id="cancel" type="button" class="plain">Cancel</button>':'<button id="options" type="button" class="plain">'+icon('more')+'Actions</button>'}
        <button class="rust" type="submit">${adding?'Add stripe':'Apply stripe'}</button>
      </div>
    </form>`);
  if (adding) $('#cancel').onclick=()=>panel.close();
  else $('#options').onclick=()=>stripeActions(i);
  const input=$('#stripe-ends');
  const reason=$('#edit-error');
  function update() {
    const ends=readCount(input);
    $('[data-editor="-1"]').disabled=ends<=1;
    input.setAttribute('aria-invalid',!ends);
    reason.textContent=ends?'':'Enter a whole number of ends, at least 1.';
  }
  input.oninput=update;
  input.onfocus=()=>input.select();
  $$('[data-editor]').forEach(b=>b.onclick=()=>{
    input.value=Math.max(1,(readCount(input)||0)+Number(b.dataset.editor));
    update();
  });
  update();
  $('#stripe-form').onsubmit=e=>{
    e.preventDefault();
    const ends=readCount(input);
    if (!ends) {input.focus();return;}
    const yarn=e.target.elements.yarn.value;
    const next={...card,stripes:[...card.stripes]};
    next.stripes.splice(i,adding?0:1,{...stripe,yarn,ends});
    const error=validate(next,yarns);
    if (error) {reason.textContent=error;return;}
    panel.close();
    commit(next);
    focusStripe(i);
  };
}

function stripeActions(i) {
  const {yarn,ends}=card.stripes[i];
  const actions=[
    ['upArrow','Move up',i===0],
    ['downArrow','Move down',i===card.stripes.length-1],
    ['copy','Duplicate stripe'],
    ['plus','Insert after'],
    ['delete','Delete stripe',card.stripes.length===1]
  ];
  mark(i);
  modal('Stripe '+(i+1),`
    <button class="action-item" id="edit">${label(yarns[yarn])}<span>${ends} ends</span> ${icon('edit')}</button>
    ${actions.map(([key,title,disabled])=>`<button data-action="${key}" class="action-item ${key==='delete'?'danger':''}" ${disabled?'disabled':''}>${icon(key)}${title}</button>`).join('')}
    <div class="error" role="alert" id="action-error"></div>`);
  $('#edit').onclick=()=>stripeEdit(i);
  $$('[data-action]').forEach(b=>b.onclick=()=>{
    const op=b.dataset.action;
    if (op==='plus') {stripeEdit(i+1,true);return;}
    const next={...card,stripes:[...card.stripes]};
    const at=op==='upArrow'?i-1:i+1;
    let focus=at;
    if (op==='delete') {
      next.stripes.splice(i,1);
      focus=Math.min(i,next.stripes.length-1);
    } else if (op==='copy') next.stripes.splice(i+1,0,{...card.stripes[i]});
    else [next.stripes[i],next.stripes[at]]=[next.stripes[at],next.stripes[i]];
    const error=validate(next,yarns);
    if (error) {$('#action-error').textContent=error;return;}
    panel.close();
    commit(next);
    focusStripe(focus);
  });
}

function readCount(input) {
  const raw=input.value.trim();
  return /^\d+$/.test(raw) && count(Number(raw)) ? Number(raw) : 0;
}
function adjust(input,apply) {
  const group=input.closest('[data-stepper]');
  const field=group.dataset.stepper;
  const repeats=field==='repeat';
  const ends=readCount(input);
  const previous=repeats?card.repeat:card.stripes[field].ends;
  const next={...card};
  if (repeats) next.repeat=ends;
  else {
    next.stripes=[...card.stripes];
    next.stripes[field]={...next.stripes[field],ends};
  }
  const error=validate(next,yarns);
  if (error) {
    note(error+(apply?' Kept '+previous+'.':''),input);
    input.setAttribute('aria-invalid',!apply);
    if (apply) input.value=previous;
    working=null;
    preview();
  } else {
    note();
    input.removeAttribute('aria-invalid');
    if (apply) {
      working=null;
      input.value=ends;
      commit(next,false);
    } else {
      working=next;
      preview(next);
    }
  }
  group.querySelector('[data-change="-1"]').disabled=Number(input.value)===1;
}

function showSheet() {
  returnScroll=window.scrollY;
  isSheet=true;
  $('#sheet-content').innerHTML=windingSheet(card,result,yarns);
  document.body.classList.add('show-sheet');
  window.scrollTo(0,0);
  $('#back').focus({preventScroll:true});
}
function hideSheet() {
  isSheet=false;
  document.body.classList.remove('show-sheet');
  window.scrollTo(0,returnScroll);
  $('#sheet').focus({preventScroll:true});
}
function bind() {
  $$('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)));
  $('#close').onclick=()=>panel.close();
  panel.onclose=()=>{
    const focused=document.activeElement.closest('[data-row]');
    mark(focused?Number(focused.dataset.row):-1);
  };
  panel.onclick=e=>{
    const r=panel.getBoundingClientRect();
    if (e.target===panel && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) panel.close();
  };
  $('#plans').onclick=library;
  $('#import').onclick=importPlan;
  $('#export').onclick=download;
  $('#sheet').onclick=showSheet;
  $('#back').onclick=hideSheet;
  $('#print').onclick=()=>window.print();
  window.onbeforeprint=()=>{
    const source=working||card;
    $('#sheet-content').innerHTML=windingSheet(source,calculate(source,yarns),yarns);
  };
  $('#undo').onclick=()=>historyStep('undo','redo');
  $('#redo').onclick=()=>historyStep('redo','undo');
  $('#setup').onclick=()=>settings();
  $('#name').onclick=()=>settings('edit',true);
  $('#all').onchange=()=>updateLedger(result);
  $('#full').onclick=()=>{single=false;preview();};
  $('#single').onclick=()=>{single=true;preview();};
  $('#fabric').onclick=e=>stripeEdit(e.detail?chooseStripe(e.clientX):0);
  $('#fabric').onpointermove=e=>{if(e.pointerType==='mouse')mark(chooseStripe(e.clientX));};
  $('#fabric').onpointerleave=()=>{if(!panel.open)mark();};
  $$('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
  $$('[data-add]').forEach(b=>b.onclick=()=>stripeEdit());
  const sequence=$('#stripes');
  sequence.addEventListener('click', e=>{
    const b=e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-yarn')) stripeEdit(Number(b.dataset.yarn));
    if (b.hasAttribute('data-actions')) stripeActions(Number(b.dataset.actions));
    if (b.hasAttribute('data-change')) {
      const input=b.closest('[data-stepper]').querySelector('input');
      input.value=Number(input.value)+Number(b.dataset.change);
      adjust(input,true);
    }
  });
  sequence.oninput=e=>{if (e.target.matches('input')) adjust(e.target,false);};
  sequence.addEventListener('focusout',e=>{
    if (e.target.matches('input')) adjust(e.target,true);
    if (!panel.open) mark();
  });
  sequence.addEventListener('focusin',e=>{
    const row=e.target.closest('[data-row]');
    if (row) mark(Number(row.dataset.row));
    if (e.target.matches('input')) e.target.select();
  });
  $('#order').onpointerover=e=>{
    const row=e.target.closest('[data-row]');
    if (row && e.pointerType==='mouse') mark(Number(row.dataset.row));
  };
  $('#order').onpointerleave=()=>{if (!panel.open) mark();};
  sequence.onkeydown=e=>{
    if (!e.target.matches('input')) return;
    if (e.key==='Escape') {
      const field=e.target.closest('[data-stepper]').dataset.stepper;
      e.target.value=field==='repeat'?card.repeat:card.stripes[field].ends;
      preview();
      e.target.blur();
    }
    if (e.key==='Enter') e.target.blur();
    if (e.key==='ArrowUp' || e.key==='ArrowDown') {
      e.preventDefault();
      e.target.value=Math.max(1,(readCount(e.target)||1)+(e.key==='ArrowUp'?1:-1));
      adjust(e.target,true);
    }
  };
  document.addEventListener('keydown',e=>{
    if (panel.open) return;
    if (isSheet) {
      if (e.key==='Escape') hideSheet();
      return;
    }
    if (!(e.ctrlKey || e.metaKey)) return;
    const k=e.key.toLowerCase();
    if (k==='s') {
      e.preventDefault();
      document.activeElement.blur();
      download();
    }
    if (k==='z' || k==='y') {
      if (e.target.matches('input') && working) return;
      e.preventDefault();
      if (e.shiftKey || k==='y') historyStep('redo','undo');
      else historyStep('undo','redo');
    }
  });
  window.addEventListener('pagehide',()=>{
    if (working) commit(working,false);
  });
  new ResizeObserver(()=>{
    if (!isSheet) draw(card,result,yarns,single);
  }).observe($('#fabric'));
}

async function start() {
  ({yarns,samples}=await records());
  let stored;
  try {stored=JSON.parse(localStorage.getItem(key));} catch {}
  books=stored?.books || samples.map(plan);
  current=stored?.current || 0;
  $('#workspace').hidden=false;
  $('#loading').hidden=true;
  setView('stripes');
  render();
  bind();
}

start().catch(error=>{
  console.error(error);
  $('#loading').textContent='Could not open the winding desk. Reload to try again.';
});
