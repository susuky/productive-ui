'use strict';
const $ = id => document.getElementById(id);
const storage = 'ridge.night.' + location.pathname.replace(/index\.html$/, '');
const states = ['planned', 'observed', 'skipped'];
const captions = {planned:'Planned', observed:'Observed', skipped:'Skipped'};
const icon = id => '<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const fold = text => text.toLowerCase().replace(/[\s'.’\-]/g,'');
const pictures = ['M45','NGC869','M42','M31','NGC884','M43','M1'];
const dialog = document.querySelector('dialog');
const main = document.querySelector('main');
const rows = new Map();
let night, selected, pending, dirty = false;
const next = () => night.targets.find(t => t.status === 'planned');
const phone = matchMedia('(max-width: 830px)');

function issue(message, retry = false) {
  $('issue').hidden = false;
  $('issue').firstElementChild.textContent = message;
  $('retry').hidden = !retry;
}
function persist() {
  try {
    localStorage.setItem(storage, JSON.stringify({night,selected:selected.id}));
    $('saved').textContent = 'Saved locally';
    if (dirty) $('issue').hidden = true;
    dirty = false;
  } catch {
    dirty = true;
    $('saved').textContent = 'Unsaved';
    issue('Could not save here. Download the night to keep your changes.',true);
  }
}
function loadNight(data,selection,save) {
  night = data;
  selected = night.targets.find(t => t.id === selection) || next() || night.targets[0];
  $('club').textContent = night.club;
  $('site').textContent = night.site;
  $('date').textContent = new Date(night.night+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  $('sample').hidden = !night.synthetic;
  document.title = night.sessionId+' · '+night.club;
  $('query').value = '';
  $('queue').replaceChildren();
  rows.clear();
  night.targets.forEach(makeRow);
  $('loading').hidden = true;
  $('download').disabled = false;
  main.hidden = false;
  showDetail();
  updateQueue();
  filter();
  if (save) persist();
  else $('saved').textContent = 'Saved locally';
}
function makeRow(t) {
  const li = document.createElement('li');
  li.innerHTML =
    '<button class="target"><span class="num"></span><img alt=""><span class="title"><strong></strong><span class="catalog"></span></span><span class="status"></span><span class="minutes"></span></button>'+
    '<button class="move earlier">'+icon('up')+'</button><button class="move later">'+icon('down')+'</button>';
  const [button,up,down] = li.children;
  const code = t.id.replaceAll(' ','').toUpperCase();
  li.querySelector('img').src = 'plates/'+(pictures.includes(code)?code:'M45')+'.webp';
  li.querySelector('strong').textContent = t.name;
  li.querySelector('.catalog').textContent = t.id;
  li.querySelector('.minutes').textContent = t.minutes+' min';
  button.addEventListener('click', e => select(t,e.detail===0));
  for (const [control,delta] of [[up,-1],[down,1]]) {
    control.title = 'Move '+t.name+' ('+t.id+') '+(delta===-1?'earlier':'later');
    control.setAttribute('aria-label',control.title);
    control.onclick = () => move(t,delta,control);
  }
  $('queue').append(li);
  rows.set(t,li);
}
function move(t,step,button) {
  const list = night.targets;
  const i = list.indexOf(t), j = i+step;
  if (!list[j]) return;
  const row = rows.get(t), other = rows.get(list[j]);
  [list[i],list[j]] = [list[j],list[i]];
  // Move the neighbor so the operated button keeps focus.
  if(step===-1) row.after(other);
  else row.before(other);
  persist();
  updateQueue();
  button.focus({preventScroll:true});
  row.scrollIntoView({block:'nearest'});
  $('notice').textContent = t.id+' now '+(j+1)+' of '+list.length+'.';
}
function updateQueue() {
  const first = next();
  const planned = night.targets.filter(t => t.status==='planned');
  const minutes = planned.reduce((sum,t) => sum + t.minutes,0);
  $('remaining').textContent = planned.length+' planned · '+minutes+' min est.';
  $('position').textContent = String(night.targets.indexOf(selected)+1).padStart(2,'0')+' / '+String(night.targets.length).padStart(2,'0');
  $('current').hidden = first !== selected;
  $('tag').textContent = 'Up next';
  $('jumpwrap').classList.toggle('same',first===selected);
  $('jump').hidden = !first;
  $('complete').hidden = !!first;
  $('nextid').textContent = first?.id ?? '';
  $('nextname').textContent = first?.name ?? '';
  $('locator').classList.toggle('different',first!==selected);
  night.targets.forEach((t,i) => {
    const row = rows.get(t), [target,up,down] = row.children;
    row.value = i+1;
    target.setAttribute('aria-pressed',String(selected===t));
    row.classList.toggle('active',t===selected);
    row.querySelector('.num').textContent = String(i+1).padStart(2,'0');
    const state = row.querySelector('.status');
    state.dataset.state = t.status;
    state.innerHTML = first===t ? icon('star')+'Up next' : icon(t.status)+captions[t.status];
    up.setAttribute('aria-disabled',String(i===0));
    down.setAttribute('aria-disabled',String(i===night.targets.length-1));
  });
  for (const button of document.querySelectorAll('.result button')) {
    button.setAttribute('aria-pressed',String(selected.status===button.dataset.state));
    button.setAttribute('aria-label',captions[button.dataset.state]+' · '+selected.id);
  }
}
function showDetail() {
  $('art').src = rows.get(selected).querySelector('img').src;
  $('name').textContent = selected.name;
  $('catalog').textContent = selected.id;
  $('properties').textContent = [selected.type,selected.constellation,selected.minutes+' min est.'].join('  ·  ');
  $('note').value = selected.note;
  $('note').setAttribute('aria-label','Field notes for '+selected.name+' · '+selected.id);
}
function select(t,keyboard) {
  if (t!==selected) {
    selected=t;
    showDetail();
    persist();
  }
  updateQueue();
  if (phone.matches || $('detail').getBoundingClientRect().top<0) {
    $('detail').scrollIntoView({block:'start'});
  }
  if (keyboard) document.querySelector('.result [aria-pressed=true]').focus();
  else if (phone.matches) $('detail').focus({preventScroll:true});
  $('notice').textContent = 'Editing '+t.id+' · '+t.name;
}
for (const state of states) {
  const button = document.createElement('button');
  button.dataset.state = state;
  button.innerHTML = icon(state)+captions[state];
  button.onclick = () => {
    if (selected.status===state) return;
    selected.status = state;
    persist();
    updateQueue();
    const upcoming = next();
    $('notice').textContent = selected.id+' '+state+'. '+(upcoming?'Next '+upcoming.id:'All targets logged.');
  };
  document.querySelector('.result').append(button);
}
$('note').addEventListener('input', e => {
  selected.note = e.target.value;
  persist();
});
function filter() {
  const term = fold($('query').value);
  let count = 0;
  for (const [t,row] of rows) {
    row.hidden = !fold(t.name).includes(term) && !fold(t.id).includes(term);
    if (!row.hidden) count++;
  }
  $('empty').hidden = !!count;
  $('clear').hidden = !$('query').value;
  $('notice').textContent = count+' targets shown.';
}
$('query').oninput = filter;
$('clear').onclick = $('reset').onclick = () => {
  $('query').value = '';
  filter();
  $('query').focus();
};
$('jump').onclick = e => select(next(),e.detail===0);
$('dismiss').onclick = () => $('issue').hidden = true;
$('retry').onclick = persist;

$('download').onclick = () => {
  const link = document.createElement('a');
  const blob = new Blob([JSON.stringify(night,null,2)+'\n'],{type:'application/json'});
  link.href = URL.createObjectURL(blob);
  link.download = night.sessionId+'-'+night.night+'.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),30000);
};
function valid(data) {
  const hasText = (obj,...keys) => keys.every(key => typeof obj?.[key]==='string' && obj[key].trim());
  return hasText(data,'club','site','night','sessionId') && typeof data.synthetic==='boolean'
    && Number.isFinite(Date.parse(data.night+'T00:00:00Z'))
    && Array.isArray(data.targets) && data.targets.length>0
    && data.targets.every(t => hasText(t,'id','name','type','constellation') && Number.isFinite(t.minutes)
      && states.includes(t.status) && typeof t.note==='string')
    && new Set(data.targets.map(t=>t.id)).size===data.targets.length;
}
$('open').onclick = () => $('file').click();
$('file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  $('open').disabled = true;
  try {
    const data = JSON.parse(await file.text());
    if (!valid(data)) throw new Error();
    pending = data;
    $('summary').textContent = [data.sessionId,data.night,data.targets.length+' targets',data.synthetic?'Sample data':''].filter(Boolean).join(' · ');
    dialog.returnValue = '';
    dialog.showModal();
  } catch {
    issue('Could not open that file. Choose a night JSON with complete targets and unique catalog IDs.');
  } finally {
    $('open').disabled = false;
  }
};
dialog.onclose = () => {
  if (dialog.returnValue==='open') {
    $('issue').hidden = true;
    loadNight(pending,null,true);
    window.scrollTo(0,0);
  }
  pending=null;
};
async function start() {
  let saved;
  try {saved = JSON.parse(localStorage.getItem(storage))} catch {}
  if (valid(saved?.night)) return loadNight(saved.night,saved.selected,false);
  try {
    const sample = await (await fetch('night.json')).json();
    if(!night) loadNight(sample,null,true);
  } catch {
    $('loading').textContent = 'Could not load night.json. Reload or use Open to choose your night.';
  }
}
start();
