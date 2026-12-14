'use strict';

const el = id => document.getElementById(id);
const target = el('target');
const search = el('search');
const filter = el('filter');
const desk = el('desk');
const phone = matchMedia('(max-width: 760px)');
const storageKey = 'gallery-desk/current-v1';
const reviewKey = 'gallery-desk/review-v1';
const labels = {empty:'Empty', draft:'Draft', approved:'Approved', unfinished:'Unfinished', all:'All'};
const names = new Intl.DisplayNames('en', {type:'language'});
let catalog, selected, visible, buffers, past, future, messageTimer;

function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#i-'+id);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
}
function textNode(tag, text, css) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (css) node.className = css;
  return node;
}
function badge(status) {
  const node = textNode('span', labels[status], 'badge '+status);
  node.prepend(icon(status));
  return node;
}
function announce(message) {
  clearTimeout(messageTimer);
  el('notice').textContent = phone.matches ? message.split(' · ')[0] : message;
  messageTimer = setTimeout(()=>el('notice').textContent='', 2300);
}
function showList(open) {
  desk.classList.toggle('browsing', open);
  el('browse').setAttribute('aria-expanded', String(open));
  if (open) revealRow();
}
function menu(open) {
  desk.classList.toggle('with-menu', open);
  el('menu').setAttribute('aria-expanded', String(open));
}

