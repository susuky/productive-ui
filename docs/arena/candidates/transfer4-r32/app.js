'use strict';

const $ = id => document.getElementById(id);
const bounds = [[0,0],[600,900]];
const plan = L.imageOverlay('floor.svg', bounds);
const zones = L.imageOverlay('zones.svg', bounds);
const layers = {'平面圖': plan, '分區圖': zones};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const map = L.map('map', {
  crs: L.CRS.Simple, minZoom: -2, maxZoom: 4, keyboard: true,
  zoomSnap: 0, zoomControl: false, trackResize: false,
  zoomAnimation: !reduceMotion, fadeAnimation: !reduceMotion
});
window.venueMap = map;
plan.addTo(map);
L.control.layers(layers, null, {collapsed:false, position:'topleft'}).addTo(map);
L.control.zoom({position:'topright', zoomInTitle:'放大', zoomOutTitle:'縮小'}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');
const key = 'map-rounds/v1:海風展館:' + location.pathname.replace(/index\.html$/, '');
const order = i => String(i + 1).padStart(2,'0');
const coords = p => 'X ' + p.x + '　Y ' + p.y;
const at = p => [p.y,p.x];
const initial = {format:'map-rounds/v1', venue:'海風展館', points:[], selectedId:null,
  view:{center:[300,450],zoom:0,layer:'平面圖'}};
let round = initial, removed = [], draft = null, mode = 'list', serial = 1;
let fitting = true, restoring = false;
let marks = new Map(), draftMark;
let pending = null;
const selectedIndex = () => round.points.findIndex(p => p.id === round.selectedId);
const selected = () => round.points[selectedIndex()];
const active = () => mode === 'new' ? draft : selected();
const inPlan = p => p.x >= 0 && p.x <= 900 && p.y >= 0 && p.y <= 600;
const editor = $('editor');

function save(){
  try{
    localStorage.setItem(key, JSON.stringify({round, removed, mode, draft, serial, fitting}));
    $('failure').hidden = true;
    $('storage').hidden = false;
  } catch {
    $('failure').hidden = false;
    $('storage').hidden = true;
  }
}
$('retry').onclick = save;

function validFile(r){
  if (!r || r.format !== initial.format || r.venue !== initial.venue || !Array.isArray(r.points)) return false;
  const ids = new Set();
  for (const p of r.points){
    if (!p || !(typeof p.id === 'string' || Number.isSafeInteger(p.id)) || ids.has(p.id)
       || typeof p.name !== 'string' || typeof p.note !== 'string' || typeof p.done !== 'boolean'
       || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !inPlan(p)) return false;
    ids.add(p.id);
  }
  const v=r.view;
  return (r.selectedId === null || ids.has(r.selectedId)) && v && Object.hasOwn(layers,v.layer)
    && Array.isArray(v.center) && v.center.length === 2 && v.center.every(Number.isFinite)
    && Number.isFinite(v.zoom) && v.zoom >= -2 && v.zoom <= 4;
}

function readView(){
  const center = map.getCenter();
  return {center:[center.lat,center.lng],zoom:map.getZoom(),layer:map.hasLayer(zones)?'分區圖':'平面圖'};
}
function fit(){
  const {x:w, y:h} = map.getSize();
  const narrow = w <= 500;
  const top = narrow ? 50 : 73;
  const bottom = narrow && h < 330 ? 15 : narrow ? 41 : 61;
  map.fitBounds(bounds,{paddingTopLeft:[narrow ? 2 : 16,top],paddingBottomRight:[narrow ? 2 : 16,bottom],animate:false});
}
function applyView(){
  restoring = true;
  const view = round.view;
  for (const [label,layer] of Object.entries(layers)){
    if(label === view.layer) layer.addTo(map);
    else map.removeLayer(layer);
  }
  if (fitting){
    fit();
    round.view = readView();
  } else map.setView(view.center, view.zoom, {animate:false,reset:true});
  restoring = false;
}
$('home').onclick = () => {
  restoring = true;
  fitting = true;
  fit();
  round.view = readView();
  restoring = false;
  drawPins();save();
  map.getContainer().focus({preventScroll:true});
};
map.on('moveend', () => {
  if (restoring) return;
  fitting = false;
  round.view = readView();
  drawPins();
  save();
});
map.on('baselayerchange', e => {
  if (restoring) return;
  round.view.layer = e.name;
  save();
});

function locate(p, force=false){
  if (!p) return;
  const {x:w,y:h}=map.getSize();
  const pt = map.latLngToContainerPoint(at(p));
  if (force || pt.x < 24 || pt.x > w-24 || pt.y < 70 || pt.y > h-30)
    map.setView(at(p), map.getZoom(), {animate:false,reset:true});
}

// Offset only the numbered heads. The leader always terminates at the true location.
function pinPositions(points){
  const {x:w,y:h}=map.getSize();
  const scale = map.getZoomScale(map.getZoom(),0);
  const raw = points.map(p => map.latLngToContainerPoint(at(p)));
  const small = w <= 500;
  const gap = small ? 40 : 46, lift=small ? 31 : 38;
  const heads=[];
  const labels = map.hasLayer(zones) ? [[250,300],[650,300]] :
    [[450,530],[690,122],...[443,218].flatMap(y=>[230,390,550,705].map(x=>[x,y]))];
  labels.push([110,300],[790,300]);
  const text=labels.map(([x,y])=>map.latLngToContainerPoint([y,x]));
  const layerBox = $('map').querySelector('.leaflet-control-layers').getBoundingClientRect();
  const top = layerBox.bottom - $('map').getBoundingClientRect().top;
  const left = layerBox.right, right = $('home').offsetLeft;
  const bottom = h - $('map').querySelector('.leaflet-control-attribution').offsetHeight;
  const options = [[0,-lift],[0,lift],[-lift,0],[lift,0]];
  const paired = [[-gap/2,lift],[gap/2,lift],[-gap/2,-lift],[gap/2,-lift]];
  return raw.map((q,i)=>{
    if(q.x<0 || q.x>w || q.y<0 || q.y>h) return {dx:0,dy:-lift,outside:true};
    const near = raw.some((v,n)=>n!==i && Math.abs(q.x-v.x)<gap && Math.abs(q.y-v.y)<gap);
    const candidates = near ? paired.concat(options) : options.concat(paired);
    function clear([dx,dy]){
      const x=q.x+dx, y=q.y+dy;
      return x>=21 && x<=w-21 && y<=bottom-20 && y>=22
        && (y>=top+22 || (x>left+19&&x<right-19))
        && !heads.some(v=>Math.abs(v.x-x)<gap && Math.abs(v.y-y)<gap);
    }
    const preferred = candidates.find(([dx,dy])=>clear([dx,dy])
      && !text.some(t=>Math.abs(q.x+dx-t.x)<17+31*scale && Math.abs(q.y+dy-t.y)<17+12*scale));
    let chosen = preferred || candidates.find(clear);
    for(let n=1;!chosen && n<=Math.ceil(Math.sqrt(raw.length))+1;n++){
      for(let k=-n;k<=n && !chosen;k++){
        chosen=[[k*gap,-n*gap],[k*gap,n*gap],[-n*gap,k*gap],[n*gap,k*gap]].find(clear);
      }
    }
    const [dx,dy]=chosen || candidates[0];
    heads.push({x:q.x+dx,y:q.y+dy});
    return {dx,dy};
  });
}
function drawPins(){
  const points = mode==='new' ? [...round.points,draft] : round.points;
  const offsets = pinPositions(points);
  const keep = new Set(round.points.map(p=>p.id));
  for (const [id,m] of marks) if(!keep.has(id)){m.remove();marks.delete(id)}
  if (mode!=='new' && draftMark){draftMark.remove();draftMark=null}
  points.forEach((p,i)=>{
    const fresh = p===draft, active = fresh || (mode!=='new' && p.id===round.selectedId);
    const {dx,dy,outside}=offsets[i];
    const label = fresh ? '新增巡點' : order(i)+' '+p.name+'，'+(p.done?'已完成':'待巡')+'，'+coords(p);
    const styles='pin'+(p.done?' done':'')+(active?' selected':'')+(fresh?' draft':'');
    let marker = fresh ? draftMark : marks.get(p.id);
    const markerKey=[dx,dy,i,styles].join('/');
    if (!marker || marker.markerKey !== markerKey){
      const icon = L.divIcon({
        className:styles,iconSize:[44,44],iconAnchor:[22-dx,22-dy],
        html:'<svg class="leader" aria-hidden="true"><path d="M0 0L'+(-dx)+' '+(-dy)+'"/><circle cx="'+(-dx)+'" cy="'+(-dy)+'" r="4.5"/></svg><span class="badge">'+(fresh?'+':order(i))+'</span>'
      });
      if(!marker){
        marker=L.marker(at(p),{icon,title:label,keyboard:true,autoPanOnFocus:false});
        if(fresh){
          draftMark=marker;
          marker.on('click',()=>$('name').focus());
        } else {
          marks.set(p.id,marker);
          marker.on('click',e=>{openRecord(p.id, false);if(e.originalEvent?.type==='keypress') $('name').focus()});
        }
        marker.on('dblclick',e=>L.DomEvent.stop(e.originalEvent));
        marker.addTo(map);
      } else marker.setIcon(icon);
      marker.markerKey=markerKey;
    }
    marker.setLatLng(at(p)).setZIndexOffset(active?1000:0);
    const el=marker.getElement();
    el.title=label;
    el.classList.toggle('outside',!!outside);
    el.setAttribute('aria-label',label);
    if(!fresh) el.dataset.id=p.id;
  });
}

function updatePosition(p){
  $('readout').classList.toggle('outside',!!p&&!inPlan(p));
  $('position').value = p ? 'X '+p.x.toFixed(3)+' · Y '+p.y.toFixed(3) : '點選地圖查看座標';
}
function showProgress(){
  const n=round.points.length;
  const done=round.points.filter(p=>p.done).length;
  $('progress').hidden=!n;
  $('tally').textContent='已完成 '+done+' / '+n;
  $('meter').max=n || 1;
  $('meter').value=done;
  $('empty').hidden = !!n || mode==='new';
  $('new').hidden = mode==='new';
  $('new').querySelector('span').textContent = draft && mode!=='new' ? '繼續新增' : '新增巡點';
  $('removed').hidden=!removed.length;
  if(removed.length){
    const {point,index}=removed.at(-1);
    $('removed').querySelector('span').textContent='已刪除 '+order(index)+' '+point.name;
  }
}

function updateRow(i){
  const li=$('points').children[i], p=round.points[i];
  if(!li||!p) return;
  const active = mode!=='new' && p.id===round.selectedId;
  li.classList.toggle('selected',active);
  li.classList.toggle('finished',p.done);
  const open=li.querySelector('.open');
  open.setAttribute('aria-current',String(active));
  open.querySelector('.number').textContent=order(i);
  open.querySelector('.number').classList.toggle('active',active);
  open.querySelector('.title').textContent=p.name || '未命名';
  open.querySelector('.details').textContent=p.note.replace(/\r?\n/g,' · ');
  open.querySelector('.details').hidden=!p.note;
  open.querySelector('.xy').textContent=coords(p);
  const toggle=li.querySelector('.toggle');
  toggle.setAttribute('aria-pressed',String(p.done));
  toggle.title=toggle.ariaLabel=(p.done?'取消完成 ':'標記完成 ')+order(i)+' '+p.name;
}
function drawList(){
  const list=$('points');
  if(list.children.length!==round.points.length || round.points.some((p,i)=>list.children[i].pointId!==p.id)){
    list.replaceChildren();
    for(const p of round.points){
      const li=document.createElement('li');
      li.pointId=p.id;
      li.innerHTML='<button class="open"><span class="number"></span><span class="title"></span><span class="details"></span><span class="xy"></span></button>'+
        '<button class="toggle"><svg class="icon" aria-hidden="true"><use href="#check"/></svg></button>';
      li.querySelector('.open').onclick=()=>openRecord(p.id,true);
      li.querySelector('.toggle').onclick=()=>{
        p.done=!p.done;
        if(mode==='edit' && selected()===p) $('done').checked=p.done;
        updateRow(round.points.indexOf(p));showProgress();drawPins();save();
      };
      list.append(li);
    }
  }
  round.points.forEach((_,i)=>updateRow(i));
  showProgress();
}
function scrollToSelected(){
  const row=$('points').children[selectedIndex()];
  if(row && row.offsetHeight) row.scrollIntoView({block:'nearest',inline:'nearest'});
}

function render(){
  const fresh=mode==='new', p=active();
  $('map').classList.toggle('placing',fresh);
  editor.hidden=mode==='list';
  if(!editor.hidden){
    $('arrows').hidden=fresh;
    $('close').hidden=fresh;
    $('cancel').hidden=!fresh;
    $('create').hidden=!fresh;
    $('hint').hidden=!fresh;
    $('remove').hidden=fresh;
    $('locate').hidden=fresh;
    $('editing').innerHTML=fresh?'新增巡點':'<b>'+order(selectedIndex())+'</b>巡點紀錄';
    $('prev').disabled=selectedIndex()===0;
    $('nextPoint').disabled=selectedIndex()===round.points.length-1;
    for(const k of ['name','note','x','y']){
      $(k).value=p[k];$(k).removeAttribute('aria-invalid');
    }
    $('done').checked=p.done;
    $('issue').hidden=true;
    editor.scrollTop=0;
  }
  drawList();
  drawPins();
  updatePosition(p);
  if(!fresh) scrollToSelected();
}

function openRecord(id,center){
  if(!allowSwitch()) return;
  if(mode==='new' && !hasText()) draft=null;
  round.selectedId=id;
  mode='edit';
  render();
  if(center) locate(selected());
  save();
  if($('records').offsetHeight===0) $('close').focus({preventScroll:true});
}
function begin(p){
  if(mode!=='new' && !allowSwitch())return;
  if(!draft){
    const c=map.getCenter();
    draft={name:'',note:'',done:false,x:Math.max(0,Math.min(900,+c.lng.toFixed(3))),y:Math.max(0,Math.min(600,+c.lat.toFixed(3)))};
  }
  if(p) Object.assign(draft,p);
  mode='new';render();save();
  if(!p) {
    locate(draft);
    $('name').focus();
  }
}
function backToList(){
  if(!allowSwitch())return;
  mode='list';render();save();
  const row=$('points').children[selectedIndex()];
  (row?.querySelector('.open') || $('new')).focus({preventScroll:true});
}
$('new').onclick=()=>begin();
$('close').onclick=backToList;
$('cancel').onclick=()=>{
  draft=null;mode=selected()?'edit':'list';render();save();
  ($('records').offsetHeight?$('new'):$('close')).focus({preventScroll:true});
};
$('locate').onclick=()=>locate(active(),true);
function step(delta){
  const p=round.points[selectedIndex()+delta];
  if(!p||!allowSwitch())return;
  openRecord(p.id,true);
  const btn=$(delta<0?'prev':'nextPoint');
  (btn.disabled?$(delta<0?'nextPoint':'prev'):btn).focus({preventScroll:true});
}
$('prev').onclick=()=>step(-1);
$('nextPoint').onclick=()=>step(1);
map.on('click',e=>{
  const p={x:+e.latlng.lng.toFixed(3),y:+e.latlng.lat.toFixed(3)};
  updatePosition(p);
  if(inPlan(p)) begin(p);
  else if(mode==='new'){
    $('issue').textContent='請點選圖內位置，X 介於 0 到 900，Y 介於 0 到 600。';
    $('issue').hidden=false;
  }
});

function hasText(){return !!draft && !!(draft.name || draft.note || draft.done)}
function fieldError(k){
  if(k==='name') return $('name').value.trim() ? '' : '請輸入巡點名稱。';
  const raw=$(k).value.trim(), value=Number(raw), max=k==='x'?900:600;
  return raw && Number.isFinite(value) && value>=0 && value<=max ? '' : k.toUpperCase()+' 座標須介於 0 到 '+max+'。';
}
function validate(requireName,focus=false){
  const keys=['x','y'];
  if(requireName)keys.unshift('name');
  const errors=[];
  for(const k of keys){
    const msg=fieldError(k);
    if(msg){$(k).setAttribute('aria-invalid','true');errors.push([k,msg]);}
    else $(k).removeAttribute('aria-invalid');
  }
  $('issue').textContent=errors.map(x=>x[1]).join(' ');
  $('issue').hidden=!errors.length;
  if(errors.length && focus) $(errors[0][0]).focus();
  return !errors.length;
}
function allowSwitch(){
  return mode==='list'||validate(mode==='edit',true);
}
function edit(k){
  const p=active();
  if(!p) return;
  const isCoordinate = k==='x' || k==='y';
  if(k==='done')p.done=$('done').checked;
  else if(isCoordinate){
    if(!fieldError(k))p[k]=Number($(k).value);
    updatePosition(p);
  } else if(k!=='name'||mode==='new'||!fieldError('name'))p[k]=$(k).value;
  validate(mode==='edit' || $('name').hasAttribute('aria-invalid'));
  if(mode==='edit') updateRow(selectedIndex());
  if(k==='done') showProgress();
  if(k!=='note') drawPins();
  save();
}
for(const k of ['name','note','x','y','done']){
  $(k).addEventListener('input',e=>{if(!e.isComposing) edit(k)});
  $(k).addEventListener('compositionend',()=>edit(k));
  if(k==='x'||k==='y') $(k).onchange=()=>{if(!fieldError(k))locate(active())};
  $(k).addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.isComposing && $(k).hasAttribute('aria-invalid')){
      e.stopPropagation();$(k).value=active()[k];validate(mode==='edit');
    }
  });
}
editor.onsubmit=e=>{
  e.preventDefault();
  if(!validate(true,true))return;
  if(mode==='edit'){backToList();return}
  let id;
  do { id='point-'+serial++; } while(round.points.some(p=>p.id===id)||removed.some(r=>r.point.id===id));
  round.points.push({id,...draft});
  draft=null;
  round.selectedId=id;
  mode='edit';
  render();locate(selected());save();
  $('name').focus({preventScroll:true});
};
$('remove').onclick=()=>{
  const index=selectedIndex();
  const point=round.points.splice(index,1)[0];
  removed.push({point,index});
  round.selectedId=null;mode='list';
  render();save();
  $('undo').focus({preventScroll:true});
};
$('undo').onclick=()=>{
  if(!allowSwitch())return;
  const {point,index}=removed.pop();
  round.points.splice(index,0,point);
  round.selectedId=point.id;
  mode='edit';
  render();locate(point);save();
  $('name').focus({preventScroll:true});
};

