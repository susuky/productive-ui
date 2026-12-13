'use strict';

const $ = id => document.getElementById(id);
const fmt = 'map-rounds/v1';
const venue = '海風展館';
const key = fmt + ':' + location.pathname.replace(/index\.html$/, '');
const bounds = [[0,0],[600,900]];
const position = $('position');
const editor = $('editor');
const fields = ['name','x','y','note','done'];
const short = matchMedia('(max-width:760px)');
const serial = i => String(i+1).padStart(2,'0');
const xy = (x,y) => 'X ' + x + ' · Y ' + y;
const inPlan = ({x,y}) => Number.isFinite(x) && Number.isFinite(y) &&
  x >= 0 && x <= 900 && y >= 0 && y <= 600;
const point = id => work.points.find(p => p.id === id);
const count = points => points.filter(p => p.done).length + ' / ' + points.length + ' 已完成';
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};
const numberValue = str => /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(str.trim()) ? Number(str) : NaN;
const displayNumber = n => String(Number(n.toFixed(6)));

function readRound(value) {
  if (!value || value.format !== fmt || value.venue !== venue || !Array.isArray(value.points))
    throw Error('請選取海風展館的 map-rounds/v1 交接檔。');
  const ids = new Set();
  for (const [i,p] of value.points.entries()) {
    const prefix = '第 ' + (i+1) + ' 個巡點';
    if (!p || !((typeof p.id === 'string' && p.id.trim()) || Number.isSafeInteger(p.id)))
      throw Error(prefix + '的 ID 不完整。');
    if (ids.has(p.id)) throw Error(prefix + '的 ID 和先前的巡點重複。');
    ids.add(p.id);
    if (typeof p.name !== 'string' || !p.name.trim() || typeof p.note !== 'string' || typeof p.done !== 'boolean')
      throw Error(prefix + '的名稱、備註或完成狀態有誤。');
    if (!inPlan(p)) throw Error(prefix + '的座標應為 X 0–900、Y 0–600 之間的數值。');
  }
  if (value.selectedId !== null && !ids.has(value.selectedId))
    throw Error('交接檔選取的 ID 不在巡點清單內。');
  const v = value.view;
  if (!v || !Array.isArray(v.center) || v.center.length !== 2 || !v.center.every(Number.isFinite) ||
      !Number.isFinite(v.zoom) || v.zoom < -2 || v.zoom > 4 || !['平面圖','分區圖'].includes(v.layer))
    throw Error('請檢查交接檔的地圖中心、縮放值與圖層。');
  return value;
}

let work = {format:fmt,venue,points:[],selectedId:null,view:null};
let removed = [], editing = false, editingId = null, baseline = null;
let picking = false, cursor = null, folded = false, fitting = false;
let local, readError;
try {
  local = JSON.parse(localStorage.getItem(key));
  if (local) {
    work = readRound(local.work);
    removed = local.removed || [];
    folded = !!local.folded;
  }
} catch(e) {
  local = null;
  readError = true;
}
function store() {
  try {
    const draft = editing ? {id:editingId,values:getValues()} : null;
    localStorage.setItem(key,JSON.stringify({work,removed,draft,folded}));
    $('storage').hidden = true;
    const label = dirty() ? '草稿已存於本機' : '已儲存於本機';
    if ($('saveState').textContent !== label) $('saveState').textContent = label;
  } catch(e) {
    $('saveState').textContent = '';
    $('storage').hidden = false;
  }
}
$('retry').onclick = store;

