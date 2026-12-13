'use strict';

const $ = id => document.getElementById(id);
const bounds = [[0, 0], [600, 900]];
const map = L.map('map', {
  crs: L.CRS.Simple, minZoom: -2, maxZoom: 4, zoomSnap: 0,
  keyboard: true, trackResize: false
});
window.venueMap = map;
const plan = L.imageOverlay('floor.svg', bounds);
const zones = L.imageOverlay('zones.svg', bounds);
const layers = { '平面圖': plan, '分區圖': zones };
const controls = L.control.layers(layers, null, { collapsed: false }).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');
const pins = L.layerGroup().addTo(map);
const storageKey = 'map-rounds/v1:' + location.pathname.replace(/index\.html$/, '');
const fmt = 'map-rounds/v1';
const venue = '海風展館';

function validRound(data) {
  if (!data || data.venue !== venue || data.format !== fmt || !Array.isArray(data.points)) return false;
  const ids = new Set();
  for (const p of data.points) {
    if (!p || !(typeof p.id === 'string' || Number.isFinite(p.id)) || ids.has(p.id) ||
        typeof p.name !== 'string' || typeof p.note !== 'string' || typeof p.done !== 'boolean' ||
        !Number.isFinite(p.x) || !Number.isFinite(p.y)) return false;
    ids.add(p.id);
  }
  const view = data.view;
  return (data.selectedId === null || ids.has(data.selectedId)) &&
    view && Object.hasOwn(layers, view.layer) && Number.isFinite(view.zoom) &&
    view.zoom >= map.getMinZoom() && view.zoom <= map.getMaxZoom() &&
    Array.isArray(view.center) && view.center.length === 2 && view.center.every(Number.isFinite);
}

let round = {format: fmt, venue, points: [], selectedId: null, view: null};
let removed = [];
try {
  const local = JSON.parse(localStorage.getItem(storageKey));
  if (validRound(local?.round)) {
    round = local.round;
    removed = local.removed || [];
  }
} catch {}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({round, removed}));
    $('saved').classList.remove('error');
    $('saved').lastElementChild.textContent = '已存於本機';
  } catch {
    $('saved').classList.add('error');
    $('saved').lastElementChild.textContent = '儲存失敗，請匯出';
  }
  $('saved').title = $('saved').lastElementChild.textContent;
  $('saved').setAttribute('aria-label', $('saved').title);
}

let changingView = false;
let atHome = false;
let creating = false;
let draft = null;
let expandedId = null;
let candidate = null;
let dot;
const rowFor = new Map();
const pinFor = new Map();
function currentLayer() {
  return map.hasLayer(zones) ? '分區圖' : '平面圖';
}
function rememberView() {
  if (changingView) return;
  const c = map.getCenter();
  round.view = {center: [c.lat,c.lng], zoom: map.getZoom(), layer: currentLayer()};
  save();
}
function home() {
  const small = map.getSize().x < 550 || map.getSize().y < 480;
  map.fitBounds(bounds, {
    paddingTopLeft: small ? [8,48] : [18,66],
    paddingBottomRight: small ? [8,36] : [18,54], animate:false, reset:true
  });
  atHome = true;
}
function restoreView() {
  changingView = true;
  const view = round.view;
  const layer = view?.layer || '平面圖';
  for (const [name,overlay] of Object.entries(layers)) {
    if (layer !== name) overlay.remove();
  }
  layers[layer].addTo(map);
  $('map').classList.toggle('zones', layer === '分區圖');
  if (view) {
    map.setView(view.center, view.zoom, {animate:false,reset:true});
    atHome = false;
  } else home();
  changingView = false;
  if (!view) rememberView();
}
map.on('baselayerchange', e => {
  $('map').classList.toggle('zones', e.layer === zones);
  if (!changingView) {
    round.view.layer = e.name;
    save();
  }
});
map.on('moveend', () => {
  if (changingView) return;
  atHome = false;
  rememberView();
  renderPins();
});
$('home').onclick = () => {
  home();
  renderPins();
};
new ResizeObserver(() => {
  const size = map.getSize();
  if (size.x === $('map').clientWidth && size.y === $('map').clientHeight) return;
  changingView = true;
  map.invalidateSize({pan:false});
  if (atHome) home();
  else map.setView(round.view.center, round.view.zoom, {animate:false,reset:true});
  changingView = false;
  if (atHome) rememberView();
  renderPins();
}).observe($('map'));