function persistReview() {
  localStorage.setItem(reviewKey, JSON.stringify({
    project:catalog.project, locale:catalog.locale, edition:catalog.edition,
    selected, buffers, search:search.value, filter:filter.value
  }));
}
function persistCatalog() {
  localStorage.setItem(storageKey,JSON.stringify(catalog));
}
function readCatalog(data, session) {
  catalog = data;
  past = [];
  future = [];
  const resume = session?.project===data.project && session?.locale===data.locale && session?.edition===data.edition;
  buffers = resume ? session.buffers : {};
  filter.value = resume ? session.filter : 'unfinished';
  search.value = resume ? session.search : '';
  selected = resume ? session.selected : null;
  el('project').textContent = el('projectShort').textContent = catalog.project;
  el('locale').textContent = catalog.locale;
  let name = catalog.locale;
  try { name = names.of(catalog.locale) || name; } catch {}
  el('language').textContent = phone.matches ? catalog.locale : name;
  el('language').dataset.name = name;
  el('language').title = name+' · '+catalog.locale;
  target.lang = catalog.locale;
  showList(false);
  persistCatalog();
  refresh();
}
function matchRows() {
  const query = search.value.trim().toLowerCase();
  const status = filter.value;
  visible = [];
  catalog.entries.forEach((entry, index)=>{
    if (status==='unfinished' ? entry.status==='approved' : status!=='all' && status!==entry.status) return;
    if (query && ![entry.key,entry.source,entry.target,buffers[index]].some(value=>value?.toLowerCase().includes(query))) return;
    visible.push(index);
  });
}
function refresh(advanceFrom) {
  matchRows();
  if (advanceFrom!==undefined) selected = visible.find(index=>index>advanceFrom) ?? visible[0];
  if (!visible.includes(selected)) selected = visible[0];
  displayList();
  displayEntry();
  persistReview();
}
function displayList() {
  const length = catalog.entries.length;
  const counts = {draft:0, empty:0, approved:0};
  for (const entry of catalog.entries) counts[entry.status]++;
  counts.unfinished = counts.draft+counts.empty;
  counts.all = length;
  el('progress').max = length || 1;
  el('progress').value = counts.approved;
  el('count').textContent = counts.approved+' of '+length+' approved';
  el('mobileCount').textContent = counts.approved+'/'+length+' approved';
  for (const option of filter.options) {
    option.textContent = labels[option.value]+' ('+counts[option.value]+')';
  }
  el('undo').disabled = !past.length;
  el('redo').disabled = !future.length;

  const rows = document.createDocumentFragment();
  for (const index of visible) {
    const entry = catalog.entries[index];
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.index = index;
    button.tabIndex = -1;
    const info = textNode('span','','row-info');
    info.append(textNode('span',entry.key,'row-key'),badge(entry.status));
    const translation = textNode('span','','row-target');
    translation.lang = catalog.locale;
    translation.dir = 'auto';
    button.append(info,textNode('span',entry.source,'row-source'),translation);
    button.addEventListener('click',()=>choose(index,!phone.matches));
    li.append(button);
    rows.append(li);
    showBuffer(index, button);
  }
  el('rows').replaceChildren(rows);
  const searching = !!search.value.trim();
  const complete = !counts.unfinished && !searching && filter.value==='unfinished';
  const title = searching ? 'No matching translations' :
    !length ? 'Empty catalog' : complete ? 'All translations approved' : 'No '+filter.value+' translations';
  el('rows').hidden = !visible.length;
  el('noRows').hidden = !!visible.length;
  el('emptyTitle').textContent = title;
  el('reset').textContent = searching ? 'Clear search' : length ? 'Show all translations' : 'Open catalog';
  el('reset').onclick = resetView;
  el('restTitle').textContent = title;
  el('restNote').textContent = complete && length ? catalog.project+' · '+catalog.locale : el('count').textContent;
  el('restIcon').setAttribute('href',complete && length ? '#i-approved' : '#i-search');
  el('restAction').textContent = complete && length ? 'Download language pack' : el('reset').textContent;
  el('restAction').onclick = complete && length ? publish : resetView;
}
function resetView() {
  if (!catalog.entries.length) return el('file').click();
  if (search.value.trim()) search.value = '';
  else filter.value = 'all';
  refresh();
  if (!phone.matches) focusRow();
}
function rowFor(index) {
  return el('rows').querySelector('[data-index="'+index+'"]');
}
function showBuffer(index, button=rowFor(index)) {
  if (!button) return;
  const translation = button.querySelector('.row-target');
  const working = buffers[index] ?? catalog.entries[index].target;
  translation.textContent = working || '—';
  translation.classList.toggle('held',index in buffers);
  if (index in buffers) translation.prepend(textNode('span','Editing','editing-label'));
}
function displayEditing() {
  const count = Object.keys(buffers).length;
  el('pending').hidden = !count;
  el('saved').hidden = !!count;
  el('pending').textContent = count+(count===1?' unsaved edit':' unsaved edits');
  el('pending').title = 'Go to an edit kept on this device. Save as draft or approve to update the catalog.';
  const dirty = selected in buffers;
  el('cancel').hidden = el('editing').hidden = !dirty;
  el('clear').disabled = !dirty && catalog.entries[selected]?.status==='empty';
}
function revealRow() {
  rowFor(selected)?.scrollIntoView({block:'nearest'});
}
function focusRow() {
  if (phone.matches) showList(true);
  (rowFor(selected)||el('reset')).focus({preventScroll:true});
  revealRow();
}
function focusTarget() {
  if (selected==null) return el('restAction').focus();
  target.focus({preventScroll:true});
  target.setSelectionRange(target.value.length,target.value.length);
  bringIntoView();
}
function bringIntoView() {
  const field = target.getBoundingClientRect();
  const area = el('content').getBoundingClientRect();
  if (field.bottom>area.bottom || field.top<area.top) target.scrollIntoView({block:'nearest'});
}
function choose(index, editing=true) {
  if (index==null) return;
  selected = index;
  showList(false);
  displayEntry();
  persistReview();
  if (editing) focusTarget();
}
function stepBy(delta, focus) {
  if (visible.length<2) return;
  const at = visible.indexOf(selected);
  choose(visible[(at+delta+visible.length)%visible.length],focus);
}
function displayEntry() {
  const n = visible.length;
  const pos = visible.indexOf(selected)+1;
  const description = search.value.trim() ? (n===1?'result':'results') :
    ({unfinished:'unfinished', empty:'empty', draft:n===1?'draft':'drafts', approved:'approved', all:n===1?'entry':'entries'})[filter.value];
  el('position').textContent = pos+' of '+n+' '+description;
  el('previous').disabled = el('next').disabled = n<2;
  el('step').hidden = el('editor').hidden = !n;
  el('rest').hidden = !!n;
  displayEditing();
  if (!n) return;

  const old = el('rows').querySelector('[aria-current]');
  if (old) {
    old.removeAttribute('aria-current');
    old.tabIndex = -1;
  }
  const row = rowFor(selected);
  row.setAttribute('aria-current','true');
  row.tabIndex = 0;
  revealRow();
  const entry = catalog.entries[selected];
  el('key').textContent = entry.key;
  el('state').replaceChildren(badge(entry.status));
  el('note').textContent = entry.note;
  el('context').hidden = !entry.note;
  el('source').replaceChildren();
  for (const part of entry.source.split(/(\{\w+\})/)) {
    el('source').append(/^\{\w+\}$/.test(part) ? textNode('code',part) : part);
  }
  target.value = buffers[selected] ?? entry.target;
  target.scrollTop = 0;
  el('content').scrollTop = 0;
  el('approve').querySelector('span').textContent = n>1 ? 'Approve & next' : 'Approve';
  el('inserts').replaceChildren();
  const tokens = [...new Set(slots(entry.source))];
  el('tokens').hidden = !tokens.length;
  tokens.forEach((token,i)=>{
    const button = textNode('button',token);
    button.type = 'button';
    button.title = 'Insert '+token+(i<9?' (Alt+'+(i+1)+')':'');
    button.setAttribute('aria-label','Insert '+token);
    button.prepend(icon('plus'));
    button.onmousedown = event=>event.preventDefault();
    button.onclick = ()=>insertSlot(token);
    el('inserts').append(button);
  });
  check();
}

