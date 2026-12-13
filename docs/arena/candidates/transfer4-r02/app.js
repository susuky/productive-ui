'use strict';

const $ = id => document.getElementById(id);
const bounds = [[0, 0], [600, 900]];
const map = L.map('map', {
  crs: L.CRS.Simple, minZoom: -2, maxZoom: 4, zoomSnap: 0, keyboard: true,
  zoomControl: false, zoomAnimation: false, trackResize: false
});
window.venueMap = map;
const layers = {
  '平面圖': L.imageOverlay('floor.svg', bounds, {alt: '海風展館平面圖'}),
  '分區圖': L.imageOverlay('zones.svg', bounds, {alt: '展館東西分區'})
};
L.control.zoom({zoomInTitle: '放大', zoomOutTitle: '縮小'}).addTo(map);
L.control.layers(layers, null, {collapsed: false}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');

const storageKey = 'map-rounds/v1:海風展館:' + location.pathname.replace(/index\.html$/, '');
const numeric = n => Number.isFinite(n);
const inPlan = (x,y) => numeric(x) && numeric(y) && x >= 0 && y >= 0 && x <= 900 && y <= 600;
const indexOf = id => work.points.findIndex(p => p.id === id);
const serial = i => String(i + 1).padStart(2, '0');
const coords = (x,y) => 'X ' + x.toFixed(3) + ' · Y ' + y.toFixed(3);
const markers = L.layerGroup().addTo(map);
let work = {format:'map-rounds/v1', venue:'海風展館', points:[], selectedId:null, view:null};
let editing = null;
let removed = [];
let suppressView = false;
let timer;
let initialFit = true;

function notice(message, undo = false, persistent = false) {
  clearTimeout(timer);
  $('message').textContent = message;
  $('restore').hidden = !undo;
  $('toast').hidden = false;
  if (!undo && !persistent) timer = setTimeout(() => $('toast').hidden = true, 3800);
}
$('dismiss').onclick = () => $('toast').hidden = true;

function ask(question, detail, action, accept) {
  const prompt = $('confirm');
  $('question').textContent = question;
  $('detail').textContent = detail;
  $('agree').textContent = action;
  prompt.returnValue = '';
  prompt.onclose = () => { if (prompt.returnValue === 'ok') accept(); };
  prompt.showModal();
}

function readWork(text) {
  const w = JSON.parse(text);
  if (w?.format !== 'map-rounds/v1' || w.venue !== '海風展館' || !Array.isArray(w.points))
    throw Error('請選擇海風展館的 JSON 交接檔。');
  const ids = new Set();
  for (const [i, p] of w.points.entries()) {
    if (!p || !(typeof p.id === 'string' && p.id.length || numeric(p.id)) ||
        typeof p.name !== 'string' || !p.name.trim() || typeof p.note !== 'string' ||
        !inPlan(p.x, p.y) || typeof p.done !== 'boolean' || ids.has(p.id))
      throw Error('第 ' + (i+1) + ' 個巡點資料錯誤或編號重複。');
    ids.add(p.id);
  }
  if (w.selectedId !== null && !ids.has(w.selectedId)) throw Error('交接檔選取的巡點不存在。');
  const v = w.view;
  if (!Array.isArray(v?.center) || v.center.length !== 2 || !v.center.every(numeric) ||
      !numeric(v.zoom) || v.zoom < -2 || v.zoom > 4 || !Object.hasOwn(layers,v.layer))
    throw Error('交接檔的圖層或視野資料有誤。');
  return w;
}

function updateStatus() {
  const dirty = !!editing?.dirty;
  $('local').classList.toggle('dirty',dirty);
  $('local').lastElementChild.textContent = dirty || $('local').classList.contains('error') ? '尚未儲存' : '已存於本機';
}

function saveLocal() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(work));
    $('local').classList.remove('error');
    updateStatus();
  } catch {
    $('local').classList.add('error');
    $('local').lastElementChild.textContent = '尚未儲存';
    notice('本機儲存失敗，請匯出交接檔保留進度。', false, true);
  }
}

function currentView() {
  const center = map.getCenter();
  return {center:[center.lat, center.lng], zoom:map.getZoom(),
    layer:map.hasLayer(layers['分區圖']) ? '分區圖' : '平面圖'};
}

function applyView(view) {
  suppressView = true;
  for (const [name, layer] of Object.entries(layers)) {
    if (name !== view.layer && map.hasLayer(layer)) map.removeLayer(layer);
  }
  layers[view.layer].addTo(map);
  map.setView(view.center, view.zoom, {animate:false, reset:true});
  suppressView = false;
  $('map').setAttribute('aria-label', '展館' + view.layer);
}