// Retain the native map, projection, attribution and both image layers.
const map = L.map('map',{
  crs:L.CRS.Simple, minZoom:-2, maxZoom:4, keyboard:true, zoomSnap:0,
  trackResize:false, zoomControl:false, zoomAnimation:false
});
window.venueMap = map;
const plan = L.imageOverlay('floor.svg',bounds,{alt:'海風展館平面圖'});
const zones = L.imageOverlay('zones.svg',bounds,{alt:'海風展館分區圖'});
const layers = {'平面圖':plan,'分區圖':zones};
layers[work.view?.layer || '平面圖'].addTo(map);
L.control.zoom({zoomInTitle:'放大',zoomOutTitle:'縮小'}).addTo(map);
L.control.layers(layers,null,{collapsed:false}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');

let ready = false;
const view = () => {
  const center = map.getCenter();
  return {center:[center.lat,center.lng],zoom:map.getZoom(),layer:map.hasLayer(zones)?'分區圖':'平面圖'};
};
function refreshView() {
  $('map').classList.toggle('zones',map.hasLayer(zones));
  if (!ready) return;
  work.view = view();
  store();
  layoutPins();
  if (picking) readPosition();
}
function fit() {
  const narrow = map.getSize().x < 600;
  const low = map.getSize().y < 320;
  map.fitBounds(bounds,{
    paddingTopLeft:[narrow?5:18,low?30:54],
    paddingBottomRight:[narrow?5:18,low?30:54],animate:false
  });
  fitting = true;
}
function applyView() {
  ready = false;
  map.invalidateSize({pan:false});
  if (work.view) {
    fitting = false;
    const current = map.hasLayer(zones)?zones:plan;
    const next = layers[work.view.layer];
    if (current !== next) { map.removeLayer(current); map.addLayer(next); }
    map.setView(work.view.center,work.view.zoom,{animate:false,reset:true});
  } else fit();
  ready = true;
  refreshView();
  renderPins();
}
function resizeMap() {
  const size = map.getSize(), node = $('map');
  if (!node.clientWidth || !node.clientHeight ||
      (node.clientWidth === size.x && node.clientHeight === size.y)) return;
  const {center,zoom} = work.view;
  ready = false;
  map.invalidateSize({pan:false});
  if (fitting) fit();
  else map.setView(center,zoom,{animate:false,reset:true});
  ready = true;
  refreshView();
}
function reveal(p) {
  if (!p || !$('map').clientHeight) return;
  const loc = [p.y,p.x], pos = map.latLngToContainerPoint(loc), size = map.getSize();
  if (pos.x < 35 || pos.x > size.x-35 || pos.y < 74 || pos.y > size.y-57) {
    fitting = false;
    map.setView(loc,map.getZoom(),{animate:false,reset:true});
  }
}
map.on('movestart zoomstart',()=>{if (ready) fitting = false;});
map.on('moveend baselayerchange',refreshView);
$('home').onclick = () => { fit(); fitting = true; refreshView(); };

// A stem links each numbered badge to its exact point. Keep neighboring
// badges apart in screen space without changing their geographic coordinates.
const pins = new Map();
const candidateOffsets = [[0,-33],[-36,-28],[36,-28],[0,34],[-37,24],[37,24],[-42,0],[42,0],[-44,18],[44,18],[-44,9],[44,9],[-30,28],[30,28]];
for (let r=64;r<=200;r+=46)
  for (let a=0;a<12;a++) candidateOffsets.push([Math.round(r*Math.sin(a*Math.PI/6)),-Math.round(r*Math.cos(a*Math.PI/6))]);

function layoutPins() {
  if (!ready || !pins.size) return;
  const frame = $('map').getBoundingClientRect();
  const obstacles = [...document.querySelectorAll('.leaflet-control-zoom,.leaflet-control-layers,.leaflet-control-attribution,#mapTools,#readout')].map(n=>n.getBoundingClientRect());
  const occupied = [];
  const edge = pin => {
    const pt = map.latLngToContainerPoint(pin.marker.getLatLng());
    return Math.min(pt.x,pt.y,frame.width-pt.x,frame.height-pt.y);
  };
  for (const pin of [...pins.values()].sort((a,b)=>edge(a)-edge(b))) {
    const node = pin.marker.getElement();
    if (!node) continue;
    const at = map.latLngToContainerPoint(pin.marker.getLatLng());
    let dx=0,dy=-33;
    if (at.x>=0 && at.y>=0 && at.x<=frame.width && at.y<=frame.height) {
      let best = Infinity;
      const offsets = frame.height<180
        ? [[-48,frame.height-44-at.y],[48,frame.height-44-at.y],...candidateOffsets]
        : candidateOffsets;
      for (const [x,y] of offsets) {
        const cx = at.x+x, cy = at.y+y;
        if (cx<24 || cy<24 || cx>frame.width-24 || cy>frame.height-24) continue;
        const blocked = obstacles.some(rect=>rect.width && cx+frame.left>=rect.left-26 &&
          cx+frame.left<=rect.right+26 && cy+frame.top>=rect.top-26 && cy+frame.top<=rect.bottom+26);
        const overlap = occupied.some(([px,py])=>Math.abs(px-cx)<49 && Math.abs(py-cy)<49);
        const score = Math.hypot(x,y)+(blocked?240:0)+(overlap?450:0);
        if (score<best) {best=score; dx=x; dy=y;}
        if (score===33) break;
      }
      occupied.push([at.x+dx,at.y+dy]);
    }
    node.style.marginLeft = (dx-22)+'px';
    node.style.marginTop = (dy-22)+'px';
    node.style.setProperty('--length',Math.hypot(dx,dy)+'px');
    node.style.setProperty('--angle',Math.atan2(-dy,-dx)+'rad');
  }
}
function renderPins() {
  if (!ready) return;
  const live = new Set();
  const create = (p, i) => {
    live.add(p.id);
    let pin = pins.get(p.id);
    const isNew = p.id === null;
    if (!pin) {
      const face = L.divIcon({className:'map-pin',iconSize:[44,44],
        html:'<i class="stem"></i><span class="badge"></span>'});
      const marker = L.marker([p.y,p.x],{icon:face,keyboard:true,autoPanOnFocus:false}).addTo(map);
      marker.on('dblclick',e=>L.DomEvent.stop(e.originalEvent));
      marker.on('click',e=>{
        if (picking) return;
        if (p.id===null) $('name').focus();
        else openPoint(p.id,e.originalEvent?.detail===0);
      });
      pin = {marker};
      pins.set(p.id,pin);
      const node = marker.getElement();
      node.onkeydown = e=>{
        if (e.key===' ' || e.key==='Enter') {
          e.preventDefault();e.stopPropagation();
          if (p.id===null) $('name').focus();
          else openPoint(p.id,true);
        }
      };
    }
    const current = isNew || (work.selectedId===p.id && !(editing && editingId===null));
    const node = pin.marker.getElement();
    pin.marker.setLatLng([p.y,p.x]).setZIndexOffset(current ? 1000 : 0);
    node.querySelector('.badge').textContent = isNew ? '+' : serial(i);
    node.classList.toggle('current',current);
    node.classList.toggle('new',isNew);
    node.classList.toggle('finished',p.done);
    node.setAttribute('aria-pressed',String(current));
    node.title = isNew ? '新增巡點' : serial(i)+' '+p.name+' · '+(p.done?'已完成':'待巡')+' · '+xy(p.x,p.y);
    node.setAttribute('aria-label',node.title);
    // All records are also keyboard accessible through the list.
    node.tabIndex = current ? 0 : -1;
  };
  work.points.forEach(create);
  if (editing) {
    const draft = draftPoint();
    if (inPlan(draft)) {
      if (editingId===null) create(draft);
      else pins.get(editingId).marker.setLatLng([draft.y,draft.x]);
    }
  }
  for (const [id,pin] of pins) if (!live.has(id)) {map.removeLayer(pin.marker);pins.delete(id);}
  layoutPins();
}

function readPosition() {
  $('map').classList.toggle('picking',picking);
  $('target').hidden = !picking;
  $('here').hidden = !(picking || cursor && inPlan(cursor));
  $('stop').hidden = !cursor && !picking;
  if (picking) {
    position.value = '點選巡點位置';
    $('here').textContent = '使用中心';
  } else {
    $('here').textContent = '在此新增';
    position.value = cursor ? xy(cursor.x.toFixed(3),cursor.y.toFixed(3)) +
      (inPlan(cursor)?'':' · 圖外') : '點選地圖查看座標';
  }
  layoutPins();
}
function resetCursor() {cursor=null;picking=false;readPosition();}
map.on('click',e=>{
  const {lat,lng}=e.latlng;
  cursor = {x:lng,y:lat};
  if (picking && inPlan(cursor)) startNew(cursor,false);
  else {
    picking=false;
    readPosition();
  }
});
$('stop').onclick = ()=>{resetCursor();$('map').focus();};
$('here').onclick = ()=>{
  const {lat,lng}=map.getCenter();
  const p = picking ? {x:lng,y:lat}:cursor;
  if (!inPlan(p)) {
    fit();fitting=true;
    position.value = '請點選圖內位置';
  } else leave(()=>startNew(p,true));
};
$('add').onclick = ()=>leave(()=>{
  if (cursor && inPlan(cursor)) {startNew(cursor,true);return;}
  if (editing) closeEditor();
  picking=true;
  cursor=null;
  readPosition();
  $('map').focus();
});
$('map').addEventListener('keydown',e=>{
  if (picking && e.target===$('map') && e.key==='Enter') {
    e.preventDefault();$('here').click();
  }
});

// The saved round is independent of the open form. Keep draft text verbatim
// across a reload, and settle it explicitly before changing records or sharing.
function getValues() {
  return {name:$('name').value,x:$('x').value,y:$('y').value,
    note:$('note').value,done:$('done').checked};
}
function setValues(p) {
  for (const id of fields) {
    if (id==='done') $(id).checked=p.done;
    else $(id).value=p[id];
  }
}
function dirty() {
  if (!editing) return false;
  const now=getValues();
  return fields.some(k=>now[k]!==baseline[k]);
}
function draftPoint() {
  const v = getValues(), old=point(editingId);
  return {...old,id:editingId,...v,x:numberValue(v.x),y:numberValue(v.y),
    name:old && v.name===baseline.name?old.name:v.name,
    note:old && v.note===baseline.note?old.note:v.note};
}
function clearError() {
  $('editError').hidden = true;
  for (const id of fields) $(id).removeAttribute('aria-invalid');
}
function problem(id,message) {
  $('editError').textContent=message;
  $('editError').hidden=false;
  $(id).setAttribute('aria-invalid','true');
  $(id).setAttribute('aria-describedby','editError');
  $(id).focus();
  $(id).scrollIntoView({block:'nearest'});
  return false;
}
function prepareForm(id,raw) {
  editing=true; editingId=id; folded=false;
  const i = work.points.findIndex(p=>p.id===id);
  const isNew = id===null;
  if (isNew) setValues({name:'',x:raw.x,y:raw.y,note:'',done:false});
  else setValues(point(id));
  baseline=getValues();
  if (raw) setValues(raw);
  clearError();
  const title = $('editTitle');
  if (isNew) title.textContent='新增巡點';
  else title.replaceChildren(el('span','serial',serial(i)),document.createTextNode('編輯巡點'));
  title.classList.toggle('finished',!isNew && point(id).done);
  $('remove').hidden=isNew;
  $('abort').hidden=!isNew;
  editor.hidden=false;
  editor.querySelector('.fields').scrollTop=0;
}
function startNew(p,focus) {
  resetCursor();
  prepareForm(null,{name:'',x:displayNumber(p.x),y:displayNumber(p.y),note:'',done:false});
  redraw();
  reveal(p);
  store();
  if (focus || !short.matches) $('name').focus();
}
function openPoint(id,focus=false) {
  if (editing && editingId===id) {
    resetCursor();
    reveal(point(id));
    if (focus) $('name').focus();
    return;
  }
  leave(()=>{
    resetCursor();
    work.selectedId=id;
    prepareForm(id);
    redraw();
    focusRow(id,false);
    reveal(point(id));
    store();
    if (focus || !short.matches) $('name').focus();
  });
}
function focusRow(id,focus) {
  const row = rowById.get(id);
  if (!row || editing && short.matches || folded) return;
  row.scrollIntoView({block:'nearest'});
  if (focus) row.querySelector('.record').focus({preventScroll:true});
}
function closeEditor(focus=false) {
  editing=false;editingId=null;baseline=null;
  editor.hidden=true;
  redraw();
  if (work.selectedId!==null) focusRow(work.selectedId,focus);
  else if (focus) $('add').focus();
  store();
}
function commit(focus=true) {
  const p=draftPoint();
  clearError();
  if (!p.name.trim()) return problem('name','請輸入巡點名稱。');
  if (!Number.isFinite(p.x) || p.x<0 || p.x>900) return problem('x','X 請填入 0 到 900 之間的數字。');
  if (!Number.isFinite(p.y) || p.y<0 || p.y>600) return problem('y','Y 請填入 0 到 600 之間的數字。');
  if (editingId===null) {
    let n=work.points.length+1;
    while (point('point-'+n) || removed.some(r=>r.p.id==='point-'+n)) n++;
    p.id='point-'+n;
    work.points.push(p);
  } else {
    work.points[work.points.findIndex(v=>v.id===editingId)] = p;
  }
  const moved = p.x!==numberValue(baseline.x) || p.y!==numberValue(baseline.y) || editingId===null;
  work.selectedId=p.id;
  closeEditor(focus);
  if (moved) reveal(p);
  $('notice').textContent=p.name+' 已儲存';
  return true;
}
function leave(next) {
  if (!dirty()) {next();return;}
  dialog('儲存這次編輯？','「'+($('name').value.trim()||'新增巡點')+'」有未儲存的變更。',[
    ['放棄變更',()=>{closeEditor();next();},'danger'],
    ['繼續編輯',()=>{}],
    ['儲存並繼續',()=>{if (commit(false)) next();},'primary']
  ]);
}
editor.oninput=()=>{
  clearError();
  store();
  renderPins();
};
editor.onsubmit=e=>{e.preventDefault();commit();};
editor.onkeydown=e=>{
  if (e.key==='Enter' && e.isComposing) e.stopPropagation();
  if (e.key==='Enter' && (e.ctrlKey||e.metaKey) && !e.isComposing) {
    e.preventDefault();editor.requestSubmit();
  }
};
$('abort').onclick=$('cancel').onclick=()=>{
  if (dirty()) dialog('取消編輯？','放棄這次填寫的內容？',[
    ['繼續編輯',()=>{}],['放棄變更',()=>closeEditor(true),'danger']
  ]);
  else closeEditor(true);
};
$('remove').onclick=()=>{
  const id=editingId;
  leave(()=>{
    const index=work.points.findIndex(p=>p.id===id);
    const [p]=work.points.splice(index,1);
    removed.push({p,index});
    work.selectedId=work.points[index]?.id ?? work.points[index-1]?.id ?? null;
    closeEditor();
    $('undo').focus();
    $('notice').textContent=p.name+' 已刪除，可按復原';
  });
};
$('undo').onclick=()=>leave(()=>{
  const {p,index}=removed.pop();
  work.points.splice(index,0,p);
  work.selectedId=p.id;
  closeEditor(true);
  reveal(p);
  $('notice').textContent='已復原 '+p.name;
});
document.addEventListener('keydown',e=>{
  if (e.key!=='Escape' || e.isComposing || $('dialog').open) return;
  if (picking || cursor) $('stop').click();
  else if (editing) $('cancel').click();
});
const rowById = new Map();
function renderList() {
  const list=$('list'), scroll=list.scrollTop;
  rowById.clear();
  const frag = document.createDocumentFragment();
  work.points.forEach((p,i)=>{
    const row=el('li');
    row.classList.toggle('finished',p.done);
    const current=p.id===work.selectedId;
    row.classList.toggle('current',current);
    const record=el('button','record');
    if (current) record.setAttribute('aria-current','true');
    const info=el('span','info');
    info.append(el('span','title',p.name));
    if (p.note) info.append(el('span','sub',p.note));
    info.append(el('span','xy',xy(p.x,p.y)));
    record.append(el('span','serial',serial(i)),info);
    record.onclick=e=>openPoint(p.id,e.detail===0);
    const toggle=el('button','toggle');
    toggle.innerHTML='<svg class="icon"><use href="#check"/></svg>';
    toggle.setAttribute('aria-pressed',String(p.done));
    toggle.title=(p.done?'取消完成':'標記完成')+' · '+serial(i)+' '+p.name;
    toggle.setAttribute('aria-label',toggle.title);
    toggle.onclick=e=>{
      const keyboard=e.detail===0;
      const change=()=>{
        const saved=point(p.id);
        saved.done=!saved.done;
        if (editing && editingId===p.id) {
          $('done').checked=saved.done;baseline.done=saved.done;
          $('editTitle').classList.toggle('finished',saved.done);
        }
        redraw();store();
        if (keyboard) rowById.get(p.id).querySelector('.toggle').focus({preventScroll:true});
        $('notice').textContent=saved.name+(saved.done?' 已完成':' 已改為待巡');
      };
      change();
    };
    row.append(record,toggle);frag.append(row);rowById.set(p.id,row);
  });
  list.replaceChildren(frag);list.scrollTop=scroll;
  $('count').textContent = count(work.points);
  const pct=work.points.length?100*work.points.filter(p=>p.done).length/work.points.length:0;
  $('ring').style.setProperty('--ratio',pct+'%');
  const last=removed.at(-1);
  $('undoArea').hidden=!last;
  if (last) {
    $('deleted').textContent='已刪除 '+serial(last.index)+' '+last.p.name;
    $('undo').title='復原 '+last.p.name+' · '+xy(last.p.x,last.p.y);
  }
}
function redraw() {
  const active=work.points.length || removed.length || editing;
  $('panel').hidden=folded || !active;
  $('expand').hidden=!active || !folded;
  renderList();
  if (ready) {
    resizeMap();
    renderPins();
  }
}
$('collapse').onclick=()=>{
  folded=true;redraw();store();$('expand').focus();
};
$('expand').onclick=()=>{
  folded=false;redraw();store();focusRow(work.selectedId,false);$('collapse').focus();
};
short.addEventListener('change',()=>{
  resizeMap();
  if (editing && inPlan(draftPoint())) reveal(draftPoint());
  else focusRow(work.selectedId,false);
});

// Portable files are deliberately limited to the documented complete round.
// The undo stack and an uncommitted draft stay with this local workspace.
function dialog(title,text,choices,cls='') {
  const modal=$('dialog');
  $('dialogTitle').textContent=title;
  $('dialogText').textContent=text;
  $('choices').className=cls;
  $('choices').replaceChildren(...choices.map(([label,action,style])=>{
    const b=el('button',style,label);
    b.onclick=()=>{modal.close();action();};
    return b;
  }));
  modal.showModal();
}
$('dismiss').onclick=()=>$('dialog').close();
function download(ext,data,mime) {
  const url=URL.createObjectURL(new Blob([data],{type:mime+';charset=utf-8'}));
  const a=el('a');
  a.download=venue+'-巡點.'+ext;a.href=url;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function exportCSV() {
  const cols=['id','name','x','y','note','done'];
  const cell=value=>{
    const s=String(value);
    return /[,"\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
  };
  const rows = work.points.map(p=>cols.map(k=>cell(p[k])).join(','));
  download('csv',[cols.join(','),...rows].join('\r\n')+'\r\n','text/csv');
}
$('export').onclick=()=>leave(()=>{
  dialog('匯出巡點',count(work.points)+'。交接檔包含全部巡點、選取位置與地圖視角。',[
    ['匯出交接檔 JSON',()=>download('json',JSON.stringify(work,null,2),'application/json'),'primary'],
    ['匯出全部巡點 CSV',exportCSV]
  ],'downloads');
});
function acceptImport(round) {
  ready=false;
  work=round;
  removed=[];folded=false;editing=false;editingId=null;editor.hidden=true;
  resetCursor();
  if (work.selectedId!==null) prepareForm(work.selectedId);
  redraw();
  applyView();
  focusRow(work.selectedId,false);
  if (!short.matches && editing) $('name').focus();
  $('notice').textContent='已匯入 '+work.points.length+' 個巡點';
}
$('import').onclick=()=>$('file').click();
$('file').onchange=async()=>{
  const file=$('file').files[0];
  if (!file) return;
  $('file').value='';
  try {
    const round=readRound(JSON.parse(await file.text()));
    if (work.points.length || removed.length || editing) {
      const detail='「'+file.name+'」'+count(round.points)+'。匯入將取代本機 '+work.points.length+' 個巡點、草稿與復原記錄。';
      dialog('匯入交接檔？',detail,[
        ['取消',()=>{}],['取代並匯入',()=>acceptImport(round),'primary']
      ]);
    } else acceptImport(round);
  } catch(e) {
    const msg=e instanceof SyntaxError ? 'JSON 格式有誤，請選取完整的交接檔。' : e.message;
    dialog('無法匯入',msg+' 本機資料已保留。',[
      ['取消',()=>{}],['重新選擇',()=>$('file').click(),'primary']
    ]);
  }
};

if (local?.draft) prepareForm(local.draft.id,local.draft.values);
redraw();
applyView();
focusRow(work.selectedId,false);
new ResizeObserver(resizeMap).observe($('map'));
if (readError) $('storage').hidden=false;