function slots(text) {
  return text.match(/\{\w+\}/g) || [];
}
function check(status) {
  const extra = slots(target.value);
  const missing = [];
  for (const token of slots(catalog.entries[selected].source)) {
    const at = extra.indexOf(token);
    if (at<0) missing.push(token);
    else extra.splice(at,1);
  }
  const errors = [];
  if (!target.value.trim() && status) errors.push('Enter a translation or choose Clear.');
  if (missing.length) errors.push('Missing '+missing.join(' '));
  if (extra.length) errors.push('Extra '+extra.join(' '));
  el('problem').textContent = errors.join(' · ');
  el('matched').hidden = !!errors.length;
  target.setAttribute('aria-invalid',String(!!errors.length));
  return !errors.length;
}
function updateBuffer() {
  if (target.value===catalog.entries[selected].target) delete buffers[selected];
  else buffers[selected] = target.value;
  check();
  displayEditing();
  showBuffer(selected);
  persistReview();
}
function insertSlot(token) {
  target.focus({preventScroll:true});
  target.setRangeText(token,target.selectionStart,target.selectionEnd,'end');
  updateBuffer();
  bringIntoView();
}
function saveEntry(status) {
  if (selected==null) return;
  const entry = catalog.entries[selected];
  const value = status==='empty' ? '' : target.value.trim();
  if (status!=='empty') {
    const valid = check(status);
    if (!value || (status==='approved' && !valid)) {
      target.focus({preventScroll:true});
      el('problem').scrollIntoView({block:'nearest'});
      return;
    }
  }

  const index = selected;
  const changed = value!==entry.target || status!==entry.status;
  if (changed) {
    const next = {...entry,target:value,status};
    past.push({index,before:entry,after:next});
    future = [];
    catalog.entries[index] = next;
    persistCatalog();
  }
  delete buffers[index];
  refresh(status==='empty' ? undefined : index);
  const verb = {empty:'Cleared',draft:'Draft saved',approved:'Approved'}[status];
  announce(verb+' · '+entry.key);
  if (!phone.matches || document.activeElement===target) focusTarget();
  else if (!visible.length) el('restAction').focus();
}
function historyStep(redo=false) {
  const change = (redo?future:past).pop();
  if (!change) return;
  const {index,before,after} = change;
  const restored = redo ? after : before;
  (redo?past:future).push(change);
  catalog.entries[index] = restored;
  if (buffers[index]===restored.target) delete buffers[index];
  persistCatalog();
  selected = index;
  refresh(redo && after.status!=='empty' ? index : undefined);
  announce((redo?'Redid':'Undid')+' · '+restored.key);
  if (!phone.matches && !desk.classList.contains('browsing')) focusTarget();
}

