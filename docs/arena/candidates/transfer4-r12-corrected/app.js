'use strict';
const $ = id => document.getElementById(id);
const bounds = [[0,0],[600,900]];
const storageKey = 'map-rounds/v1:' + new URL('.',location.href).pathname;
const layers = {
  '平面圖': L.imageOverlay('floor.svg', bounds, {alt:'海風展館平面圖'}),
  '分區圖': L.imageOverlay('zones.svg', bounds, {alt:'海風展館分區圖'})
};
const map = L.map('map', {
  crs:L.CRS.Simple, minZoom:-2, maxZoom:4, keyboard:true, zoomSnap:0,
  zoomControl:false, trackResize:false
});
window.venueMap = map;
const zoom = L.control.zoom({zoomInTitle:'放大', zoomOutTitle:'縮小'}).addTo(map);
L.control.layers(layers, null, {collapsed:false}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');

const emptyRound = {format:'map-rounds/v1', venue:'海風展館', points:[], selectedId:null};
let work = emptyRound;
let removals = [];
let applyingView = false;
let storageFailed = false;
let picked = null;
let picking = false;
let pointer;
const markers = new Map();
const rows = new Map();
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const inRange = (n,max) => Number.isFinite(n) && n>=0 && n<=max;
const place = p => [p.y,p.x];
const coords = p => 'X '+p.x+'　Y '+p.y;
const pointAt = latlng => ({x:latlng.lng, y:latlng.lat});
const describe = (p,index) => (index+1)+' 號 '+p.name+'，'+coords(p);
const currentPoint = id => work.points.find(p=>p.id===id);
const doneCount = round => round.points.filter(p=>p.done).length;
function announce(text) { $('announcement').textContent = text; }

function validate(round) {
  if(round?.format!=='map-rounds/v1' || round.venue!=='海風展館' || !Array.isArray(round.points))
    throw Error('請選擇海風展館的 map-rounds/v1 交接檔。');
  const ids = new Set();
  round.points.forEach((p,i)=>{
    if(!p || !(typeof p.id==='string' && p.id.length || Number.isSafeInteger(p.id)) || ids.has(p.id))
      throw Error('第 '+(i+1)+' 筆巡點的 ID 重複或缺漏。');
    if(typeof p.name!=='string' || typeof p.note!=='string' || typeof p.done!=='boolean')
      throw Error('第 '+(i+1)+' 筆巡點的名稱、備註或狀態格式有誤。');
    if(!inRange(p.x,900)||!inRange(p.y,600))
      throw Error('第 '+(i+1)+' 筆巡點的座標需在 X 0–900、Y 0–600 內。');
    ids.add(p.id);
  });
  if(round.selectedId!==null && !ids.has(round.selectedId)) throw Error('檔案中的選取位置沒有對應的巡點。');
  const view = round.view;
  if(!Array.isArray(view?.center)||view.center.length!==2 || !view.center.every(Number.isFinite) ||
    !Number.isFinite(view.zoom)||view.zoom < -2 ||view.zoom > 4 || !Object.hasOwn(layers,view.layer))
    throw Error('請檢查交接檔中的地圖中心、縮放及圖層。');
  return round;
}

function viewNow() {
  const {lat,lng} = map.getCenter();
  return {center:[lat,lng],zoom:map.getZoom(),layer:Object.keys(layers).find(k=>map.hasLayer(layers[k]))};
}
function setView(view) {
  applyingView = true;
  const desired = layers[view.layer];
  for(const layer of Object.values(layers)) if(layer!==desired && map.hasLayer(layer)) map.removeLayer(layer);
  if(!map.hasLayer(desired)) desired.addTo(map);
  map.setView(view.center, view.zoom, {reset:true,animate:false});
  applyingView = false;
}
function fit() {
  const small = map.getSize().y < 420;
  map.fitBounds(bounds, {
    paddingTopLeft:[small?8:25,small?54:76],
    paddingBottomRight:[small?8:25,small?26:44], animate:false
  });
}
function store(round, deleted) {
  try {
    localStorage.setItem(storageKey,JSON.stringify({round,deleted}));
    storageFailed=false;
  } catch {
    storageFailed=true;
  }
  $('local').hidden=storageFailed;
  $('storageError').hidden=!storageFailed;
  return !storageFailed;
}
function commit(next,deleted=removals) {
  if(!store(next,deleted)) return false;
  work=next;
  removals=deleted;
  return true;
}
function saveView() {
  if(applyingView) return;
  work={...work,view:viewNow()};
  store(work,removals);
}
$('retry').onclick=saveView;
function restore() {
  try {
    const old=JSON.parse(localStorage.getItem(storageKey));
    if(old) {
      work=validate(old.round);
      removals=old.deleted;
      setView(work.view);
      return;
    }
  } catch {
    announce('本機資料讀取失敗，請使用交接檔匯入。');
  }
  layers['平面圖'].addTo(map);
  fit();
  work={...emptyRound,view:viewNow()};
}
restore();
map.on('moveend baselayerchange',saveView);
$('home').onclick=()=>{clearPick();fit()};

// Keep the geographic anchor fixed. Offset only the label if a nearby number occupies its place.
function layoutMarkers() {
  const size=map.getSize();
  const placed=[];
  const origins=work.points.map(p=>map.latLngToContainerPoint(place(p)));
  const positions=[[0,-28],[-28,-28],[28,-28],[54,11],[-54,11],[-36,0],[36,0],[0,30],[-28,28],[28,28]];
  for(const radius of [50,76,102]) {
    for(let offset=-radius;offset<=radius;offset+=25) {
      positions.push([radius,offset],[-radius,offset],[offset,radius],[offset,-radius]);
    }
  }
  work.points.forEach((p,i)=>{
    const marker=markers.get(p.id);
    const origin=origins[i];
    const neighbor=origins.find(q=>q!==origin && q.distanceTo(origin)<28);
    const left=neighbor && (origin.x<neighbor.x || origin.x===neighbor.x && i<origins.indexOf(neighbor));
    const preferred=neighbor?[left?-26:26,-28]:[0,-28];
    const visible=origin.x>=0&&origin.x<=size.x&&origin.y>=0&&origin.y<=size.y;
    const free=([dx,dy])=>{
      const x=origin.x+dx,y=origin.y+dy;
      if(visible && (x<23 || x>size.x-23 || y<23 || y>size.y-45 ||
        (y<81 && (x<212 || x>size.x-185))))return false;
      if(visible && origins.some(q=>Math.hypot(x-q.x,y-q.y)<21))return false;
      return !placed.some(q=>Math.abs(q.x-x)<46 && Math.abs(q.y-y)<46);
    };
    function keepClear([x,y]) {
      return visible&&y<0&&origin.y+y<82 ? [x,82-origin.y] : [x,y];
    }
    const [dx,dy]=free(keepClear(preferred))?keepClear(preferred):positions.map(keepClear).find(free)||preferred;
    placed.push({x:origin.x+dx,y:origin.y+dy});
    const node=marker.getElement();
    node.style.marginLeft=(dx-22)+'px';
    node.style.marginTop=(dy-22)+'px';
    const leader=node.querySelector('i');
    leader.style.height=Math.hypot(dx,dy)+'px';
    leader.style.transform='rotate('+Math.atan2(dx,-dy)+'rad)';
  });
}
function renderMarkers() {
  for(const [id,marker] of markers) {
    if(!currentPoint(id)) {marker.remove();markers.delete(id)}
  }
  work.points.forEach((p,index)=>{
    let marker=markers.get(p.id);
    if(!marker) {
      const markerIcon=L.divIcon({className:'point-pin',iconSize:[44,44],
        html:'<i></i><b></b><span>'+icon('tick')+'</span>'});
      marker=L.marker(place(p),{icon:markerIcon,autoPanOnFocus:false}).addTo(map);
      markers.set(p.id,marker);
      marker.on('click',()=>select(p.id,false));
      marker.on('dblclick',()=>select(p.id,false));
      marker.getElement().addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' ') {
          e.preventDefault();e.stopPropagation();
          select(p.id,false);
          rows.get(p.id).querySelector('.edit').focus();
        }
      });
    } else marker.setLatLng(place(p));
    const el=marker.getElement();
    el.querySelector('b').textContent=index+1;
    el.setAttribute('aria-label',describe(p,index)+(p.done?'，已完成':'，待巡'));
    el.title=describe(p,index);
    el.classList.toggle('complete',p.done);
    const active=p.id===work.selectedId;
    el.classList.toggle('active',active);
    el.setAttribute('aria-pressed',String(active));
    el.tabIndex=active?0:-1;
    marker.setZIndexOffset(active?1000:0);
  });
  layoutMarkers();
}
map.on('moveend',()=>{if(!applyingView)layoutMarkers()});

