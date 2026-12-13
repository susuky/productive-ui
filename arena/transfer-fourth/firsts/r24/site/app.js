'use strict';

const $ = id => document.getElementById(id);
const venue = '海風展館';
const format = 'map-rounds/v1';
const key = format + ':' + venue + ':' + new URL('.', location.href).pathname;
const bounds = [[0,0],[600,900]];
const map = L.map('map', {crs:L.CRS.Simple, minZoom:-2, maxZoom:4, zoomSnap:0, keyboard:true});
const plan = L.imageOverlay('floor.svg', bounds);
const zones = L.imageOverlay('zones.svg', bounds);
const layers = {'平面圖':plan, '分區圖':zones};
plan.addTo(map);
L.control.layers(layers, null, {collapsed:false}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');
window.venueMap = map;

const markers = L.layerGroup().addTo(map);
const target = L.marker([0,0], {interactive:false, keyboard:false, icon:L.divIcon({className:'target',iconSize:[16,16]})});
const number = i => String(i+1).padStart(2,'0');
const coordinates = ({x,y}) => 'X ' + x + '  ·  Y ' + y;
const inBounds = (x,y) => Number.isFinite(x) && Number.isFinite(y) && x>=0 && x<=900 && y>=0 && y<=600;
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
let model = {format, venue, points:[], selectedId:null, view:null};
let editing = null;
let choosing = false;
let candidate = null;
let restoring = false;
let historyStack = [];
let noticeTimer;

function notify(text, wait=3200) {
  clearTimeout(noticeTimer);
  $('notice').textContent = text;
  $('notice').hidden = false;
  noticeTimer = setTimeout(() => { $('notice').hidden = true; },wait);
}

document.addEventListener('pointerdown',() => { $('notice').hidden = true; },true);

function confirmAction(title, description, action, accept) {
  const box = $('confirmBox');
  $('promptTitle').textContent = title;
  $('promptBody').textContent = description;
  $('accept').textContent = action;
  box.returnValue = '';
  box.onclose = () => { if (box.returnValue === 'ok') accept(); };
  box.showModal();
}

function parseRound(text) {
  let value;
  try { value = JSON.parse(text.replace(/^\uFEFF/,'')); }
  catch { throw new Error('請選擇有效的 JSON 交接檔。'); }
  if (value?.format !== format || value.venue !== venue || !Array.isArray(value.points)) {
    throw new Error('請使用海風展館的巡點交接檔。');
  }
  const ids = new Set();
  for (const [i,p] of value.points.entries()) {
    if (!p || !((typeof p.id === 'string' && p.id.length) || Number.isFinite(p.id)) ||
        ids.has(p.id) || typeof p.name !== 'string' || !p.name.trim() || typeof p.note !== 'string' ||
        typeof p.done !== 'boolean' || !inBounds(p.x,p.y)) {
      throw new Error('請檢查第 ' + (i+1) + ' 個巡點的資料及識別碼。');
    }
    ids.add(p.id);
  }
  const view = value.view;
  if (value.selectedId !== null && !ids.has(value.selectedId)) throw new Error('檔案中的選取巡點不存在。');
  if (!Array.isArray(view?.center) || view.center.length !== 2 || !view.center.every(Number.isFinite) ||
      !Number.isFinite(view.zoom) || view.zoom < -2 || view.zoom > 4 || !Object.hasOwn(layers,view.layer)) {
    throw new Error('請檢查交接檔的地圖中心、縮放與圖層。');
  }
  return value;
}

function storageLabel() {
  if ($('storage').classList.contains('warn')) return;
  const dirty = hasChanges();
  $('storage').lastElementChild.textContent = dirty ? '編輯中，尚未儲存' : '已存於本機';
  $('storage').querySelector('svg').style.display = dirty ? 'none' : '';
}

function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(model));
    $('storage').classList.remove('warn');
    storageLabel();
  } catch {
    $('storage').classList.add('warn');
    $('storage').lastElementChild.textContent = '本機儲存失敗，請匯出交接檔';
  }
}