function coordinate(n) {
  const fixed = n.toFixed(3);
  return Number(fixed) === n ? fixed : String(n);
}
function showPosition(p) {
  $('position').value = p ? 'X ' + coordinate(p.x) + ' · Y ' + coordinate(p.y) :
    creating ? '點選地圖放置巡點' : '點選地圖查看座標';
}
function clearCandidate() {
  candidate = null;
  dot?.remove();
  $('here').hidden = true;
  showPosition(creating ? draft : round.points.find(p => p.id === round.selectedId));
}
map.on('click', e => {
  const p = {x: +e.latlng.lng.toFixed(3), y: +e.latlng.lat.toFixed(3)};
  showPosition(p);
  if (creating) {
    placeDraft(p);
    return;
  }
  candidate = p;
  dot?.remove();
  dot = L.circleMarker([p.y,p.x], {
    interactive:false, radius:6, color:'#fff', weight:2,
    fillColor:'#006c5d', fillOpacity:1
  }).addTo(map);
  $('here').hidden = false;
});

$('map').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target === $('map') && creating) {
    e.preventDefault();
    const center = map.getCenter();
    placeDraft({x:+center.lng.toFixed(3),y:+center.lat.toFixed(3)});
    $('newRecord').querySelector('input').focus({preventScroll:true});
  }
});

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  svg.setAttribute('class','icon');
  svg.setAttribute('aria-hidden','true');
  use.setAttribute('href','#' + name);
  svg.append(use);
  return svg;
}
function number(n) { return String(n).padStart(2,'0'); }
function description(p,i) {
  return number(i+1) + ' ' + p.name + '，X ' + p.x + '，Y ' + p.y +
    (p.done ? '，已完成' : '，未完成');
}

// Place independent numbered badges around close coordinates, including identical ones.
// Leaders always point to the unmodified Leaflet latLng.
function badgeOffset(origin,occupied) {
  const size = map.getSize();
  let fallback, onscreen;
  for (let ring=0; ring<=4; ring++) {
    const radius = 31 + ring*43;
    const count = 8 + ring*8;
    for (let i=0; i<count; i++) {
      const angle = (i%2 ? Math.PI : 0) + Math.floor(i/2)*2*Math.PI/count;
      const dx = Math.round(Math.sin(angle)*radius), dy = -Math.round(Math.cos(angle)*radius);
      const x = origin.x+dx, y = origin.y+dy;
      if (occupied.some(q => Math.hypot(x-q.x,y-q.y)<42)) continue;
      const offset = {x,y,dx,dy};
      if (!fallback) fallback = offset;
      if (origin.x<0 || origin.x>size.x || origin.y<0 || origin.y>size.y) return offset;
      if (x<=21 || x>=size.x-21 || y<=21 || y>=size.y-21) continue;
      if (!onscreen) onscreen = offset;
      if (!(x<110 && y<76) && !(x<70 && y<160) && !(x>size.x-175 && y<76) &&
          !(x<217 && y>size.y-76)) return offset;
    }
  }
  return onscreen || fallback || {x:origin.x,y:origin.y-31,dx:0,dy:-31};
}
function renderPins() {
  pins.clearLayers();
  pinFor.clear();
  const occupied = [];
  const points = draft ? [...round.points,draft] : round.points;
  points.forEach((p,i) => {
    const pos = [p.y,p.x];
    const isDraft = p === draft;
    const selected = !creating && p.id === round.selectedId;
    const offset = badgeOffset(map.latLngToContainerPoint(pos),occupied);
    occupied.push(offset);
    const {dx,dy} = offset;
    const x = 16-dx, y = 16-dy;
    const body = document.createElement('div');
    body.innerHTML = '<svg class="leader" width="32" height="32" aria-hidden="true"><line x1="16" y1="16" x2="'+x+'" y2="'+y+'"/><circle cx="'+x+'" cy="'+y+'" r="4.5"/></svg>';
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = number(i+1);
    if (p.done) badge.append(icon('tick'));
    body.append(badge);
    const marker = L.marker(pos, {
      icon: L.divIcon({
        html:body, iconSize:[32,32], iconAnchor:[x,y],
        className:'pin' + (selected?' active':'') + (p.done?' done':'') + (isDraft?' draft':'')
      }),
      keyboard:!creating, interactive:!creating,
      title:description(p,i), riseOnHover:true
    }).addTo(pins);
    const el = marker.getElement();
    el.setAttribute('aria-label',description(p,i));
    if (!creating) {
      marker.on('click', () => showRecord(p,false));
      el.addEventListener('keydown',e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          showRecord(p,false);
          rowFor.get(p.id).querySelector('.open').focus({preventScroll:true});
        }
      });
    }
    pinFor.set(p.id,marker);
  });
}

