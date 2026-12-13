'use strict';
const $ = s => document.querySelector(s);
const form = $('#editor');
const fields = {name:$('#name'), x:$('#x'), y:$('#y'), note:$('#note'), done:$('#done')};
const key = 'map-rounds/v1:' + location.pathname.replace(/index\.html$/, '');
const bounds = [[0,0],[600,900]];
const plan = L.imageOverlay('floor.svg',bounds);
const zones = L.imageOverlay('zones.svg',bounds);
const layers = {'平面圖':plan,'分區圖':zones};
const map = L.map('map',{crs:L.CRS.Simple,minZoom:-2,maxZoom:4,zoomSnap:0,keyboard:true,trackResize:false});
window.venueMap = map;
const pins = L.layerGroup().addTo(map);
const round = {format:'map-rounds/v1',venue:'海風展館',points:[],selectedId:null,view:null};
let editing = null, picking = false, changingView = false, atHome = false;
let removed = [], serial = 1, timer;

function say(message) {
  const bar = $('#message');
  bar.textContent = message;
  bar.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { bar.hidden = true; },3400);
}
function dismissMessage() {
  clearTimeout(timer);
  $('#message').hidden = true;
}
document.addEventListener('pointerdown',dismissMessage,true);
document.addEventListener('keydown',dismissMessage,true);
function confirmAction(title,message,action,callback) {
  const dialog = $('#confirm');
  $('#dialog-title').textContent = title;
  $('#dialog-text').textContent = message;
  $('#accept').textContent = action;
  $('#accept').onclick = () => { dialog.close(); callback(); };
  $('#decline').onclick = () => dialog.close();
  dialog.showModal();
}
function inside(x,y) {
  return Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= 900 && y >= 0 && y <= 600;
}
function validate(data) {
  const ids = new Set();
  if (data?.format !== round.format || data.venue !== round.venue || !Array.isArray(data.points)) {
    throw Error('請選擇海風展館的 JSON 交接檔。');
  }
  for (const [i,p] of data.points.entries()) {
    if (!p || !(typeof p.id === 'string' && p.id || Number.isFinite(p.id)) ||
        ids.has(p.id) || typeof p.name !== 'string' || typeof p.note !== 'string' ||
        !inside(p.x,p.y) || typeof p.done !== 'boolean') {
      throw Error('第 '+(i+1)+' 筆巡點資料有誤，請檢查交接檔。');
    }
    ids.add(p.id);
  }
  const view = data.view;
  if (!Array.isArray(view?.center) || view.center.length !== 2 || !view.center.every(Number.isFinite) ||
      !Number.isFinite(view.zoom) || view.zoom < map.getMinZoom() || view.zoom > map.getMaxZoom() ||
      !Object.hasOwn(layers,view.layer) || (data.selectedId !== null && !ids.has(data.selectedId))) {
    throw Error('交接檔的地圖視角或選取項目有誤。');
  }
  return data;
}
function storeRound() {
  const status = $('#status');
  try {
    localStorage.setItem(key,JSON.stringify(round));
    status.classList.remove('alert');
    updateStatus();
  } catch {
    if (!status.classList.contains('alert')) say('請匯出交接檔保存進度。');
    status.classList.add('alert');
    status.querySelector('span').textContent = '請匯出交接檔保存';
  }
}
function currentView() {
  const center = map.getCenter();
  return {center:[center.lat,center.lng],zoom:map.getZoom(),layer:map.hasLayer(zones)?'分區圖':'平面圖'};
}
function restoreView(view) {
  changingView = true;
  atHome = false;
  map.stop();
  for (const [name,layer] of Object.entries(layers)) {
    if (name !== view.layer && map.hasLayer(layer)) map.removeLayer(layer);
  }
  layers[view.layer].addTo(map);
  map.setView(view.center,view.zoom,{animate:false,reset:true});
  changingView = false;
}
function home() {
  changingView = true;
  map.stop();
  const {x,y} = map.getSize();
  const padY = Math.max(0,Math.min(76,(y-160)/2));
  map.fitBounds(bounds,{padding:[x < 600 ? 12 : 26,padY],animate:false});
  changingView = false;
  atHome = true;
  round.view = currentView();
  storeRound();
  drawMarkers();
}
function showPosition(x,y) {
  const format = n => n.toLocaleString('en-US',{minimumFractionDigits:3,maximumFractionDigits:9,useGrouping:false});
  $('#position').value = 'X '+format(x)+' · Y '+format(y);
}
function number(i) { return String(i+1).padStart(2,'0'); }
function byId(id) { return round.points.find(p => p.id === id); }
function newId() {
  let id;
  do { id = 'point-'+serial++; }
  while (byId(id) || removed.some(item => item.point.id === id));
  return id;
}