function snapshotView() {
  const center = map.getCenter();
  return {center:[center.lat,center.lng],zoom:map.getZoom(),layer:map.hasLayer(zones) ? '分區圖' : '平面圖'};
}

function moveHome() {
  const padding = map.getSize().y < 290 ? [9,48] : [16,61];
  map.fitBounds(bounds, {padding,animate:false});
}

function applyView(view) {
  restoring = true;
  const useZones = view?.layer === '分區圖';
  map.removeLayer(useZones ? plan : zones);
  (useZones ? zones : plan).addTo(map);
  document.querySelector('.workspace').classList.toggle('zones',useZones);
  if (view) map.setView(view.center,view.zoom,{animate:false, reset:true});
  else moveHome();
  restoring = false;
  if (!view) model.view = snapshotView();
}

function preserveView() {
  if (restoring) return;
  model.view = snapshotView();
  persist();
}

$('home').onclick = moveHome;
map.on('baselayerchange', () => {
  document.querySelector('.workspace').classList.toggle('zones',map.hasLayer(zones));
  preserveView();
});
map.on('moveend',() => {
  if (!restoring) {
    preserveView();
    if (!document.activeElement?.classList.contains('point')) renderMarkers();
  }
});

// Changing the sheet height must not round an imported center to a screen pixel.
const resize = new ResizeObserver(() => {
  if (!$('map').clientHeight || !model.view) return;
  const {center,zoom} = model.view;
  restoring = true;
  map.invalidateSize({animate:false});
  map.setView(center,zoom,{animate:false,reset:true});
  restoring = false;
  renderMarkers();
});

function clearCandidate() {
  candidate = null;
  target.remove();
  $('addHere').hidden = true;
}

function showPosition(p) {
  $('position').value = p ? coordinates(p) : '點選地圖查看座標';
}

function pickMode(active) {
  choosing = active;
  clearCandidate();
  $('map').classList.toggle('choosing',active);
  $('newPoint').setAttribute('aria-pressed',String(active));
  $('newPoint').innerHTML = active ? icon('close') + '取消選址' : icon('add') + '新增巡點';
  $('endPick').hidden = !active;
  renderUndo();
  if (active) $('position').value = '請在圖上點選巡點位置';
  else showPosition(model.points.find(p => p.id === model.selectedId));
}

$('newPoint').onclick = () => {
  if (candidate) beginNew(candidate);
  else pickMode(!choosing);
};
$('endPick').onclick = () => pickMode(false);

map.on('click', ({latlng}) => {
  const p = {x:Number(latlng.lng.toFixed(3)),y:Number(latlng.lat.toFixed(3))};
  clearCandidate();
  showPosition(p);
  if (!inBounds(p.x,p.y)) {
    if (choosing) notify('請選擇展館圖面內的位置');
    return;
  }
  if (choosing) { beginNew(p); return; }
  candidate = p;
  target.setLatLng([p.y,p.x]).addTo(map);
  $('addHere').hidden = false;
  $('addHere').innerHTML = editing ? icon('pin') + '移到這裡' : icon('add') + '在此新增';
});

$('addHere').onclick = () => {
  if (!candidate) return;
  if (!editing) { beginNew(candidate); return; }
  $('pointX').value = candidate.x;
  $('pointY').value = candidate.y;
  preview();
};

function draftXY() {
  return {x:$('pointX').valueAsNumber,y:$('pointY').valueAsNumber};
}

