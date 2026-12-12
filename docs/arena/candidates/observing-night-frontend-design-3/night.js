'use strict';

const $ = s => document.querySelector(s);
const icon = id => '<svg aria-hidden="true" class="icon"><use href="#' + id + '"/></svg>';
const storeKey = 'ridge.observingNight:' + new URL('.', location.href).pathname;
let night, active, lastArt;
const query = $('#filter');
const note = $('#note');
const place = $('#place');
const upNext = () => night.targets.find(t => t.status === 'planned');
const searchable = s => s.toLowerCase().replace(/[\s'’\-]/g, '');
const matches = t => [t.name,t.id].some(value => searchable(value).includes(searchable(query.value)));

function say(message) {
  $('#announcement').textContent = message;
}
function error(message = '') {
  $('#error').textContent = message;
  $('#error').hidden = !message;
}
function save() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(night));
    $('#saved').innerHTML = icon('check') + 'Saved on device';
  } catch {
    $('#saved').textContent = 'Storage full. Download JSON to save.';
  }
}
function tag(t, next) {
  if (t === next) return icon('star') + 'Up next';
  if (t.status === 'observed') return icon('check') + 'Observed';
  if (t.status === 'skipped') return icon('skip') + 'Skipped';
  return 'Planned';
}
function choose(t) {
  active = t;
  render();
  const detail = $('article');
  detail.focus({preventScroll:true});
  if (matchMedia('(max-width: 900px)').matches) {
    detail.scrollIntoView({block:'start'});
  }
}
function move(t, index, direction) {
  const targets = night.targets;
  const from = targets.indexOf(t);
  if (index < 0 || index >= targets.length || from === index) return;
  targets.splice(from, 1);
  targets.splice(index, 0, t);
  save();
  render();
  if (direction) {
    const row = $('#list').children[index];
    const arrow = row.querySelector('.' + direction);
    (arrow.disabled ? row.querySelector('.selectTarget') : arrow).focus();
  }
  say(t.id + ' moved to position ' + (index+1) + '.' + (upNext() ? ' Up next ' + upNext().id : ''));
}
function renderList() {
  const next = upNext();
  const left = night.targets.filter(t=>t.status === 'planned').length;
  const list = $('#list');
  list.replaceChildren();
  let found = 0;
  night.targets.forEach((t, i) => {
    const row = document.createElement('li');
    row.hidden = !matches(t);
    if (!row.hidden) found++;
    row.className = t.status + (active === t ? ' selected' : '') + (next === t ? ' upcoming' : '');
    row.innerHTML = '<button class="selectTarget"><span class="rank"></span><span class="title"><b></b><span class="sub"><span class="id"></span><span class="minutes"></span></span></span><span class="status"></span></button><button class="up">' + icon('up') + '</button><button class="down">' + icon('down') + '</button>';
    const find = selector => row.querySelector(selector);
    find('.rank').textContent = i+1;
    find('b').textContent = t.name;
    find('.id').textContent = t.id;
    find('.minutes').textContent = t.minutes + ' min';
    find('.status').innerHTML = tag(t, next);
    const select = find('.selectTarget');
    select.setAttribute('aria-pressed', String(active === t));
    select.onclick = () => choose(t);
    for (const [dir, diff] of [['up',-1],['down',1]]) {
      const b = find('.'+dir);
      b.setAttribute('aria-label', 'Move ' + t.id + ' ' + dir);
      b.title = 'Move ' + t.id + ' ' + dir + ' in the full queue';
      b.disabled = !night.targets[i+diff];
      b.onclick = () => move(t,i+diff,dir);
    }
    list.append(row);
  });
  $('#counts').textContent = query.value ? found+' of '+night.targets.length+' targets' :
    left ? left+' of '+night.targets.length+' planned' : 'All logged';
  $('#clear').hidden = !query.value;
  $('#empty').hidden = found > 0;
}
function record(status) {
  const id = active.id;
  active.status = status;
  save();
  render();
  const focus = $('.actions .undo') || $('.actions button');
  focus.focus({preventScroll:true});
  say(id+' '+status+'. '+(upNext() ? 'Up next '+upNext().id : 'All targets logged.'));
}
function resultButton(status, symbol, label) {
  const b = document.createElement('button');
  b.className = status === 'planned' ? 'undo' : status;
  b.innerHTML = icon(symbol) + label;
  b.onclick = () => record(status);
  $('.actions').append(b);
}
function render() {
  renderList();
  const t = active, next = upNext();
  const jump = $('#upNext');
  if (!next) jump.innerHTML = icon('check')+'All targets logged';
  else if (next === t) jump.innerHTML = icon('star')+'Up next';
  else {
    jump.innerHTML = '<button>Next <strong></strong><span class="nextName"></span>'+icon('next')+'</button>';
    const btn = jump.querySelector('button');
    btn.querySelector('strong').textContent = next.id;
    btn.querySelector('.nextName').textContent = next.name;
    btn.title = 'Go to '+next.name+' ('+next.id+')';
    btn.setAttribute('aria-label', 'Next '+next.id+' '+next.name);
    btn.onclick = () => {
      if (!matches(next)) query.value = '';
      choose(next);
    };
  }
  const pos = night.targets.indexOf(t);
  $('#position').textContent = 'Move #' + (pos+1);
  place.selectedIndex = pos;
  place.setAttribute('aria-label','Move '+t.id+' to position');
  $('#catalog').textContent = t.id;
  $('#result').className = t.status;
  $('#result').innerHTML = tag(t);
  $('#result').hidden = t.status === 'planned';
  $('#target').textContent = t.name;
  $('#kind').textContent = t.type;
  $('#group').textContent = t.constellation;
  $('#estimate').textContent = 'Est. '+t.minutes+' min';
  $('.actions').replaceChildren();
  if (t.status === 'planned') {
    resultButton('observed','check','Mark observed');
    resultButton('skipped','skip','Skip');
  } else {
    resultButton('planned','undo',t.status === 'observed' ? 'Undo observation' : 'Undo skip');
    if (t.status === 'observed') resultButton('skipped','skip','Skip');
    else resultButton('observed','check','Mark observed');
  }
  if (note.value !== t.note) note.value = t.note;
  note.setAttribute('aria-label', 'Field notes for '+t.id+' '+t.name);
  if (lastArt !== t) {
    note.scrollTop = 0;
    paintPlate($('#sky'),t.id);
    lastArt = t;
  }
}
function load(data) {
  night = data;
  active = upNext() || night.targets[0];
  document.title = 'Observing night | '+night.club;
  $('#club').textContent = night.club;
  $('#sample').hidden = !night.synthetic;
  $('#site').textContent = night.site;
  $('time').dateTime = night.night;
  $('time').textContent = new Date(night.night+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  place.replaceChildren(...night.targets.map((_,i)=> new Option('Position '+(i+1), i)));
  query.value = '';
  error();
  save();
  render();
  $('main').hidden = false;
  $('#saveFile').disabled = false;
}
place.onchange = () => move(active,place.selectedIndex);
note.oninput = () => { active.note = note.value; save(); };
query.oninput = () => {
  if (!matches(active)) active = night.targets.find(matches) || active;
  render();
};
$('#clear').onclick = () => { query.value=''; query.oninput(); query.focus(); };
$('#openFile').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.targets) || !data.targets.length ||
        !data.targets.every(t=>typeof t.id==='string' && typeof t.name==='string' && typeof t.note==='string' &&
        ['observed','skipped','planned'].includes(t.status)) ||
        new Set(data.targets.map(t=>t.id)).size !== data.targets.length) throw Error();
    load(data);
    say('Opened '+data.sessionId);
  } catch {
    error('Could not open this file. Choose a night saved with Download JSON.');
  }
};
$('#saveFile').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(night,null,2)+'\n'],{type:'application/json'}));
  a.download = night.sessionId+'-'+night.night+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  say('Downloaded all '+night.targets.length+' targets.');
};
async function start() {
  let saved;
  try { saved=localStorage.getItem(storeKey); } catch {}
  try {
    load(saved ? JSON.parse(saved) : await (await fetch('./night.json')).json());
  } catch (err) {
    error('Could not read night.json. Open a saved night to continue.');
    console.error(err);
  }
  $('#openFile').disabled = false;
}
start();