function progress() {
  const total = round.points.length;
  const done = round.points.filter(p=>p.done).length;
  $('count').textContent = '完成 ' + done + ' / ' + total;
  $('progress').max = total || 1;
  $('progress').value = done;
}
function updateRow(p,i) {
  const row = rowFor.get(p.id);
  row.classList.toggle('active', p.id === round.selectedId);
  row.classList.toggle('done', p.done);
  row.querySelector('.name').textContent = p.name;
  row.querySelector('.xy').textContent = 'X ' + p.x + '  ·  Y ' + p.y;
  row.querySelector('.open').title = description(p,i);
  const check = row.querySelector('input[type=checkbox]');
  check.checked = p.done;
  check.setAttribute('aria-label',number(i+1)+' '+p.name+' 已完成');
  check.title = p.done ? '標成未完成' : '標記完成';
  const el = pinFor.get(p.id)?.getElement();
  if (el) {
    el.title = description(p,i);
    el.setAttribute('aria-label',el.title);
  }
}
function renderList() {
  progress();
  rowFor.clear();
  $('points').replaceChildren();
  $('empty').hidden = creating || round.points.length>0;
  round.points.forEach((p,i) => {
    const row = document.createElement('li');
    row.className = 'point';
    row.innerHTML = '<div class="pointHead"><button class="open" type="button"><span class="number"></span><span class="meta"><span class="name"></span><span class="xy"></span></span></button><label class="toggle"><input type="checkbox"></label></div>';
    rowFor.set(p.id,row);
    const open = row.querySelector('.open');
    open.querySelector('.number').textContent = number(i+1);
    open.append(icon('down'));
    open.setAttribute('aria-expanded',String(expandedId===p.id));
    open.onclick = () => expandedId === p.id ? collapse() : showRecord(p,true);
    const check = row.querySelector('input');
    check.onchange = () => {
      p.done = check.checked;
      updateRow(p,i);
      progress();
      renderPins();
      save();
    };
    updateRow(p,i);
    if (expandedId===p.id) row.append(fields(p,i));
    $('points').append(row);
  });
  renderUndo();
}
function reveal(p,top=false) {
  rowFor.get(p?.id)?.scrollIntoView({block:top?'start':'nearest'});
}
function validEditor() {
  const form = $('points').querySelector('form');
  return !form || form.reportValidity();
}
function collapse() {
  if (!validEditor()) return;
  const button = rowFor.get(expandedId)?.querySelector('.open');
  $('points').querySelector('form')?.remove();
  button?.setAttribute('aria-expanded','false');
  expandedId = null;
  save();
}
function showRecord(p,center) {
  if (creating || !validEditor()) return;
  const row = rowFor.get(p.id);
  if (expandedId !== p.id) {
    collapse();
    rowFor.get(round.selectedId)?.classList.remove('active');
    round.selectedId = expandedId = p.id;
    row.classList.add('active');
    row.querySelector('.open').setAttribute('aria-expanded','true');
    row.append(fields(p,round.points.indexOf(p)));
  }
  clearCandidate();
  if (center) map.setView([p.y,p.x],map.getZoom(),{animate:false,reset:true});
  reveal(p,row.offsetHeight > $('points').clientHeight);
  renderPins();
  save();
}
function fields(p,i) {
  const isNew = draft === p;
  const form = $('fields').content.firstElementChild.cloneNode(true);
  const f = form.elements;
  f.pointName.value = p.name;
  f.x.value = p.x;
  f.y.value = p.y;
  f.note.value = p.note;
  if (isNew) {
    form.querySelector('.remove').remove();
    f.done.checked = p.done;
    form.querySelector('.submit').textContent = '新增巡點';
    f.pointName.placeholder = '巡點名稱';
  } else {
    form.querySelector('.check').remove();
    form.querySelector('.remove').onclick = () => deletePoint(p);
    form.querySelector('.submit').textContent = '儲存';
  }
  form.oninput = e => {
    const el = e.target;
    if (el === f.note) p.note = el.value;
    if (el === f.pointName && el.value !== '') p.name = el.value;
    if (el === f.x || el === f.y) {
      if (!el.validity.valid) return;
      p[el.name] = el.valueAsNumber;
      clearCandidate();
      renderPins();
    }
    if (isNew) {
      if (el === f.done) {
        p.done = el.checked;
        renderPins();
      }
    } else {
      updateRow(p,i);
      save();
    }
  };
  form.onsubmit = e => {
    e.preventDefault();
    if (isNew) addPoint(p);
    else {
      collapse();
      if (!map.getBounds().contains([p.y,p.x])) map.setView([p.y,p.x],map.getZoom(),{animate:false,reset:true});
      reveal(p);
      rowFor.get(p.id).querySelector('.open').focus({preventScroll:true});
    }
  };
  return form;
}