// Offset only the number, keeping the Leaflet anchor at the exact inspection point.
function renderMarkers() {
  markers.clearLayers();
  const occupied = [];
  const viewport = $('map').getBoundingClientRect();
  const controls = [...document.querySelectorAll('.leaflet-control-zoom,.leaflet-control-layers,#home,#readout')].map(el=>el.getBoundingClientRect());
  const positions = [[0,-32],[46,-32],[-46,-32],[0,32],[-46,32],[46,32],[-48,0],[48,0],[0,-78],[0,78]];
  const entries = model.points.slice();
  if (editing) {
    const pos = draftXY();
    const origin = editing.original;
    entries[editing.index] = {...origin,...(inBounds(pos.x,pos.y) ? pos : {}),done:$('done').checked};
  }
  entries.forEach((p,i) => {
    const anchor = L.latLng(p.y,p.x);
    const pixel = map.latLngToContainerPoint(anchor);
    const free = (dx,dy) => !occupied.some(q => Math.abs(q.x-pixel.x-dx)<43 && Math.abs(q.y-pixel.y-dy)<43);
    const fits = ([dx,dy]) => {
      const x = viewport.left+pixel.x+dx, y = viewport.top+pixel.y+dy;
      return free(dx,dy) && x>viewport.left+20 && x<viewport.right-20 && y>viewport.top+20 && y<viewport.bottom-20 &&
        !controls.some(r => x>r.left-21 && x<r.right+21 && y>r.top-21 && y<r.bottom+21);
    };
    let [dx,dy] = positions.find(fits) || positions.find(([x,y]) => free(x,y)) || [0,-78];
    while (!free(dx,dy)) dy -= 44;
    occupied.push({x:pixel.x+dx,y:pixel.y+dy});
    const active = editing ? i===editing.index : p.id===model.selectedId;
    const label = number(i) + ' ' + (p.name || '新巡點') + '，' + (p.done ? '已完成' : '待巡') + '，' + coordinates(p);
    const leader = '<svg class="leader" width="1" height="1" aria-hidden="true"><line x1="0" y1="0" x2="'+(-dx)+'" y2="'+(-dy)+'"/><circle cx="'+(-dx)+'" cy="'+(-dy)+'" r="2"/></svg>';
    const pin = L.marker(anchor,{
      title:label, keyboard:true,riseOnHover:true,zIndexOffset:active ? 200 : 0,
      icon:L.divIcon({className:'point'+(p.done?' checked':'')+(active?' selected':''),iconSize:[40,40],
        iconAnchor:[20-dx,20-dy],html:leader+'<span class="disc">'+number(i)+'</span>'})
    }).addTo(markers);
    pin.getElement().setAttribute('aria-label',label);
    pin.getElement().setAttribute('aria-pressed',String(active));
    pin.on('click', () => {
      if (choosing) beginNew(p);
      else if (editing?.index !== i) switchRecord(i,false);
      else showPosition(p);
    });
  });
}

function updateProgress() {
  const total = model.points.length;
  const count = model.points.filter(p => p.done).length;
  $('progress').hidden = !total;
  $('count').textContent = '已完成 ' + count + ' / ' + total;
  document.querySelector('.track span').style.width = (total ? count*100/total : 0) + '%';
  document.querySelector('.empty').hidden = Boolean(total);
}

function renderList(scroll=false) {
  $('points').replaceChildren();
  updateProgress();
  let current;
  model.points.forEach((p,i) => {
    const li = document.createElement('li');
    const selected = p.id===model.selectedId;
    li.classList.toggle('selected',selected);
    li.classList.toggle('checked',p.done);
    const row = document.createElement('button');
    row.className = 'row';
    row.innerHTML = '<span class="number"></span><span class="row-text"><strong></strong><small></small><span class="coords"></span></span>';
    row.querySelector('.number').textContent = number(i);
    row.querySelector('strong').textContent = p.name;
    row.querySelector('small').textContent = p.note;
    row.querySelector('small').hidden = !p.note;
    row.querySelector('.coords').textContent = coordinates(p);
    row.title = p.name + ' · ' + coordinates(p);
    if (selected) {
      current = li;
      row.setAttribute('aria-current','true');
    }
    row.onclick = () => switchRecord(i,true);
    const toggle = document.createElement('button');
    toggle.className = 'toggle';
    toggle.innerHTML = icon('check');
    const status = () => {
      toggle.setAttribute('aria-pressed',String(p.done));
      toggle.title = p.done ? '改為待巡' : '標記完成';
      toggle.setAttribute('aria-label',number(i)+' '+p.name+' '+toggle.title);
      li.classList.toggle('checked',p.done);
    };
    status();
    toggle.onclick = () => {
      p.done = !p.done;
      status();
      updateProgress();
      renderMarkers();
      persist();
    };
    li.append(row,toggle);
    $('points').append(li);
  });
  if (scroll && current) current.scrollIntoView({block:'nearest'});
  renderUndo();
}