function download(data,name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download = name+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function publish() {
  const strings = Object.fromEntries(catalog.entries.map(e=>[e.key,e.status==='approved'?e.target:e.source]));
  download({locale:catalog.locale,strings},catalog.locale+'-visitor');
}
el('copy').onclick = ()=>download(catalog,catalog.locale+'-catalog');
el('publish').onclick = publish;
el('open').onclick = ()=>el('file').click();
el('file').onchange = async event=>{
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  let data;
  try { data = JSON.parse(await file.text()); }
  catch { return alert('Choose a Gallery Desk JSON catalog.'); }
  if (data.format!=='gallery-catalog/1' || !Array.isArray(data.entries)) return alert('Choose a Gallery Desk catalog.');
  if (Object.keys(buffers).length && !confirm('Opening another catalog discards unsaved edits. Continue?')) return;
  readCatalog(data);
  announce('Opened '+data.project+' · '+data.locale);
};
el('browse').onclick = ()=>showList(!desk.classList.contains('browsing'));
el('return').onclick = ()=>showList(false);
el('menu').onclick = ()=>menu(!desk.classList.contains('with-menu'));
document.addEventListener('click',event=>{
  if (!el('menu').contains(event.target)) menu(false);
});
el('shortcuts').onclick = ()=>el('help').showModal();
el('closeHelp').onclick = ()=>el('help').close();
el('help').onclick = e=>{if (e.target===el('help')) el('help').close();};
el('pending').onclick = ()=>{
  const dirty = Object.keys(buffers).map(Number);
  const index = dirty[(dirty.indexOf(selected)+1)%dirty.length];
  if (!visible.includes(index)) {
    filter.value = 'all';
    search.value = '';
    refresh();
  }
  choose(index,!phone.matches);
};
search.oninput = ()=>refresh();
filter.onchange = ()=>refresh();
target.oninput = updateBuffer;
el('cancel').onclick = ()=>{
  delete buffers[selected];
  displayEntry();
  persistReview();
  if (!phone.matches) focusTarget();
};
el('clear').onclick = ()=>saveEntry('empty');
el('editor').onsubmit = event=>{event.preventDefault();saveEntry('approved');};
el('draft').onclick = ()=>saveEntry('draft');
el('undo').onclick = ()=>historyStep();
el('redo').onclick = ()=>historyStep(true);
el('previous').onclick = ()=>stepBy(-1,!phone.matches);
el('next').onclick = ()=>stepBy(1,!phone.matches);

function find() {
  if (phone.matches) showList(true);
  search.focus();
  search.select();
}
document.addEventListener('keydown',event=>{
  if (!catalog || event.isComposing || el('help').open) return;
  const cmd = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  const typed = event.target===target || event.target===search;
  const inList = el('rows').contains(event.target);
  const editing = selected!=null && !(phone.matches && desk.classList.contains('browsing'));
  let action;
  if (cmd && key==='k' || !cmd && !typed && key==='/') action = find;
  else if (key==='enter' && !cmd && editing && event.target===document.body) action = focusTarget;
  else if (key==='escape' && desk.classList.contains('with-menu')) action = ()=>menu(false);
  else if (key==='escape' && event.target===search && search.value) action = ()=>{search.value='';refresh();};
  else if (key==='escape') action = focusRow;
  else if ((key==='enter'||key==='arrowdown') && event.target===search && !cmd)
    action = key==='enter' ? ()=>choose(selected) : focusRow;
  else if (inList && !cmd && ['arrowdown','arrowup','home','end'].includes(key)) {
    action = ()=>{
      let at = visible.indexOf(selected)+(key==='arrowup'?-1:1);
      if (key==='home') at = 0;
      if (key==='end') at = visible.length-1;
      selected = visible[Math.min(visible.length-1,Math.max(0,at))];
      displayEntry();
      focusRow();
      persistReview();
    };
  }
  else if (!typed && key==='?') action = ()=>el('help').showModal();
  else if (cmd && (key==='z'||key==='y')) {
    if (event.target===search || (event.target===target && selected in buffers)) return;
    action = ()=>historyStep(key==='y'||event.shiftKey);
  }
  else if (editing && cmd && key==='enter') action = ()=>saveEntry('approved');
  else if (editing && cmd && key==='s') action = ()=>saveEntry('draft');
  else if (editing && cmd && ['arrowup','arrowdown'].includes(key)) action = ()=>stepBy(key==='arrowup'?-1:1,true);
  else if (editing && event.altKey && /^Digit[1-9]$/.test(event.code)) {
    action = ()=>el('inserts').children[Number(event.code.slice(-1))-1]?.click();
  }
  if (action) {
    event.preventDefault();
    if (!event.repeat || key.startsWith('arrow')) action();
  }
});
phone.onchange = ()=>{
  menu(false);
  showList(false);
  el('language').textContent = phone.matches ? catalog.locale : el('language').dataset.name;
  revealRow();
};
window.visualViewport.addEventListener('resize',()=>{
  if (phone.matches) {
    desk.style.setProperty('--height',window.visualViewport.height+'px');
    if (document.activeElement===target) bringIntoView();
  }
});
const saved = localStorage.getItem(storageKey);
if (saved) readCatalog(JSON.parse(saved),JSON.parse(localStorage.getItem(reviewKey)));
else fetch('catalogs/zh-Hant.json').then(r=>r.json()).then(data=>readCatalog(data));