function fullVenue() {
  const {x:width, y:height} = map.getSize();
  const top = height > 350 ? 62 : 31;
  const pad = width < 600 ? 0 : 20;
  suppressView = true;
  map.fitBounds(bounds, {padding:[pad,top],animate:false});
  suppressView = false;
  initialFit = true;
  drawPoints();
  work.view = currentView();
  saveLocal();
}
$('home').onclick = fullVenue;

function panToPoint(point) {
  const h = map.getSize().y;
  map.panInside([point.y,point.x], {paddingTopLeft:[46,Math.min(104,h/2)],paddingBottomRight:[46,Math.min(56,h/3)],animate:false});
}

// Keep each point at its own Leaflet position. Offset the badge alone and draw a short leader.
function markerOffset(point,previous) {
  const origin = map.latLngToContainerPoint([point.y,point.x]);
  const size = map.getSize();
  const dx = origin.x > size.x / 2 ? -44 : 44;
  const dy = origin.y < 56 ? 34 : -34;
  const available = p => !previous.some(other =>
    Math.abs(other.x-p.x) < 42 && Math.abs(other.y-p.y) < 42);
  const use = (x,y) => {
    previous.push(origin.add([x,y]));
    return {x,y};
  };
  for (const y of [dy,-dy,dy*2.3,-dy*2.3]) {
    for (const x of [0,dx,-dx,dx*2,-dx*2]) {
      const p = origin.add([x,y]);
      if (p.x < 22 || p.x > size.x-22 || p.y < 22 || p.y > size.y-30) continue;
      if (p.y < 80 && (p.x < 215 || p.x > size.x-200)) {
        if (size.x > 590 || p.x < 188 || p.x > size.x - 154) continue;
      }
      if (available(p)) return use(x,y);
    }
  }
  for (let n=0; ;n++) {
    const y = -34 - n*44;
    if (available(origin.add([0,y]))) return use(0,y);
  }
}

function pointIcon(point, index, offset, draft) {
  const {x,y} = offset;
  const active = draft || point.id === work.selectedId;
  const text = draft && editing?.isNew
    ? '<svg class="i"><use href="#add"/></svg>' : serial(index);
  const badge = point.done && !draft
    ? '<span class="badge"><svg class="i"><use href="#check"/></svg></span>' : '';
  const leader = '<svg class="leader" width="40" height="40" aria-hidden="true">' +
    '<path d="M20 20L' + (20-x) + ' ' + (20-y) + '" stroke="currentColor" stroke-width="2"/>' +
    '<circle cx="' + (20-x) + '" cy="' + (20-y) + '" r="3.5" fill="currentColor" stroke="white" stroke-width="1.5"/></svg>';
  return L.divIcon({
    className:'round-pin'+(point.done?' finished':'')+(active?' current':'')+(draft?' draft':''),
    iconSize:[40,40], iconAnchor:[20-x,20-y],
    html:leader + '<span class="bubble">' + text + badge + '</span>'
  });
}

function drawPoints() {
  markers.clearLayers();
  const previous = [];
  const draft = editing && inputPoint();
  work.points.forEach((original,index) => {
    const point = editing?.original === original && draft ? {...original,...draft} : original;
    const offset = markerOffset(point,previous);
    const marker = L.marker([point.y,point.x], {
      icon: pointIcon(point,index,offset,false), riseOnHover:true,
      zIndexOffset: point.id === work.selectedId ? 1000 : 0,
      title:serial(index) + ' ' + point.name + ' · ' + coords(point.x,point.y) + (point.done ? ' · 已完成':' · 待巡')
    });
    marker.on('click', () => openPoint(original));
    marker.on('keydown', e => {
      if (e.originalEvent.key === 'Enter' || e.originalEvent.key === ' ') {
        L.DomEvent.stop(e.originalEvent);
        openPoint(original);
      }
    });
    marker.addTo(markers);
    marker.getElement().setAttribute('aria-label',marker.options.title);
  });
  if (draft && editing.isNew) {
    const index = work.points.length;
    L.marker([draft.y,draft.x], {
      icon:pointIcon(draft,index,markerOffset(draft,previous),true),
      interactive:false, keyboard:false, zIndexOffset:2000
    }).addTo(markers);
  }
}