function renderUndo() {
  const last = historyStack.at(-1);
  $('undoBar').hidden = !last || !!editing || choosing;
  $('deletedName').textContent = last ? '已刪除「'+last.point.name+'」' : '';
}

function renderWork(scroll=false) {
  storageLabel();
  $('overview').hidden = Boolean(editing);
  $('editor').hidden = !editing;
  $('map').classList.toggle('editing',Boolean(editing));
  renderList(scroll);
  renderMarkers();
}

function hasChanges() {
  if (!editing) return false;
  const {original:p} = editing;
  const xy = draftXY();
  return $('pointName').value!==p.name || $('note').value!==p.note.replace(/\r\n?/g,'\n') ||
    $('done').checked!==p.done || xy.x!==p.x || xy.y!==p.y;
}

function switchRecord(index,focus) {
  const show = () => {
    const p = model.points[index];
    model.selectedId = p.id;
    openEditor(p,index);
    if (focus) map.setView([p.y,p.x],map.getZoom(),{animate:false,reset:true});
    persist();
  };
  if (hasChanges()) confirmAction('切換巡點？','目前的修改尚未儲存。','捨棄並切換',show);
  else show();
}

function beginNew(p) {
  openEditor({name:'',x:p.x,y:p.y,note:'',done:false},model.points.length);
  if (matchMedia('(min-width:741px)').matches) $('pointName').focus({preventScroll:true});
}

function openEditor(p,index) {
  pickMode(false);
  editing = {original:p,index,isNew:index===model.points.length};
  $('editorTitle').textContent = (editing.isNew ? '新增巡點 ' : '巡點 ') + number(index);
  $('pointName').setCustomValidity('');
  $('pointName').value = p.name;
  $('pointX').value = p.x;
  $('pointY').value = p.y;
  $('note').value = p.note;
  $('done').checked = p.done;
  $('remove').hidden = editing.isNew;
  showPosition(p);
  renderWork();
  document.querySelector('.fields').scrollTop = 0;
}

function preview() {
  clearCandidate();
  const pos = draftXY();
  storageLabel();
  if (inBounds(pos.x,pos.y)) showPosition(pos);
  renderMarkers();
}

$('pointX').oninput = $('pointY').oninput = $('done').onchange = preview;
$('pointName').oninput = () => { $('pointName').setCustomValidity(''); storageLabel(); };
$('note').oninput = storageLabel;
$('locate').onclick = () => {
  const pos = draftXY();
  if (!$('pointX').reportValidity() || !$('pointY').reportValidity()) return;
  preview();
  map.setView([pos.y,pos.x],map.getZoom(),{animate:false,reset:true});
};

function closeEditor() {
  clearCandidate();
  editing = null;
  showPosition(model.points.find(p => p.id===model.selectedId));
  renderWork(true);
}

function cancelEdit() {
  if (hasChanges()) confirmAction('捨棄修改？','尚未儲存的內容將會清除。','捨棄修改',closeEditor);
  else closeEditor();
}

$('back').onclick = $('cancel').onclick = cancelEdit;

function nextId() {
  const ids = new Set(model.points.map(p=>p.id));
  for (const entry of historyStack) ids.add(entry.point.id);
  let i = 1;
  while (ids.has('point-'+i)) i++;
  return 'point-'+i;
}