function buildRow(id) {
  const li=document.createElement('li');
  li.innerHTML='<button class="locate"><b></b><span class="detail"><strong></strong><span class="memo"></span><span class="xy"></span></span></button>'+
    '<button class="edit">'+icon('pen')+'</button><button class="check" role="checkbox"><span>'+icon('tick')+'</span></button>';
  const locate=li.querySelector('.locate');
  locate.onclick=()=>select(id,true);
  li.querySelector('.edit').onclick=()=>{
    select(id,false);
    openEditor(currentPoint(id));
  };
  li.querySelector('.check').onclick=()=>{
    const points=work.points.map(p=>p.id===id?{...p,done:!p.done}:p);
    if(commit({...work,points})) {
      render();
      const p=currentPoint(id);
      announce(p.name+(p.done?' 已完成':' 改為待巡'));
    }
  };
  return li;
}
function render() {
  const total=work.points.length;
  const count=doneCount(work);
  $('progress').textContent=total?'已完成 '+count+' / '+total:'';
  document.querySelector('.meter i').style.width=(total?count/total*100:0)+'%';
  $('empty').hidden=!!total;
  $('list').hidden=!total;
  $('expand').hidden=!total;
  if(!total) expand(false);
  const last=removals.at(-1);
  $('undoBar').hidden=!last;
  if(last) {
    $('deleted').textContent='已刪除 '+(last.index+1)+' 號「'+last.point.name+'」';
    $('undo').setAttribute('aria-label','復原刪除 '+(last.index+1)+' 號 '+last.point.name);
  }
  for(const [id,li] of rows) {
    if(!currentPoint(id)){li.remove();rows.delete(id)}
  }
  work.points.forEach((p,i)=>{
    let li=rows.get(p.id);
    if(!li){li=buildRow(p.id);rows.set(p.id,li)}
    if($('list').children[i]!==li)$('list').insertBefore(li,$('list').children[i]||null);
    const active=work.selectedId===p.id;
    li.classList.toggle('active',active);
    li.classList.toggle('complete',p.done);
    const locate=li.querySelector('.locate');
    locate.setAttribute('aria-pressed',String(active));
    locate.title=describe(p,i);
    li.querySelector('b').textContent=i+1;
    li.querySelector('strong').textContent=p.name;
    li.querySelector('.memo').textContent=p.note;
    li.querySelector('.xy').textContent=coords(p);
    const edit=li.querySelector('.edit');
    edit.setAttribute('aria-label','編輯 '+describe(p,i));
    edit.title='編輯巡點';
    const check=li.querySelector('.check');
    check.setAttribute('aria-label',describe(p,i)+' 已完成');
    check.setAttribute('aria-checked',String(p.done));
    check.title=p.done?'改為待巡':'標記完成';
  });
  renderMarkers();
}
function reveal(id,focus=false) {
  const row=rows.get(id);
  if(!row)return;
  const list=$('list');
  const rowRect=row.getBoundingClientRect(),frame=list.getBoundingClientRect();
  if(rowRect.top<frame.top || rowRect.height>frame.height) list.scrollTop+=rowRect.top-frame.top;
  else if(rowRect.bottom>frame.bottom) list.scrollTop+=rowRect.bottom-frame.bottom;
  if(focus)row.querySelector('.locate').focus({preventScroll:true});
}
function showOnMap(p) {
  const pt=map.latLngToContainerPoint(place(p)),s=map.getSize();
  if(pt.x<35 || pt.y<110 || pt.x>s.x-65 || pt.y>s.y-28) map.panTo(place(p),{animate:false});
}
function select(id,pan) {
  clearPick();
  work={...work,selectedId:id};
  if(pan)showOnMap(currentPoint(id));
  saveView();
  render();
  reveal(id);
}
function expand(on) {
  $('panel').classList.toggle('expanded',on);
  $('expand').setAttribute('aria-expanded',String(on));
  $('expand').setAttribute('aria-label',on?'收合清單':'展開清單');
  reveal(work.selectedId);
}
$('expand').onclick=()=>expand(!$('panel').classList.contains('expanded'));
new ResizeObserver(()=>{
  const center=map.getCenter(),zoom=map.getZoom();
  applyingView=true;
  map.invalidateSize({pan:false,animate:false});
  map.setView(center,zoom,{reset:true,animate:false});
  applyingView=false;
  layoutMarkers();
  reveal(work.selectedId);
}).observe($('map'));