// Keep exact geographic anchors while spacing nearby labels apart.
function labelOffset(anchor,used,size) {
  if (anchor.x < 0 || anchor.x > size.x || anchor.y < 0 || anchor.y > size.y) return [0,-29];
  const options = [[0,-29],[0,29],[-42,-10],[42,-10],[-44,34],[44,34]];
  for (let radius=64; radius<210; radius+=44) {
    const steps = Math.floor(2*Math.PI*radius/45);
    for (let j=0; j<steps; j++) {
      const a = 2*Math.PI*j/steps;
      options.push([Math.round(radius*Math.sin(a)),Math.round(-radius*Math.cos(a))]);
    }
  }
  for (const [dx,dy] of options) {
    const x = anchor.x+dx, y = anchor.y+dy;
    if (x < 20 || y < 20 || x > size.x-20 || y > size.y-20) continue;
    if (y < 72 && (x < 195 || x > size.x-182)) continue;
    if (size.y > 250 && y > size.y-72 && x < 255) continue;
    if (y > size.y-37) continue;
    if (used.every(pos => (pos.x-x)**2 + (pos.y-y)**2 > 43**2)) {
      used.push({x,y});
      return [dx,dy];
    }
  }
  return options[0];
}
function drawMarkers() {
  pins.clearLayers();
  const used = [], size = map.getSize(), points = round.points.slice();
  if (editing?.id === null) points.push(editing);
  points.forEach((original,i) => {
    if ($('#pending').checked && original.done && editing?.id !== original.id) return;
    const fresh = original.id === null;
    const active = editing ? editing.id === original.id : round.selectedId === original.id;
    const point = active && editing ? editing : original;
    const location = [point.y,point.x];
    const [dx,dy] = labelOffset(map.latLngToContainerPoint(location),used,size);
    const stem = document.createElement('span');
    stem.className = 'stem';
    stem.style.setProperty('--length',Math.hypot(dx,dy)+'px');
    stem.style.setProperty('--angle',Math.atan2(dx,-dy)+'rad');
    const face = document.createElement('span');
    face.className = 'pin-face';
    face.textContent = fresh ? '+' : number(i);
    const description = fresh ? '新巡點' : number(i)+' '+point.name+'，'+(point.done ? '已完成' : '待巡');
    const icon = L.divIcon({
      className:'pin'+(active?' active':'')+(point.done?' done':'')+(fresh?' new':''),
      iconSize:[34,34],iconAnchor:[17-dx,17-dy],html:face
    });
    const marker = L.marker(location,{icon,title:description,zIndexOffset:active?1000:0,keyboard:true}).addTo(pins);
    const el = marker.getElement();
    el.prepend(stem);
    el.setAttribute('aria-label',description);
    el.setAttribute('aria-pressed',String(active));
    const select = () => {
      if (!fresh) openRecord(point.id,false);
      else fields.name.focus();
    };
    marker.on('click',select);
    marker.on('keydown',event => {
      if (event.originalEvent.key === 'Enter' || event.originalEvent.key === ' ') {
        L.DomEvent.stop(event.originalEvent);
        select();
      }
    });
  });
}