function saveRecord() {
  if (!$('pointName').value.trim()) $('pointName').setCustomValidity('請輸入巡點名稱');
  if (!$('editor').reportValidity()) return false;
  const {original,index,isNew} = editing;
  const note = $('note').value;
  const point = {...original,id:isNew ? nextId() : original.id,name:$('pointName').value,
    ...draftXY(),note:note===original.note.replace(/\r\n?/g,'\n') ? original.note : note,done:$('done').checked};
  model.points[index] = point;
  model.selectedId = point.id;
  persist();
  closeEditor();
  if (!map.getBounds().contains([point.y,point.x])) map.setView([point.y,point.x],map.getZoom(),{animate:false,reset:true});
  return true;
}

$('editor').onsubmit = event => {
  event.preventDefault();
  if (saveRecord()) notify('巡點已儲存',1800);
};

$('remove').onclick = () => {
  const {index} = editing;
  const [point] = model.points.splice(index,1);
  historyStack.push({index,point});
  model.selectedId = null;
  persist();
  closeEditor();
};

$('undo').onclick = () => {
  const {index,point} = historyStack.pop();
  model.points.splice(index,0,point);
  model.selectedId = point.id;
  persist();
  showPosition(point);
  renderWork(true);
};
$('dismiss').onclick = () => { historyStack=[]; renderUndo(); };

function toggleDownloads(show) {
  $('downloads').hidden = !show;
  $('export').setAttribute('aria-expanded',String(show));
}
$('export').onclick = () => toggleDownloads($('downloads').hidden);
document.addEventListener('click',event => {
  if (!event.target.closest('#export,#downloads')) toggleDownloads(false);
});
document.addEventListener('keydown',event => {
  if (event.key!=='Escape' || $('confirmBox').open) return;
  if (!$('downloads').hidden) { toggleDownloads(false); $('export').focus(); }
  else if (choosing) pickMode(false);
  else if (candidate) {
    clearCandidate();
    showPosition(editing ? draftXY() : model.points.find(p=>p.id===model.selectedId));
  }
  else if (editing) cancelEdit();
});

$('import').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  if (!file) return;
  $('file').value = '';
  try {
    const incoming = parseRound(await file.text());
    const load = () => {
      editing = null;
      model = incoming;
      historyStack = [];
      pickMode(false);
      applyView(model.view);
      renderWork(true);
      persist();
      notify('已匯入 '+model.points.length+' 個巡點');
    };
    if (model.points.length || hasChanges() || historyStack.length) {
      confirmAction('匯入交接檔？','「'+file.name+'」含 '+incoming.points.length+' 個巡點，將取代本機的 '+model.points.length+' 個巡點及目前編輯內容。','取代並匯入',load);
    } else load();
  } catch (error) { notify('匯入失敗。'+error.message,6000); }
};

function makeCSV() {
  const columns = ['id','name','x','y','note','done'];
  const quote = value => {
    const text = String(value);
    return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g,'""') + '"' : text;
  };
  const rows = model.points.map(p => columns.map(k=>quote(p[k])).join(','));
  return '\uFEFF' + [columns.join(','),...rows].join('\r\n') + '\r\n';
}

function download(type) {
  toggleDownloads(false);
  const start = () => {
    const csv = type==='csv';
    const blob = new Blob([csv ? makeCSV() : JSON.stringify(model,null,2)],{type:csv ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = venue + (csv ? '-巡點清單.csv' : '-巡點交接.json');
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  if (hasChanges()) confirmAction('先儲存巡點？','將目前的修改一併匯出。','儲存並匯出',()=> { if(saveRecord()) start(); });
  else start();
}
$('json').onclick = () => download('json');
$('csv').onclick = () => download('csv');

try {
  const local = localStorage.getItem(key);
  if (local) model = parseRound(local);
} catch { notify('本機資料未能載入，請匯入交接檔。',6000); }
applyView(model.view);
showPosition(model.points.find(p=>p.id===model.selectedId));
renderWork(true);
persist();
resize.observe($('map'));