function renderList(reveal=false) {
  const count = work.points.length;
  const done = work.points.filter(p=>p.done).length;
  $('empty').hidden = count !== 0;
  $('progress').hidden = count === 0;
  $('score').textContent = '已完成 ' + done + ' / ' + count;
  $('meter').firstElementChild.style.width = (count ? done/count*100 : 0) + '%';
  const list = $('list');
  const rows = document.createDocumentFragment();
  work.points.forEach((p,i) => {
    const row = document.createElement('li');
    if (p.done) row.className = 'complete';
    if (p.id === work.selectedId) row.dataset.active = '';
    row.innerHTML = '<button class="open"><span class="num"></span><span class="record"><strong></strong>' +
      '<small class="summary"></small><small class="place"></small></span></button>' +
      '<button class="toggle" role="checkbox"><svg class="i"><use href="#check"/></svg></button>';
    const open = row.firstElementChild;
    open.querySelector('.num').textContent = serial(i);
    open.querySelector('strong').textContent = p.name;
    const note = open.querySelector('.summary');
    note.textContent = p.note;
    note.hidden = !p.note;
    open.querySelector('.place').textContent = 'X ' + p.x + ' · Y ' + p.y;
    open.title = '編輯 ' + p.name + (p.note ? '\n'+p.note : '');
    open.onclick = () => openPoint(p);
    const toggle = row.lastElementChild;
    toggle.setAttribute('aria-checked',String(p.done));
    toggle.setAttribute('aria-label',serial(i) + ' ' + p.name + (p.done?' 取消完成':' 標記完成'));
    toggle.title = p.done ? '取消完成' : '標記完成';
    toggle.onclick = () => {
      p.done = !p.done;
      work.selectedId = p.id;
      $('position').value = coords(p.x,p.y);
      saveLocal();
      renderList();
      drawPoints();
      list.children[i].lastElementChild.focus({preventScroll:true});
    };
    rows.append(row);
  });
  const scroll = list.scrollTop;
  list.replaceChildren(rows);
  list.scrollTop = scroll;
  if (reveal) list.querySelector('[data-active]')?.scrollIntoView({block:'nearest'});
}

function inputPoint() {
  const x = $('x').valueAsNumber, y = $('y').valueAsNumber;
  return inPlan(x,y) ? {x,y} : null;
}

function showForm(point = null, location = null) {
  editing = {isNew:point===null, original:point, dirty:false};
  updateStatus();
  $('browse').hidden = true;
  $('editor').hidden = false;
  $('editTitle').textContent = point ? '編輯巡點 ' + serial(indexOf(point.id)) : '新增巡點';
  $('remove').hidden = !point;
  $('instruction').hidden = !!(point || location);
  $('name').setCustomValidity('');
  $('name').value = point?.name ?? '';
  $('note').value = point?.note ?? '';
  $('done').checked = point?.done ?? false;
  $('x').value = (point || location)?.x ?? '';
  $('y').value = (point || location)?.y ?? '';
  $('editor').querySelector('.fields').scrollTop = 0;
  $('map').classList.toggle('placing',!point);
  if (point) {
    work.selectedId = point.id;
    $('position').value = coords(point.x,point.y);
    panToPoint(point);
    saveLocal();
  }
  drawPoints();
  if (!point && !location) $('map').focus({preventScroll:true});
  else if (matchMedia('(pointer:fine)').matches) {
    $('name').focus({preventScroll:true});
    if (point) $('name').select();
  }
}

function leaveForm() {
  editing = null;
  updateStatus();
  $('editor').hidden = true;
  $('browse').hidden = false;
  $('map').classList.remove('placing');
  renderList(true);
  drawPoints();
}

function openPoint(p) {
  if (editing?.original === p) return;
  if (editing?.dirty) {
    ask('捨棄編輯內容？','切換巡點會捨棄目前尚未儲存的變更。','捨棄並切換',()=>showForm(p));
  } else showForm(p);
}

$('new').onclick = () => showForm();
$('cancel').onclick = $('closeEditor').onclick = leaveForm;
$('editor').oninput = e => {
  editing.dirty = true;
  updateStatus();
  $('name').setCustomValidity($('name').value && !$('name').value.trim() ? '請輸入巡點名稱。' : '');
  if (e.target === $('x') || e.target === $('y')) {
    const pos = inputPoint();
    if (pos) {
      $('instruction').hidden = true;
      $('position').value = coords(pos.x,pos.y);
    }
    drawPoints();
  }
};

map.on('click', e => {
  const x = +e.latlng.lng.toFixed(3), y = +e.latlng.lat.toFixed(3);
  $('position').value = coords(x,y);
  if (!inPlan(x,y)) return;
  if (!editing) showForm(null,{x,y});
  else if (editing.isNew) {
    $('x').value = x;
    $('y').value = y;
    $('instruction').hidden = true;
    drawPoints();
  }
});