function clearPick() {
  pointer?.remove();
  picked=null;
  picking=false;
  $('map').classList.remove('picking');
  $('aim').hidden=true;
  $('positionBar').hidden=true;
  $('add').setAttribute('aria-pressed','false');
}
function updatePosition(ll) {
  const p=pointAt(ll);
  const inside=inRange(p.x,900)&&inRange(p.y,600);
  $('positionBar').hidden=false;
  $('position').value=picking?'點選圖上位置':('X '+p.x.toFixed(3)+' · Y '+p.y.toFixed(3));
  $('here').textContent=picking?'使用中心':(inside?'在此新增':'館圖範圍外');
  $('here').disabled=!inside;
  return inside;
}
function beginPick() {
  if(picking){clearPick();return}
  if(picked){openEditor(picked);return}
  expand(false);
  picking=true;
  $('map').classList.add('picking');
  $('aim').hidden=false;
  $('add').setAttribute('aria-pressed','true');
  updatePosition(map.getCenter());
  $('map').focus();
}
$('add').onclick=beginPick;
$('clearPosition').onclick=()=>{clearPick();$('map').focus()};
$('here').onclick=()=>openEditor(picked || pointAt(map.getCenter()));
map.on('moveend',()=>{if(picking)updatePosition(map.getCenter())});
map.on('click',e=>{
  const direct=picking;
  clearPick();
  const valid=updatePosition(e.latlng);
  if(!valid)return;
  picked=pointAt(e.latlng);
  pointer=L.marker(e.latlng,{interactive:false,keyboard:false,icon:L.divIcon({
    className:'target',iconSize:[16,16],iconAnchor:[8,8]
  })}).addTo(map);
  if(direct)openEditor(picked);
});
$('map').addEventListener('keydown',e=>{
  if(e.target!==$('map'))return;
  if(e.key==='Escape')clearPick();
  if(e.key==='Enter') {
    e.preventDefault();
    const p=picked||pointAt(map.getCenter());
    if(inRange(p.x,900)&&inRange(p.y,600))openEditor(p);
    else updatePosition(map.getCenter());
  }
});