function download(text,name,type){
  const url=URL.createObjectURL(new Blob([text],{type}));
  const link=document.createElement('a');
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function menu(open){
  $('downloads').hidden=!open;
  $('export').setAttribute('aria-expanded',String(open));
}
$('export').onclick=()=>{
  if(!allowSwitch())return;
  if(hasText()){
    mode='new';render();
    $('issue').textContent='這個巡點尚未加入清單，請先新增或取消。';
    $('issue').hidden=false;
    $('name').focus();return;
  }
  menu($('downloads').hidden);
};
$('json').onclick=()=>{
  download(JSON.stringify(round,null,2),'海風展館-巡點交接.json','application/json;charset=utf-8');
  menu(false);$('export').focus();
};
$('csv').onclick=()=>{
  const fields=['id','name','x','y','note','done'];
  const cell = value => /[,"\r\n]/.test(String(value)) ? '"'+String(value).replaceAll('"','""')+'"' : String(value);
  const csv=[fields.join(','),...round.points.map(p=>fields.map(k=>cell(p[k])).join(','))].join('\r\n')+'\r\n';
  download(csv,'海風展館-巡點清單.csv','text/csv;charset=utf-8');
  menu(false);$('export').focus();
};
document.addEventListener('click',e=>{if(!e.target.closest('#export,#downloads'))menu(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('#export,#downloads'))menu(false)});
document.addEventListener('keydown',e=>{
  if(e.isComposing||$('confirmation').open)return;
  if(e.key==='Escape'){
    if(!$('downloads').hidden){menu(false);$('export').focus()}
    else if(mode==='new' && !hasText()) $('cancel').click();
    else if(mode!=='list') backToList();
  }
  if((e.key===' '||e.key==='Enter') && e.target.closest('.pin')){
    e.preventDefault();
    e.target.closest('.pin').click();
  }
});
function replaceRound(r){
  draft=null;removed=[];round=r;fitting=false;
  mode=selected()?'edit':'list';
  applyView();render();save();
}
async function readRound(source){
  let incoming;
  try{
    incoming=JSON.parse((await source()).replace(/^\uFEFF/,''));
    if(!validFile(incoming)) throw Error('invalid');
  }catch{
    pending=null;
    $('importTitle').textContent='無法匯入';
    $('message').textContent='請選擇海風展館的完整 JSON 交接檔，並檢查巡點編號、座標及地圖視角。原清單已保留。';
    $('dismiss').textContent='關閉';$('replace').hidden=true;
    $('confirmation').showModal();
    return;
  }
  if(!round.points.length && !hasText() && !removed.length){replaceRound(incoming);return}
  pending=incoming;
  $('importTitle').textContent='取代目前的巡點清單？';
  $('message').textContent='交接檔共有 '+incoming.points.length+' 個巡點，已完成 '+incoming.points.filter(p=>p.done).length+' 個。\n匯入後會取代本機的 '+round.points.length+' 個巡點、草稿及刪除紀錄。';
  $('dismiss').textContent='取消';$('replace').hidden=false;
  $('confirmation').returnValue='';
  $('confirmation').showModal();
}
$('confirmation').onclose=()=>{
  if(pending && $('confirmation').returnValue==='replace') replaceRound(pending);
  pending=null;
};
$('import').onclick=()=>$('importFile').click();
$('importFile').onchange=e=>{
  const file=e.target.files[0];e.target.value='';
  if(file)readRound(()=>file.text());
};
$('sample').onclick=()=>readRound(async()=> (await fetch('round.json')).text());

let stored;
try { stored=JSON.parse(localStorage.getItem(key)); }catch{}
if(stored && validFile(stored.round)){
  ({round,removed,mode,draft,serial,fitting}=stored);
}
applyView();
render();save();
new ResizeObserver(()=>{
  const old=map.getSize(), container=map.getContainer();
  if(old.x===container.clientWidth && old.y===container.clientHeight)return;
  const p=active(), before=p&&map.latLngToContainerPoint(at(p));
  const visible=p&&before.x>=0 && before.x<=old.x && before.y>=0 && before.y<=old.y;
  restoring=true;
  map.invalidateSize({animate:false});
  if(fitting)fit();
  else {
    map.setView(round.view.center,round.view.zoom,{animate:false,reset:true});
    if(visible)locate(p);
  }
  const changed=JSON.stringify(round.view)!==JSON.stringify(readView()) && (fitting || visible);
  if(changed)round.view=readView();
  restoring=false;
  drawPins();scrollToSelected();
  if(changed && $('failure').hidden)save();
}).observe($('map'));