function nextId() {
  let n = work.points.length + 1;
  while (indexOf('point-'+n) >= 0 || removed.some(item => item.point.id === 'point-'+n)) n++;
  return 'point-'+n;
}

function commit() {
  if (!$('editor').reportValidity()) return false;
  const old = editing.original;
  const note = $('note').value;
  const point = {
    id:old?.id ?? nextId(), name:$('name').value, ...inputPoint(),
    note:old && old.note.replace(/\r\n?/g,'\n') === note ? old.note : note,
    done:$('done').checked
  };
  if (editing.isNew) work.points.push(point);
  else work.points[indexOf(point.id)] = point;
  work.selectedId = point.id;
  $('position').value = coords(point.x,point.y);
  leaveForm();
  panToPoint(point);
  saveLocal();
  return true;
}
$('editor').onsubmit = e => {e.preventDefault();commit()};

$('remove').onclick = () => {
  const point = editing.original;
  const index = indexOf(point.id);
  removed.push({point,index});
  work.points.splice(index,1);
  work.selectedId = null;
  leaveForm();
  notice('已刪除「' + point.name + '」',true);
  saveLocal();
};

$('restore').onclick = () => {
  if (!removed.length) return;
  const {point,index} = removed.pop();
  work.points.splice(index,0,point);
  if (!editing) work.selectedId = point.id;
  if (removed.length) notice('已刪除「'+removed.at(-1).point.name+'」',true);
  else $('toast').hidden = true;
  renderList(true);
  drawPoints();
  saveLocal();
};

function loadWork(w) {
  removed = [];
  $('toast').hidden = true;
  work = w;
  initialFit = false;
  editing = null;
  applyView(w.view);
  leaveForm();
  const active = w.points.find(p => p.id === w.selectedId);
  $('position').value = active ? coords(active.x,active.y) : '點選地圖查看座標';
  saveLocal();
}

$('import').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  if (!file) return;
  $('file').value = '';
  try {
    const w = readWork(await file.text());
    const replace = () => loadWork(w);
    if (work.points.length || editing?.dirty || removed.length)
      ask('匯入交接檔？','檔案含 ' + w.points.length + ' 個巡點，將取代目前的巡點與地圖視野。','取代並匯入',replace);
    else replace();
  } catch (error) {
    notice(error instanceof SyntaxError ? 'JSON 格式錯誤，請選擇完整的交接檔。' : error.message);
  }
};

function csvFile() {
  const fields = ['id','name','x','y','note','done'];
  const quote = v => {
    const s = String(v);
    return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"','""') + '"' : s;
  };
  return '\uFEFF' + [fields.join(','), ...work.points.map(p => fields.map(k => quote(p[k])).join(','))].join('\r\n') + '\r\n';
}

function download(asCSV) {
  if (editing?.dirty && !commit()) return;
  const data = asCSV ? csvFile() : JSON.stringify(work,null,2);
  const blob = new Blob([data],{type:asCSV?'text/csv;charset=utf-8':'application/json'});
  const link = document.createElement('a');
  link.download = asCSV ? '海風展館-巡點清單.csv' : '海風展館-巡點交接.json';
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
$('export').onclick = () => download(false);
$('csv').onclick = () => download(true);

map.on('moveend', () => {
  if (suppressView) return;
  work.view = currentView();
  initialFit = false;
  saveLocal();
});
map.on('moveend', () => { if (!suppressView) drawPoints(); });
map.on('baselayerchange', e => {
  if (suppressView) return;
  $('map').setAttribute('aria-label','展館'+e.name);
  if (work.view) {
    work.view.layer = e.name;
    saveLocal();
  }
});

let localCopy;
try {
  const raw = localStorage.getItem(storageKey);
  if (raw) localCopy = readWork(raw);
} catch {
  notice('本機資料無法讀取，請匯入交接檔。');
}
if (localCopy) loadWork(localCopy);
else {
  layers['平面圖'].addTo(map);
  fullVenue();
  renderList();
}

new ResizeObserver(() => {
  if (!$('map').clientWidth || !$('map').clientHeight) return;
  const size = map.getSize();
  if (size.x === $('map').clientWidth && size.y === $('map').clientHeight) return;
  suppressView = true;
  map.invalidateSize({animate:false,pan:false});
  suppressView = false;
  if (initialFit) fullVenue();
  else applyView(work.view);
  if (editing && inputPoint() && !initialFit) panToPoint(inputPoint());
  drawPoints();
}).observe($('map'));