function nextId() {
  let i = round.points.length + 1;
  const taken = new Set([...round.points,...removed.map(r=>r.p)].map(p=>p.id));
  while (taken.has('point-' + i)) i++;
  return 'point-' + i;
}
function createMode(on) {
  creating = on;
  $('creation').hidden = !on;
  $('listHeader').hidden = $('points').hidden = on;
  $('empty').hidden = on || round.points.length>0;
  $('map').classList.toggle('placing',on);
  $('import').disabled = $('export').disabled = on;
  $('guide').hidden = !on;
  $('newRecord').replaceChildren();
  draft = null;
  renderUndo();
  clearCandidate();
  renderPins();
}
function startNew(pos) {
  if (!validEditor()) return;
  collapse();
  createMode(true);
  if (pos) placeDraft(pos);
  else {
    $('map').focus({preventScroll:true});
    $('guide').textContent = $('map').matches(':focus-visible') ?
      '點選地圖，或用方向鍵平移後按 Enter 選取中心點。' : '請在地圖上點選巡點位置。';
  }
}
function placeDraft(pos) {
  if (draft) {
    Object.assign(draft,pos);
    const f = $('newRecord').querySelector('form').elements;
    f.x.value = pos.x;
    f.y.value = pos.y;
  } else {
    draft = {id:nextId(),name:'',x:pos.x,y:pos.y,note:'',done:false};
    $('guide').hidden = true;
    $('newRecord').append(fields(draft,round.points.length));
    if (matchMedia('(pointer:fine)').matches)
      $('newRecord').querySelector('input').focus({preventScroll:true});
  }
  renderPins();
  showPosition(pos);
}
function addPoint(p) {
  round.points.push(p);
  round.selectedId = p.id;
  createMode(false);
  renderList();
  if (!map.getBounds().contains([p.y,p.x])) map.setView([p.y,p.x],map.getZoom(),{animate:false,reset:true});
  save();
  reveal(p);
}
$('add').onclick = () => startNew(candidate);
$('here').onclick = () => startNew(candidate);
$('cancel').onclick = () => createMode(false);

