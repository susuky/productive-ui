'use strict';
const $ = s => document.querySelector(s);
const bounds = [[0,0],[600,900]];
const layers = {'平面圖':L.imageOverlay('floor.svg',bounds), '分區圖':L.imageOverlay('zones.svg',bounds)};
const map = L.map('map', {
  crs:L.CRS.Simple, minZoom:-2, maxZoom:4, keyboard:true, zoomSnap:0, trackResize:false,
  zoomAnimation:!matchMedia('(prefers-reduced-motion: reduce)').matches
});
window.venueMap = map;
const key = 'map-rounds/v1:' + location.pathname.replace(/index\.html$/, '');
const fresh = () => ({
  format:'map-rounds/v1', venue:'海風展館', points:[], selectedId:null,
  view:{center:[300,450],zoom:0,layer:'平面圖'}
});
let work = fresh(), draft = null, trash = [], fit = true;
let active = false, restoring = false, starting = true;
let failed = false;
const markers = new Map();
const preview = Symbol('preview');
const small = matchMedia('(max-width:730px)');
const inPlan = (x,y) => Number.isFinite(x) && Number.isFinite(y) && x>=0 && x<=900 && y>=0 && y<=600;
const pointFor = id => work.points.find(item => item.id === id);
const ordinal = i => String(i + 1).padStart(2,'0');
const coords = p => 'X ' + p.x + '  ·  Y ' + p.y;
const itemLabel = (p,i) => ordinal(i) + ' ' + p.name + '，' + coords(p);
const say = text => { $('#spoken').textContent = text; };
function message(text='') {
  $('#message').textContent = text;
  $('#message').hidden = !text;
}
function savedStatus(){
  $('#saved span').textContent = draft && changed() ? '草稿已存於本機' : '已儲存於本機';
}
function saveLocal(){
  if (starting || restoring) return;
  try {
    localStorage.setItem(key,JSON.stringify({work,trash,fit,draft,active}));
    failed = false;
    $('#failure').hidden = true;
    $('#saved').hidden = false;
    savedStatus();
  } catch {
    failed = true;
    $('#saved').hidden = true;
    const notice = $('#failure');
    notice.hidden = false;
    const retry = document.createElement('button');
    retry.textContent = '重試儲存';
    retry.onclick = saveLocal;
    notice.replaceChildren('未能儲存至本機，請重試或匯出交接檔。',retry);
  }
}
function readLocal() {
  const cached = JSON.parse(localStorage.getItem(key));
  if (!cached) return;
  ({work,trash,fit,draft,active} = cached);
}
function updateView() {
  if (restoring) return;
  const center = map.getCenter();
  work.view.center = [center.lat,center.lng];
  work.view.zoom = map.getZoom();
  saveLocal();
}
function home(){
  restoring = true;
  map.fitBounds(bounds,{animate:false,padding:small.matches?[1,2]:[4,4]});
  restoring = false;
  fit = true;
  updateView(); placeMarkers();
}
function restoreView(){
  restoring = true;
  for(const [name,layer] of Object.entries(layers)) {
    if(name !== work.view.layer && map.hasLayer(layer)) map.removeLayer(layer);
  }
  layers[work.view.layer].addTo(map);
  map.setView(work.view.center,work.view.zoom,{animate:false,reset:true});
  restoring = false;
  if (fit) home();
}
try { readLocal(); } catch { message('本機記錄無法開啟，請匯入交接檔。'); }
layers[work.view.layer].addTo(map);
const switcher = L.control.layers(layers,null,{collapsed:false}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');
$('#layers').append(switcher.getContainer());
$('#credits').append(map.attributionControl.getContainer());
$('#zoom').append(map.zoomControl.getContainer());
for(const [sel,text] of [['in','放大'],['out','縮小']]){
  const button = $('.leaflet-control-zoom-'+sel);
  button.title = text;
  button.setAttribute('aria-label',text);
}
$('#home').onclick = home;
map.on('baselayerchange',e=>{
  if (restoring) return;
  work.view.layer = e.name;
  saveLocal();
});
map.on('moveend',()=>{
  if (restoring) return;
  fit = false;
  updateView();
  placeMarkers();
});
map.on('click',e=>atLocation(e.latlng));
$('#map').addEventListener('keydown',e=>{
  if(e.target === $('#map') && e.key==='Enter') {
    e.preventDefault(); atLocation(map.getCenter(),true);
  }
});
function readPosition(x,y){
  $('#position').value = 'X '+Number(x).toFixed(3)+' · Y '+Number(y).toFixed(3);
}
function inside(p,pad=0) {
  const q = map.latLngToContainerPoint([p.y,p.x]), size = map.getSize();
  return q.x>=pad && q.y>=pad && q.x<=size.x-pad && q.y<=size.y-pad;
}
function reveal(p) {
  if (!inside(p,20)) {
    map.panTo([p.y,p.x],{animate:false});
  }
}
function atLocation(pos,keyboard=false) {
  readPosition(pos.lng,pos.lat);
  if(!inPlan(pos.lng,pos.lat)) return message('請在圖面範圍內選擇新增位置。');
  const x = +pos.lng.toFixed(6), y = +pos.lat.toFixed(6);
  if(draft && draft.id === null) {
    draft.x = String(x); draft.y = String(y);
    const fields = $('#editor').elements;
    fields.x.value = draft.x; fields.y.value = draft.y;
    message(); $('#invalid').hidden = true;
    saveLocal(); placeMarkers();
    if(keyboard) fields.name.focus();
    return;
  }
  if (!canLeave()) return;
  startEditor({id:null,name:'',note:'',x,y,done:false},keyboard);
}
$('#add').onclick = () => {
  if(draft?.id === null) {
    bringEditor();
    $('#editor').elements.name.focus();
    return;
  }
  const loc = map.getCenter();
  atLocation(inPlan(loc.lng,loc.lat) ? loc : L.latLng(300,450),true);
};

// Offsets belong only to the painted number. Every marker retains its exact LatLng.
function labelPlaces(size,gap) {
  const occupied = [];
  return (pos,twin) => {
    const candidates = twin ? [[-gap*.64,-gap*.77],[gap*.64,-gap*.77],[-gap*.64,gap*.77],[gap*.64,gap*.77]] : [];
    for(let r=1; r<=5; r++){
      const count = 4*(r+1);
      for(let j=0; j<count; j++){
        const angle = j*2*Math.PI/count;
        candidates.push([Math.sin(angle)*r*gap,-Math.cos(angle)*r*gap]);
      }
    }
    const valid = ([dx,dy]) => {
      const x = pos.x+dx, y = pos.y+dy, edge = gap/2+1;
      return x>=edge && y>=edge && x<=size.x-edge && y<=size.y-edge &&
        occupied.every(pt=>Math.hypot(pt.x-x,pt.y-y)>=gap);
    };
    const [dx,dy] = candidates.find(valid) || [0,-gap];
    occupied.push({x:pos.x+dx,y:pos.y+dy});
    return [Math.round(dx),Math.round(dy)];
  };
}
function previewPoint(){
  if (!draft || draft.x==='' || draft.y==='' || !inPlan(+draft.x,+draft.y)) return;
  return {...draft,x:+draft.x,y:+draft.y};
}
function placeMarkers(){
  const size = map.getSize(), gap = small.matches ? 37 : 44;
  const place = labelPlaces(size,gap);
  const next = new Set();
  const edit = previewPoint();
  const points = work.points.map(p => edit?.id === p.id ? edit : p);
  if (edit?.id===null) points.push(edit);
  const positions = points.map(p=>map.latLngToContainerPoint([p.y,p.x]));
  points.forEach((p,i)=>{
    const id = p.id === null ? preview : p.id;
    next.add(id);
    const pos = positions[i];
    const twin = positions.some((other,j)=>j!==i && other.distanceTo(pos)<gap);
    const [dx,dy] = place(pos,twin);
    const current = draft?.id===null ? p.id===null : p.id===work.selectedId;
    const markup = '<svg class="leader" aria-hidden="true"><path d="M0 0L'+(-dx)+' '+(-dy)+'" stroke="white" stroke-width="4"/><path d="M0 0L'+(-dx)+' '+(-dy)+'" stroke="currentColor" stroke-width="1.6"/><circle cx="'+(-dx)+'" cy="'+(-dy)+'" r="3.7" fill="currentColor" stroke="white" stroke-width="1.3"/></svg><span class="token">'+(p.id===null?'+':ordinal(i))+'</span>';
    const icon = L.divIcon({className:'badge'+(p.done?' done':'')+(current?' current':'')+(p.id===null?' new':''),html:markup,iconSize:[gap-4,gap-4],iconAnchor:[(gap-4)/2-dx,(gap-4)/2-dy],tooltipAnchor:[dx,dy-16]});
    const label = p.id===null ? '新增巡點' : itemLabel(p,i)+'，'+(p.done?'已完成':'待巡');
    let m = markers.get(id);
    if(!m){
      m = L.marker([p.y,p.x],{icon,keyboard:true,autoPanOnFocus:false}).addTo(map);
      m.on('click',()=>{
        if(id===preview) { bringEditor(); $('#editor').elements.name.focus(); }
        else selectItem(id,true);
      });
      m.on('keydown',e=>{
        if(e.originalEvent.key===' ' || e.originalEvent.key==='Enter') {
          e.originalEvent.preventDefault();
          m.fire('click');
        }
      });
      markers.set(id,m);
    } else {
      m.setLatLng([p.y,p.x]).setIcon(icon);
    }
    m.setZIndexOffset(current?800:0);
    const el = m.getElement();
    el.setAttribute('aria-label',label); el.setAttribute('aria-pressed',String(current));
    el.title = label;
    el.tabIndex = inside(p)?0:-1;
  });
  for(const [id,m] of markers){
    if(!next.has(id)){ m.remove(); markers.delete(id); }
  }
}
function asDraft(p) {return {...p, x:String(p.x), y:String(p.y), note:p.note.replace(/\r\n?/g,'\n')};}
function changed(){
  if (!draft) return false;
  if(draft.id===null) return !!(draft.name || draft.note || draft.done);
  const old = asDraft(pointFor(draft.id));
  return Object.keys(old).some(k=>old[k]!==draft[k]);
}
function canLeave(){
  if(!changed()) { message(); return true; }
  message('請先儲存或取消目前的變更。');
  bringEditor();
  return false;
}
function selectItem(id,fromMap=false){
  if (draft?.id===id) {bringEditor(); return;}
  if (!canLeave()) return;
  const p = pointFor(id);
  if(!fromMap) reveal(p);
  readPosition(p.x,p.y);
  startEditor(p,false);
}
function startEditor(p,focus){
  if(p.id!==null) work.selectedId = p.id;
  draft = asDraft(p); active = true;
  render();
  bringEditor();
  const form = $('#editor');
  if(focus) form.elements.name.focus({preventScroll:true});
  else form.querySelector('h3').focus({preventScroll:true});
  saveLocal();
}
function bringEditor(){
  const form = $('#editor');
  if(!form) return;
  const panel = $('#records');
  const top = form.offsetTop, bottom = top+form.offsetHeight;
  if(top<panel.scrollTop || bottom>panel.scrollTop+panel.clientHeight)
    panel.scrollTop = Math.max(0,top-4);
}
function focusRow(id){
  const i = work.points.findIndex(p=>p.id===id);
  const row = i>=0 ? $('#list').children[i]?.querySelector('.open') : null;
  const button = row || $('#add');
  button.focus({preventScroll:true});
  button.scrollIntoView({block:'nearest'});
}
function setCompletion(label,p,i){
  const check = label.querySelector('input');
  check.checked = p.done;
  label.querySelector('span').textContent = p.done ? '已完成' : '待巡';
  check.setAttribute('aria-label',(p.done?'已完成，取消完成 ':'待巡，標記完成 ')+itemLabel(p,i));
  label.title = p.done?'取消完成':'標記完成';
}
function totals(){
  const n = work.points.length, count = work.points.filter(p=>p.done).length;
  $('#progress').hidden = n===0;
  $('#completed').textContent = '已完成 '+count+' / '+n;
  $('#pending').textContent = n===count?'全部完成':'待巡 '+(n-count);
  $('#bar>div').style.width = (n ? count/n*100 : 0)+'%';
}
function record(p,i){
  const row = $('#row').content.firstElementChild.cloneNode(true);
  row.classList.toggle('done',p.done);
  const selected = p.id===work.selectedId && !draft;
  row.classList.toggle('selected',selected);
  row.querySelector('.number').textContent = ordinal(i);
  row.querySelector('strong').textContent = p.name;
  row.querySelector('.xy').textContent = coords(p);
  row.querySelector('.notes').textContent = p.note;
  const open = row.querySelector('.open');
  open.setAttribute('aria-pressed',String(selected));
  open.title = '編輯 '+itemLabel(p,i);
  open.onclick = ()=>selectItem(p.id);
  const label = row.querySelector('.complete');
  setCompletion(label,p,i);
  label.onchange = ()=>{
    p.done = !p.done;
    setCompletion(label,p,i);
    row.classList.toggle('done',p.done);
    totals(); saveLocal(); placeMarkers();
    say(itemLabel(p,i)+(p.done?' 已完成':' 已改為待巡'));
  };
  return row;
}
function render(){
  totals();
  $('#empty').hidden = !!(work.points.length || draft);
  const last = trash.at(-1);
  $('#trash').hidden = !last;
  if(last) $('#trash span').textContent='已刪除 '+ordinal(last.index)+' '+last.point.name;
  const items = document.createDocumentFragment();
  if (draft?.id===null) items.append(editor(work.points.length));
  work.points.forEach((p,i)=>items.append(draft?.id===p.id ? editor(i) : record(p,i)));
  $('#list').replaceChildren(items);
  placeMarkers();
}
function editor(i) {
  const form = $('#form').content.firstElementChild.cloneNode(true);
  const adding = draft.id===null;
  form.querySelector('h3').textContent = adding?'新增巡點':'編輯巡點';
  form.querySelector('h3').tabIndex = -1;
  form.querySelector('.number').textContent = ordinal(i);
  form.classList.toggle('done',draft.done);
  const label = form.querySelector('.complete');
  setCompletion(label,draft,i);
  for(const k of ['name','x','y','note']) form.elements[k].value = draft[k];
  form.querySelector('#remove').hidden = adding;
  form.querySelector('#remove').onclick = removeItem;
  form.querySelector('#cancel').onclick = closeEditor;
  form.oninput = event=>{
    const input = event.target;
    draft[input.name] = input.type==='checkbox'?input.checked:input.value;
    message();
    form.querySelector('#invalid').hidden = true;
    if(input.name==='done'){
      setCompletion(label,draft,i);
      form.classList.toggle('done',draft.done);
    }
    if(['x','y','done'].includes(input.name)){
      const pt = previewPoint();
      if(pt) { readPosition(pt.x,pt.y); placeMarkers(); }
    }
    saveLocal();
  };
  form.onsubmit = event=>{
    event.preventDefault();
    const warn = (field,text)=>{
      const notice = form.querySelector('#invalid');
      notice.textContent = text; notice.hidden = false;
      form.elements[field].focus(); notice.scrollIntoView({block:'nearest'});
    };
    const {name,x,y,note,done} = form.elements;
    if(!name.value.trim()) return warn('name','請填入巡點名稱。');
    if(!x.validity.valid) return warn('x','X 座標請填入 0 到 900 之間的數字。');
    if(!y.validity.valid) return warn('y','Y 座標請填入 0 到 600 之間的數字。');
    let id = draft.id;
    if(adding) {
      let serial = Date.now();
      while (pointFor('p-'+serial) || trash.some(r=>r.point.id==='p-'+serial)) serial++;
      id = 'p-'+serial;
    }
    const old = pointFor(id);
    const next = {id,name:name.value,x:+x.value,y:+y.value,note:old && asDraft(old).note===note.value ? old.note : note.value,done:done.checked};
    if(adding) work.points.push(next);
    else work.points[i] = next;
    work.selectedId = id;
    reveal(next); readPosition(next.x,next.y);
    closeEditor();
    say((adding?'已新增 ':'已更新 ')+itemLabel(next,i));
  };
  return form;
}
function closeEditor(){
  draft = null; active = false;
  message(); saveLocal(); render();
  focusRow(work.selectedId);
}
function removeItem(){
  const i = work.points.findIndex(p=>p.id===draft.id);
  const [p] = work.points.splice(i,1);
  trash.push({index:i,point:p});
  work.selectedId = null;
  draft = null; active = false;
  message(); saveLocal(); render();
  $('#recover').focus();
  say('已刪除 '+itemLabel(p,i)+'，可以復原。');
}
$('#recover').onclick = ()=>{
  if(!canLeave()) return;
  const {index,point} = trash.pop();
  work.points.splice(index,0,point);
  work.selectedId = point.id;
  reveal(point); readPosition(point.x,point.y);
  closeEditor();
  say('已復原 '+itemLabel(point,index));
};

function validate(data) {
  if (data?.format!=='map-rounds/v1' || data?.venue!=='海風展館' || !Array.isArray(data.points))
    throw Error('請選擇海風展館的 JSON 交接檔。');
  const ids = new Set();
  data.points.forEach((p,i)=>{
    if(!p || (typeof p.id!=='string' && !Number.isFinite(p.id)) || ids.has(p.id) ||
       typeof p.name!=='string' || typeof p.note!=='string' || typeof p.done!=='boolean' || !inPlan(p.x,p.y))
      throw Error('第 '+(i+1)+' 筆巡點資料有誤，請檢查識別碼、座標與欄位。');
    ids.add(p.id);
  });
  if(data.selectedId!==null && !ids.has(data.selectedId)) throw Error('交接檔的選取位置與巡點清單不符。');
  const v = data.view;
  if(!Array.isArray(v?.center) || v.center.length!==2 || !v.center.every(Number.isFinite) ||
     !Number.isFinite(v.zoom) || v.zoom < -2 || v.zoom > 4 || !Object.hasOwn(layers,v.layer))
    throw Error('交接檔的地圖視角有誤。');
  return data;
}
function loadRound(data) {
  work = data;
  draft = null; active = false; fit = false; trash = [];
  restoreView();
  message(); saveLocal(); render();
  $('#records').scrollTop = 0;
  const current = pointFor(work.selectedId);
  if (current) {
    readPosition(current.x,current.y);
    focusRow(work.selectedId);
  } else {
    $('#position').value = '點選地圖查看座標';
    $('#add').focus({preventScroll:true});
  }
  say('已載入 '+work.points.length+' 筆巡點。');
}
$('#example').onclick = async()=>{
  try {
    const response = await fetch('samples/round.json');
    const sample = validate(await response.json());
    if(!work.points.length && !draft) loadRound(sample);
  } catch {message('範例無法開啟，請重新載入地圖。');}
};
$('#import').onclick = ()=>{ if(canLeave()) $('#file').click(); };
$('#file').onchange = async event=>{
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try{
    const text = await file.text();
    const data = validate(JSON.parse(text.replace(/^\uFEFF/,'')));
    if (!canLeave()) return;
    if(work.points.length || trash.length) {
      const dialog = $('dialog');
      $('#question').textContent = '交接檔有 '+data.points.length+' 筆巡點。匯入後會取代目前的 '+work.points.length+' 筆記錄與刪除歷史。';
      dialog.returnValue = '';
      dialog.onclose = ()=>{ if(dialog.returnValue==='yes') loadRound(data); };
      dialog.showModal();
    } else loadRound(data);
  } catch (e) {
    message(e instanceof SyntaxError ? 'JSON 格式有誤，請重新選擇交接檔。' : e.message);
  }
};
$('#export').addEventListener('click',event=>{
  if(!canLeave()) {event.preventDefault(); return;}
  $('#formats').style.setProperty('--top',($('#export').getBoundingClientRect().bottom+6)+'px');
});
function download(content,type,ext){
  const url = URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url; a.download = '海風展館-'+(ext==='json'?'巡點交接':'巡點清單')+'.'+ext;
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  $('#formats').hidePopover();
  $('#export').focus();
}
$('#json').onclick = ()=>download(JSON.stringify(work,null,2),'application/json','json');
$('#csv').onclick = ()=>{
  const columns = ['id','name','x','y','note','done'];
  const cell = value=>/[",\r\n]/.test(value) ? '"'+String(value).replaceAll('"','""')+'"' : String(value);
  const lines = [columns.join(','),...work.points.map(p=>columns.map(k=>cell(p[k])).join(','))];
  download('\uFEFF'+lines.join('\r\n')+'\r\n','text/csv','csv');
};
restoreView();
render();
if(draft) bringEditor();
else if(work.selectedId!==null) $('.selected')?.scrollIntoView({block:'nearest'});
const current = previewPoint() || pointFor(work.selectedId);
if(current) readPosition(current.x,current.y);
starting = false;
saveLocal();
new ResizeObserver(()=>{
  const p = previewPoint() || pointFor(work.selectedId);
  const keep = !!p && inside(p);
  const center = map.getCenter();
  const oldSize = map.getSize();
  if (oldSize.x === $('#map').clientWidth && oldSize.y === $('#map').clientHeight) return;
  restoring = true;
  map.invalidateSize({animate:false,pan:false});
  map.setView(center,map.getZoom(),{animate:false,reset:true});
  restoring = false;
  if (fit) home();
  else {
    if (keep && !inside(p)) reveal(p);
    placeMarkers();
  }
}).observe($('#map'));