let editing=null;
function openEditor(point) {
  editing=point.id===undefined?null:point.id;
  const create=editing===null;
  $('editorTitle').textContent=create?'新增巡點':'編輯巡點 · '+(work.points.findIndex(p=>p.id===editing)+1)+' 號';
  $('remove').hidden=create;
  $('formError').hidden=true;
  for(const k of ['name','note','x','y']) {
    $(k).value=point[k]??'';
    $(k).removeAttribute('aria-invalid');
  }
  $('done').checked=point.done||false;
  $('editor').showModal();
  $('editor').querySelector('.fields').scrollTop=0;
  $('name').focus();
}
$('cancel').onclick=$('cancelTop').onclick=()=>$('editor').close();
function formError(text,id) {
  $('formError').textContent=text;
  $('formError').hidden=false;
  if(id) {
    $(id).setAttribute('aria-invalid','true');
    $(id).setAttribute('aria-describedby','formError');
    $(id).focus();
  }
}
$('record').oninput=e=>{
  e.target.removeAttribute('aria-invalid');
  e.target.removeAttribute('aria-describedby');
  $('formError').hidden=true;
};
$('record').onsubmit=e=>{
  e.preventDefault();
  const x=$('x').valueAsNumber, y=$('y').valueAsNumber;
  if(!$('name').value.trim())return formError('請輸入巡點名稱。','name');
  if(!inRange(x,900))return formError('X 座標請輸入 0 到 900 之間的數值。','x');
  if(!inRange(y,600))return formError('Y 座標請輸入 0 到 600 之間的數值。','y');
  const old=currentPoint(editing);
  let counter=work.points.length+1;
  while(currentPoint('point-'+counter)||removals.some(d=>d.point.id==='point-'+counter))counter++;
  const id=old?.id??('point-'+counter);
  const note=old && old.note.replace(/\r\n?/g,'\n')===$('note').value?old.note:$('note').value;
  const point={...old,id,name:$('name').value,x,y,note,done:$('done').checked};
  const points=old?work.points.map(p=>p.id===id?point:p):[...work.points,point];
  if(!commit({...work,points,selectedId:id}))return formError('未能儲存至本機，請釋放儲存空間後再次儲存。');
  $('editor').close();
  clearPick();
  render();
  if(!old || old.x!==x || old.y!==y)showOnMap(point);
  reveal(id,true);
  announce(point.name+' 已儲存');
};
$('remove').onclick=()=>{
  const index=work.points.findIndex(p=>p.id===editing);
  const point=work.points[index];
  const points=work.points.filter(p=>p.id!==editing);
  const selectedId=points[index]?.id??points.at(-1)?.id??null;
  if(!commit({...work,points,selectedId},[...removals,{index,point}]))
    return formError('未能儲存變更，請釋放儲存空間後再試。');
  $('editor').close();
  render();
  reveal(selectedId);
  $('undo').focus();
  announce($('deleted').textContent+'，可復原。');
};
$('undo').onclick=()=>{
  const {point,index}=removals.at(-1);
  const points=work.points.slice();
  points.splice(index,0,point);
  if(!commit({...work,points,selectedId:point.id},removals.slice(0,-1)))return;
  render();
  showOnMap(point);
  reveal(point.id,true);
  announce('已復原 '+point.name);
};