function renderUndo() {
  const last = removed.at(-1);
  $('undoBar').hidden = !last || creating;
  $('deleted').textContent = last ? '已刪除「'+last.p.name+'」' : '';
}
function deletePoint(p) {
  const index = round.points.indexOf(p);
  removed.push({p,index});
  round.points.splice(index,1);
  expandedId = round.selectedId = null;
  clearCandidate();
  renderList();
  renderPins();
  save();
  $('undo').focus({preventScroll:true});
}
$('undo').onclick = () => {
  if (!validEditor()) return;
  const {p,index} = removed.pop();
  round.points.splice(index,0,p);
  round.selectedId = p.id;
  expandedId = null;
  clearCandidate();
  renderList();
  renderPins();
  save();
  reveal(p);
};
$('dismiss').onclick = () => {
  removed = [];
  renderUndo();
  save();
};

function toggleMenu(open) {
  $('menu').hidden = !open;
  $('export').setAttribute('aria-expanded',String(open));
}
$('export').onclick = () => {
  if (validEditor()) toggleMenu($('menu').hidden);
};
document.addEventListener('click',e => {
  if (!e.target.closest('.exports')) toggleMenu(false);
});
document.addEventListener('keydown',e => {
  if (e.key !== 'Escape' || e.isComposing || $('confirm').open) return;
  if (!$('menu').hidden) {
    toggleMenu(false);
    $('export').focus();
  } else if (creating) createMode(false);
  else if (candidate) clearCandidate();
  else if (expandedId !== null) collapse();
});
function download(extension,content,type) {
  const url = URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = '海風展館-' + (extension === 'json' ? '巡點交接' : '巡點表') + '.' + extension;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  toggleMenu(false);
  $('export').focus();
}
$('json').onclick = () => download('json',JSON.stringify(round,null,2),'application/json');
function csvCell(value) {
  const s = String(value);
  return /["\r\n,]/.test(s) ? '"' + s.replaceAll('"','""') + '"' : s;
}
$('csv').onclick = () => {
  const keys = ['id','name','x','y','note','done'];
  const rows = round.points.map(p => keys.map(k=>csvCell(p[k])).join(','));
  download('csv',[keys.join(','),...rows].join('\r\n')+'\r\n','text/csv');
};
function promptImport(title,message,confirm) {
  const dialog = $('confirm');
  $('dialogTitle').textContent = title;
  $('message').textContent = message;
  $('continue').hidden = !confirm;
  $('back').textContent = confirm ? '取消' : '關閉';
  return new Promise(resolve => {
    dialog.returnValue = '';
    dialog.onclose = () => resolve(dialog.returnValue==='ok');
    dialog.showModal();
  });
}
$('import').onclick = () => {
  if (validEditor()) $('fileInput').click();
};
$('fileInput').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  let data;
  try {
    data = JSON.parse((await file.text()).replace(/^\uFEFF/,''));
    if (!validRound(data)) throw new Error();
  } catch {
    await promptImport('無法匯入','請選擇海風展館的巡點交接檔（JSON），並確認巡點編號、座標和地圖視角正確。',false);
    return;
  }
  if ((round.points.length || removed.length) &&
      !await promptImport('匯入交接檔？','檔案裡有 '+data.points.length+' 個巡點，將取代本機的 '+round.points.length+' 個巡點與刪除記錄。',true)) return;
  round = data;
  removed = [];
  expandedId = null;
  restoreView();
  clearCandidate();
  renderList();
  renderPins();
  $('points').scrollTop = 0;
  reveal(round.points.find(p=>p.id===round.selectedId));
  save();
};

restoreView();
clearCandidate();
renderList();
renderPins();
reveal(round.points.find(p=>p.id===round.selectedId));
save();