function renderList(scrollToSelected=false) {
  const total = round.points.length;
  const done = round.points.filter(p => p.done).length;
  const pending = $('#pending').checked;
  const list = $('#points');
  const oldScroll = list.scrollTop;
  const fragment = document.createDocumentFragment();
  $('#empty').hidden = !!total || !!editing;
  $('aside').classList.toggle('blank',!total);
  $('.summary').hidden = !total;
  $('#progress').textContent = '已完成 '+done+' / '+total;
  $('progress').max = total || 1;
  $('progress').value = done;
  $('#finished').hidden = !(total && pending && done === total);
  round.points.forEach((point,i) => {
    if (pending && point.done) return;
    const active = point.id === round.selectedId && editing?.id !== null;
    const row = document.createElement('li');
    row.className = 'entry'+(active?' active':'')+(point.done?' done':'');
    const record = document.createElement('button');
    record.className = 'record';
    record.setAttribute('aria-pressed',String(active));
    record.title = '編輯 '+point.name;
    const badge = document.createElement('span');
    badge.className = 'number';
    badge.textContent = number(i);
    const details = document.createElement('span');
    details.className = 'details';
    const name = document.createElement('strong');
    name.textContent = point.name;
    const coords = document.createElement('span');
    coords.textContent = 'X '+point.x+' · Y '+point.y;
    details.append(name,coords);
    if (point.note) {
      const note = document.createElement('span');
      note.className = 'preview';
      note.textContent = point.note;
      details.append(note);
    }
    record.append(badge,details);
    record.onclick = () => openRecord(point.id,true);
    const label = document.createElement('label');
    label.className = 'tick';
    label.title = point.done ? '改為待巡' : '標記完成';
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = point.done;
    toggle.setAttribute('aria-label',number(i)+' '+point.name+' 已完成');
    toggle.onchange = () => {
      point.done = toggle.checked;
      if (editing?.id === point.id) editing.done = fields.done.checked = point.done;
      storeRound();
      renderList();
      drawMarkers();
      if (!pending) list.querySelectorAll('.tick input')[i]?.focus({preventScroll:true});
    };
    label.append(toggle);
    row.append(record,label);
    fragment.append(row);
  });
  list.replaceChildren(fragment);
  list.scrollTop = oldScroll;
  if (scrollToSelected) list.querySelector('.active')?.scrollIntoView({block:'nearest'});
}
function renderUndo() {
  const last = removed.at(-1);
  $('#undo-bar').hidden = !last;
  $('#removed').textContent = last ? '已刪除「'+last.point.name+'」' : '';
}
function render(scroll=false) {
  $('aside').classList.toggle('edit',!!editing);
  form.hidden = !editing;
  if (editing) {
    const i = round.points.findIndex(p => p.id === editing.id);
    const fresh = editing.id === null;
    $('#editing').textContent = fresh ? '新增巡點' : '編輯巡點 '+number(i);
    $('#save').textContent = fresh ? '儲存巡點' : '儲存變更';
    $('#delete').hidden = fresh;
    fields.name.setCustomValidity('');
    for (const field of ['name','x','y','note']) fields[field].value = editing[field];
    fields.done.checked = editing.done;
    showPosition(editing.x,editing.y);
    form.scrollTop = 0;
  }
  updateStatus();
  renderList(scroll);
  renderUndo();
  drawMarkers();
}
function setPicking(value) {
  picking = value;
  $('#canvas').classList.toggle('picking',value);
  $('#tip').hidden = !value;
  $('#add').setAttribute('aria-pressed',String(value));
}
function dirty() {
  if (!editing) return false;
  const prior = byId(editing.id);
  if (!prior) return !!(fields.name.value || fields.note.value || fields.done.checked);
  return fields.name.value !== prior.name || fields.note.value !== prior.note ||
    fields.x.valueAsNumber !== prior.x || fields.y.valueAsNumber !== prior.y ||
    fields.done.checked !== prior.done;
}
function updateStatus() {
  if ($('#status').classList.contains('alert')) return;
  const pending = dirty() || editing?.id === null;
  $('#status span').textContent = pending ? '尚未儲存變更' : '已儲存至本機';
  $('#status svg').style.visibility = pending ? 'hidden' : '';
}
form.addEventListener('input',updateStatus);
function leaveEditor(next) {
  if (!dirty()) return next();
  confirmAction('捨棄未儲存的變更？','目前表單的修改尚未寫入巡點。','捨棄變更',next);
}
function closeEditor() {
  editing = null;
  setPicking(false);
  render(true);
  const point = byId(round.selectedId);
  if (point) showPosition(point.x,point.y);
  else $('#position').value = '點選地圖查看座標';
}
function focusPoint(point) {
  if (atHome) return;
  const center = [point.y,point.x];
  const pos = map.latLngToContainerPoint(center);
  const size = map.getSize();
  if (pos.x < 26 || pos.y < 106 || pos.x > size.x-26 || pos.y > size.y-62) {
    map.panTo(center,{animate:false});
  }
}
function openRecord(id,locate) {
  const point = byId(id);
  if (editing?.id === id) {
    showPosition(editing.x,editing.y);
    if (locate) focusPoint(point);
    return;
  }
  leaveEditor(() => {
    setPicking(false);
    round.selectedId = id;
    editing = {...point};
    if (point.done) $('#pending').checked = false;
    render(true);
    if (locate) requestAnimationFrame(() => focusPoint(point));
    storeRound();
  });
}
function newPoint(x,y) {
  setPicking(false);
  if (editing?.id === null) {
    editing.x = fields.x.value = x;
    editing.y = fields.y.value = y;
    showPosition(x,y);
    drawMarkers();
    return;
  }
  leaveEditor(() => {
    editing = {id:null,x,y,name:'',note:'',done:false};
    render();
    if (matchMedia('(min-width:761px)').matches) fields.name.focus({preventScroll:true});
  });
}
$('#home').onclick = home;
$('#pending').onchange = () => { renderList(); drawMarkers(); };
$('#add').onclick = () => {
  if (picking) return setPicking(false);
  leaveEditor(() => {
    closeEditor();
    setPicking(true);
    map.getContainer().focus({preventScroll:true});
  });
};
$('#stop').onclick = () => setPicking(false);
$('#cancel').onclick = $('#close').onclick = closeEditor;
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && !$('#confirm').open) {
    if (picking) setPicking(false);
    else if (editing) leaveEditor(closeEditor);
  }
});
for (const field of [fields.x,fields.y]) field.oninput = () => {
  const x = fields.x.valueAsNumber, y = fields.y.valueAsNumber;
  if (editing && inside(x,y)) {
    editing.x = x;
    editing.y = y;
    showPosition(x,y);
    drawMarkers();
  }
};
fields.name.oninput = () => fields.name.setCustomValidity('');
fields.done.onchange = () => { editing.done = fields.done.checked; drawMarkers(); };
form.onsubmit = event => {
  event.preventDefault();
  if (!fields.name.value.trim()) {
    fields.name.setCustomValidity('請輸入巡點名稱');
    fields.name.reportValidity();
    return;
  }
  const fresh = editing.id === null;
  const point = {
    id:fresh ? newId() : editing.id,
    name:fields.name.value,x:fields.x.valueAsNumber,y:fields.y.valueAsNumber,
    note:fields.note.value,done:fields.done.checked
  };
  if (fresh) round.points.push(point);
  else Object.assign(byId(point.id),point);
  round.selectedId = point.id;
  if (point.done) $('#pending').checked = false;
  storeRound();
  closeEditor();
  requestAnimationFrame(() => focusPoint(point));
  say(fresh ? '已新增巡點' : '已儲存變更');
};
$('#delete').onclick = () => {
  const index = round.points.findIndex(p => p.id === editing.id);
  const [point] = round.points.splice(index,1);
  removed.push({point,index});
  round.selectedId = null;
  if (!round.points.length) $('#pending').checked = false;
  closeEditor();
  storeRound();
};
$('#undo').onclick = () => leaveEditor(() => {
  const {point,index} = removed.pop();
  round.points.splice(index,0,point);
  round.selectedId = point.id;
  if (point.done) $('#pending').checked = false;
  closeEditor();
  storeRound();
});
$('#dismiss').onclick = () => { removed = []; renderUndo(); };
function loadData(data) {
  Object.assign(round,{points:data.points,view:data.view,selectedId:data.selectedId});
  restoreView(round.view);
  editing = null;
  removed = [];
  setPicking(false);
  $('#pending').checked = false;
  closeEditor();
  storeRound();
}
function importRound(data) {
  validate(data);
  const {points} = data;
  const apply = () => {
    loadData(data);
    say('已匯入 '+points.length+' 筆巡點');
  };
  if (round.points.length || dirty()) {
    confirmAction('匯入交接檔？','檔案中的 '+points.length+' 筆巡點將取代目前的 '+round.points.length+' 筆記錄與地圖視角。','匯入並取代',apply);
  } else apply();
}
$('#import').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    importRound(JSON.parse(await file.text()));
  } catch(error) {
    say(error instanceof SyntaxError ? '無法讀取 JSON，請選擇有效的交接檔。' : error.message);
  }
};
$('#sample').onclick = async () => {
  try {
    const response = await fetch('./round.json');
    importRound(await response.json());
  } catch { say('範例檔讀取失敗。'); }
};
function download(type) {
  if (dirty()) {
    say('請先儲存或取消目前的巡點，再匯出。');
    return;
  }
  const json = type === 'json';
  let contents;
  if (json) {
    contents = JSON.stringify(round,null,2);
  } else {
    const columns = ['id','name','x','y','note','done'];
    const escape = value => {
      const s = String(value);
      return /[",\r\n]/.test(s) ? '"'+s.replaceAll('"','""')+'"' : s;
    };
    const rows = round.points.map(p => columns.map(field => escape(p[field])).join(','));
    contents = [columns.join(','),...rows].join('\r\n')+'\r\n';
  }
  const blob = new Blob([contents],{type:json?'application/json;charset=utf-8':'text/csv;charset=utf-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = json ? '海風展館-巡點交接.json' : '海風展館-巡點清單.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
}
$('#export').onclick = () => download('json');
$('#csv').onclick = () => download('csv');

let saved;
try {
  const cache = localStorage.getItem(key);
  if (cache) saved = validate(JSON.parse(cache));
} catch { say('無法讀取本機進度，請匯入交接檔。'); }
if (saved) loadData(saved);
else {
  plan.addTo(map);
  home();
  render();
}
L.control.layers(layers,null,{collapsed:false}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');
map.on('moveend',() => {
  if (changingView) return;
  atHome = false;
  round.view = currentView();
  storeRound();
  drawMarkers();
});
map.on('baselayerchange',e => {
  if (changingView) return;
  round.view.layer = e.name;
  storeRound();
});
map.on('click',e => {
  const {lng:x,lat:y} = e.latlng;
  showPosition(x,y);
  if (!inside(x,y)) { say('請在展館圖面內選擇巡點位置。'); return; }
  newPoint(Number(x.toFixed(6)),Number(y.toFixed(6)));
});
new ResizeObserver(() => {
  changingView = true;
  map.invalidateSize({animate:false,pan:false});
  changingView = false;
  if (atHome) home();
  else restoreView(round.view);
  drawMarkers();
}).observe($('#map'));
map.on('dblclick',() => {
  if (editing?.id === null && !dirty()) closeEditor();
});