let incoming=null;
function transferDialog(mode,summary,error='') {
  const exporting=mode==='export';
  $('transferTitle').textContent=exporting?'匯出巡點紀錄':'匯入交接檔';
  $('downloads').hidden=!exporting;
  $('importActions').hidden=exporting;
  $('replace').hidden=mode!=='replace';
  $('chooseAgain').hidden=mode!=='error';
  $('summary').textContent=summary;
  $('importError').hidden=!error;
  $('importError').textContent=error;
  if(!$('transfer').open)$('transfer').showModal();
  $(exporting?'json':(mode==='error'?'chooseAgain':'cancelImport')).focus();
}
$('cancelImport').onclick=$('closeTransfer').onclick=()=>$('transfer').close();
$('export').onclick=()=>transferDialog('export','海風展館 · 共 '+work.points.length+' 個巡點，已完成 '+doneCount(work)+' 個');
function download(ext) {
  const round={...work,view:viewNow()};
  const fields=['id','name','x','y','note','done'];
  const csvCell=value=>{
    const raw=String(value);
    return /[",\r\n]/.test(raw)?'"'+raw.replaceAll('"','""')+'"':raw;
  };
  const body=ext==='json'?JSON.stringify(round,null,2):[
    fields.join(','),
    ...round.points.map(p=>fields.map(k=>csvCell(p[k])).join(','))
  ].join('\r\n')+'\r\n';
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([body],{type:(ext==='json'?'application/json':'text/csv')+';charset=utf-8'}));
  link.download='海風展館-'+(ext==='json'?'巡點交接':'巡點清單')+'.'+ext;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  $('transfer').close();
}
$('json').onclick=()=>download('json');
$('csv').onclick=()=>download('csv');
$('import').onclick=$('chooseAgain').onclick=()=>{
  $('transfer').close();
  $('file').value='';
  $('file').click();
};
function receive() {
  if(!commit(incoming,[])) {
    transferDialog('replace','本機原有資料已保留。','本機儲存失敗，請釋放儲存空間後再試。');
    return;
  }
  incoming=null;
  $('transfer').close();
  clearPick();
  expand(false);
  setView(work.view);
  render();
  $('list').scrollTop=0;
  reveal(work.selectedId,true);
  if(work.selectedId===null)$('map').focus();
  announce('已匯入 '+work.points.length+' 個巡點');
}
$('replace').onclick=receive;
$('file').onchange=async()=>{
  const file=$('file').files[0];
  if(!file)return;
  try {
    incoming=validate(JSON.parse(await file.text()));
  } catch(error) {
    incoming=null;
    transferDialog('error','未匯入「'+file.name+'」。原有巡點已保留。',
      error instanceof SyntaxError?'請選擇格式正確的 JSON 交接檔。':error.message);
    return;
  }
  if(!work.points.length&&!removals.length)receive();
  else transferDialog('replace','「'+file.name+'」有 '+incoming.points.length+' 個巡點，已完成 '+doneCount(incoming)+' 個。匯入後將取代本機的 '+work.points.length+' 個巡點與刪除紀錄。');
};
render();
reveal(work.selectedId);
for(const id of ['import','export','add','home']) $(id).disabled=false;

