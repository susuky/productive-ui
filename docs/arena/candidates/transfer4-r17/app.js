'use strict';
const $ = id => document.getElementById(id);
const paths = {
  import: 'M12 16V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5',
  export: 'M12 3v13m-5-5 5 5 5-5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5',
  down: 'm6 9 6 6 6-6',
  file: 'M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9ZM13 2v7h7M8 13h8m-8 4h5',
  table: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M3 9h18M3 15h18M10 9v12',
  fit: 'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',
  locate: 'M12 2v4m0 12v4M2 12h4m12 0h4M12 4a8 8 0 1 0 .1 0ZM12 10a2 2 0 1 0 .1 0Z',
  plus: 'M5 12h14M12 5v14',minus:'M5 12h14',
  addPin: 'M15 15c-1 2-3 4-5 6-5-5-7-8-7-12a7 7 0 0 1 14 0M10 6.5a2.5 2.5 0 1 0 .01 0M19 11v7m-3.5-3.5h7',
  search: 'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
  x: 'M6 6l12 12M18 6 6 18',undo:'m8 5-5 5 5 5M3 10h11a6 6 0 0 1 0 12',
  more: 'M5 11a1 1 0 1 0 .01 0M12 11a1 1 0 1 0 .01 0M19 11a1 1 0 1 0 .01 0',
  layers:'m12 3 10 5-10 5L2 8Zm10 9-10 5-10-5m20 4-10 5-10-5',
  floor:'M3 3h18v18H3ZM10 3v4m0 5v9m0-9h6m3 0h2',
  back:'m15 5-7 7 7 7',trash:'M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  check:'m5 12 5 5 9-10',saved:'M9 14l3 3 5-6m-10 7H6a4 4 0 0 1 0-8 6.5 6.5 0 0 1 12.8-.5A4.5 4.5 0 0 1 18 18h-1'
};
const icon = name => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
for (const el of document.querySelectorAll('[data-icon]')) el.outerHTML = icon(el.dataset.icon);

const storageKey = 'venue-round:' + location.pathname.replace(/index\.html$/, '');
const bounds = L.latLngBounds([[0,0],[600,900]]);
const map = L.map('map',{crs:L.CRS.Simple, minZoom:-2, maxZoom:4, keyboard:true, zoomControl:false, zoomSnap:0, trackResize:false});
window.venueMap = map;
const layers = {'平面圖': L.imageOverlay('floor.svg',bounds), '分區圖': L.imageOverlay('zones.svg',bounds)};
const control = L.control.layers(layers,null,{collapsed:false}).addTo(map);
$('layers').append(control.getContainer());
map.on('baselayerchange',()=>{
  for (const label of $('layers').querySelectorAll('label')) {
    const text = label.querySelector('span span');
    if(!text.querySelector('svg')) text.insertAdjacentHTML('afterbegin',icon(text.textContent.trim()==='平面圖' ? 'floor' : 'layers'));
  }
});
map.attributionControl.addAttribution('Venue plan · Productive UI');

let round, demo = false, removed = [], sequence = 1;
let placing = false, picked = null, draft = null, filter = 'all', syncing = false;
let pins = [], rows = [], dot = null, toastTimer;
const current = () => round.points.findIndex(p=>p.id===round.selectedId);
const layerName = () => map.hasLayer(layers['分區圖']) ? '分區圖' : '平面圖';
const view = () => {
  const c=map.getCenter();
  return {center:[c.lat,c.lng],zoom:map.getZoom(),layer:layerName()};
};

function saveStatus() {
  const dirty=draft?.dirty;
  $('save-state').classList.toggle('unsaved',!!dirty);
  $('save-state').innerHTML=dirty?'變更尚未儲存':icon('saved')+'已儲存在本機';
}
function persist() {
  if (syncing || !round) return;
  try {
    localStorage.setItem(storageKey,JSON.stringify({round,demo,removed,sequence}));
    saveStatus();
  } catch {
    $('save-state').textContent='本機儲存失敗，請匯出交接檔';
  }
}
function say(message, undo=false) {
  clearTimeout(toastTimer);
  $('toast').querySelector('span').textContent=message;
  $('restore').hidden=!undo;
  $('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,undo ? 6500 : 2700);
}
function ask(title, details, action, callback) {
  $('question').textContent=title;
  $('explain').textContent=details;
  $('yes').textContent=action;
  $('yes').onclick=()=>{ $('dialog').close(); callback(); };
  $('no').onclick=()=>$('dialog').close();
  $('dialog').showModal();
}
function home() {
  const size=map.getSize();
  const pad = [Math.min(size.x*.027,34),Math.min(size.y*.13,76)];
  map.fitBounds(bounds,{padding:pad,animate:false});
}
function changeView() {
  if (!round || syncing) return;
  round.view=view();
  persist();
}
function zoomButtons(){
  $('zoom-in').disabled=map.getZoom()>=map.getMaxZoom();
  $('zoom-out').disabled=map.getZoom()<=map.getMinZoom();
}
map.on('moveend baselayerchange',changeView);
map.on('zoomend',()=>{zoomButtons(); drawPins();});
$('home').onclick=()=>{home();clearProbe();};
$('zoom-in').onclick=()=>map.zoomIn();
$('zoom-out').onclick=()=>map.zoomOut();
new ResizeObserver(()=>{
  if (!round) return;
  syncing=true;
  const {center,zoom}=round.view;
  map.invalidateSize({pan:false});
  map.setView(center,zoom,{animate:false,reset:true});
  syncing=false;
}).observe($('map'));

function inspect(x,y) {
  picked={x,y};
  $('position').value='X '+x.toFixed(3)+' · Y '+y.toFixed(3);
  $('add-here').hidden=!bounds.contains([y,x]) || !!draft;
}
function clearProbe(){
  picked=null;
  if (dot) dot.remove();
  dot=null;
  $('position').value='點選地圖查看座標';
  $('add-here').hidden=true;
}
function placeMode(on){
  placing=on;
  $('place-instruction').hidden=!on;
  $('map').classList.toggle('placing',on);
  $('new').innerHTML=on ? icon('x')+'取消新增' : icon('addPin')+'新增巡點';
  if(on){ clearProbe(); $('map').focus({preventScroll:true}); }
}
function pointAt(latlng){
  const x=+latlng.lng.toFixed(6),y=+latlng.lat.toFixed(6);
  clearProbe();
  inspect(x,y);
  if (placing && bounds.contains([y,x])) return startPoint();
  if (placing) say('請選擇展館圖面範圍內的位置');
  dot=L.circleMarker([y,x],{radius:5,weight:2,color:'white',fillOpacity:1,fillColor:'#263f44',interactive:false}).addTo(map);
}
map.on('click',e=>pointAt(e.latlng));
$('map').addEventListener('keydown',e=>{
  if(e.key==='Enter' && e.target===$('map')) pointAt(map.getCenter());
});
$('new').onclick=()=>placeMode(!placing);
$('cancel-place').onclick=()=>placeMode(false);
$('add-here').onclick=startPoint;
function startPoint(){
  const {x,y}=picked;
  placeMode(false);
  edit({name:'',x,y,note:'',done:false});
}

// Displace only the symbols. Each stem terminates at its record's actual location.
function drawPins(){
  pins.forEach(m=>m.remove());
  pins=[];
  if(!round || syncing) return;
  const points=round.points.slice();
  if (draft) points[draft.index]=draft.point;
  const pixels=points.map(p=>map.project([p.y,p.x]));
  const occupied=[];
  const diameter=innerWidth<740 ? 28 : 34;
  const gap=diameter+7;
  points.forEach((p,index)=>{
    const pos=pixels[index];
    const near=pixels.filter(q=>q.distanceTo(pos)<gap);
    let dx=near.length===2 ? (near[0].x<near[1].x ? 1 : -1)*(near[0]===pos ? -1 : 1)*gap/2 : 0;
    let dy=near.length===2 ? diameter*.99 : -(diameter*.9);
    for(let ring=1;occupied.some(q=>q.distanceTo(pos.add([dx,dy]))<gap);ring++){
      const radius=Math.ceil(ring/8)*gap;
      dx=Math.cos(ring*Math.PI/4)*radius;
      dy=Math.sin(ring*Math.PI/4)*radius;
    }
    occupied.push(pos.add([dx,dy]));
    const active=draft ? index===draft.index : p.id===round.selectedId;
    const cls=(p.done?' done':'')+(active?' active':'')+(p.id===undefined?' draft':'');
    const stem='width:'+Math.hypot(dx,dy)+'px;transform:rotate('+Math.atan2(-dy,-dx)+'rad)';
    const html='<span class="stem'+cls+'" style="'+stem+'"></span><span class="pin'+cls+'">'+(index+1)+(p.done?icon('check'):'')+'</span>';
    const marker=L.marker([p.y,p.x],{
      icon:L.divIcon({html,className:'point-pin',iconSize:[diameter,diameter],iconAnchor:[diameter/2-dx,diameter/2-dy]}),
      riseOnHover:true,autoPanOnFocus:false,zIndexOffset:active?1000:0
    }).addTo(map);
    pins.push(marker);
    const title=p.name || '新增巡點';
    const el=marker.getElement();
    el.setAttribute('aria-label',(index+1)+' '+title+'，'+(p.done?'已完成':'待巡')+'，X '+p.x+' Y '+p.y);
    el.setAttribute('aria-pressed',String(active));
    const label=document.createElement('span');
    label.textContent=title;
    marker.bindTooltip(label,{direction:'top',opacity:1,offset:[dx,dy-diameter/2-3]});
    marker.on('mouseover',()=>rows[index]?.classList.add('over'));
    marker.on('mouseout',()=>rows[index]?.classList.remove('over'));
    el.addEventListener('keydown',e=>{
      if(e.key!=='Enter' && e.key!==' ') return;
      e.preventDefault();
      e.stopPropagation();
      marker.fire('click');
      if(draft?.index===index) $('name').focus({preventScroll:true});
    });
    marker.on('click',()=>{
      if(placing) return pointAt(marker.getLatLng());
      if(draft?.index===index){inspect(p.x,p.y);return;}
      leave(()=>edit(round.points[index]));
    });
  });
}

function drawList(reveal=false) {
  const points=round.points;
  const done=points.filter(p=>p.done).length;
  const counts={all:points.length,open:points.length-done,done};
  for(const b of $('filters').querySelectorAll('[data-filter]')){
    b.querySelector('span').textContent=counts[b.dataset.filter];
    b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
  }
  $('progress').innerHTML='<span class="ring" style="--p:'+(points.length ? done/points.length*100 : 0)+'%"></span><span>'+(demo?'範例 · ':'')+'已完成 <b>'+done+' / '+points.length+'</b></span>';
  $('start').hidden=!demo;
  $('undo').hidden=!removed.length;
  const query=$('query').value.trim().toLowerCase();
  $('list').replaceChildren();
  rows=[];
  points.forEach((p,i)=>{
    if(filter==='open' && p.done || filter==='done' && !p.done) return;
    if(query && ![p.name,p.id,p.note].some(s=>String(s).toLowerCase().includes(query))) return;
    const li=document.createElement('li');
    rows[i]=li;
    li.classList.toggle('selected',p.id===round.selectedId);
    li.innerHTML='<button class="open-row"><span class="num'+(p.done?' done':'')+'">'+(i+1)+'</span><span class="info"><strong></strong><small></small></span></button><button class="toggle" role="checkbox">'+icon('check')+'</button>';
    li.querySelector('strong').textContent=p.name;
    li.querySelector('small').textContent=p.note.trim().replace(/\n+/g,' · ') || 'X '+p.x+'   Y '+p.y;
    const open=li.querySelector('.open-row');
    open.setAttribute('aria-current',String(p.id===round.selectedId));
    open.title=p.name+' · X '+p.x+' Y '+p.y+' · '+p.id;
    open.onclick=()=>edit(p);
    const toggle=li.querySelector('.toggle');
    toggle.setAttribute('aria-checked',String(p.done));
    toggle.title=p.done?'改為待巡':'標記完成';
    toggle.setAttribute('aria-label',(i+1)+' '+p.name+'，'+toggle.title);
    toggle.onclick=()=>{
      p.done=!p.done;
      round.selectedId=p.id;
      demo=false;
      persist();
      drawPins();
      drawList();
      (rows[i] || rows.find((r,j)=>r&&j>i) || rows.filter(Boolean).at(-1))?.querySelector('.toggle').focus({preventScroll:true});
    };
    function highlight(on){ pins[i]?.getElement()?.querySelector('.pin').classList.toggle('over',on); }
    li.onmouseenter=()=>highlight(true);
    li.onmouseleave=()=>highlight(false);
    $('list').append(li);
  });
  $('empty').hidden=!!$('list').children.length;
  $('empty').innerHTML=points.length ? icon('search')+(query?'沒有符合的巡點':filter==='open'?'全部巡點已完成':'還沒有已完成的巡點') : icon('addPin')+'<strong>尚未建立巡點</strong>按「新增巡點」，再點選地圖位置';
  if(reveal) rows[current()]?.scrollIntoView({block:'nearest'});
}
for(const b of $('filters').querySelectorAll('[data-filter]')) b.onclick=()=>{
  filter=b.dataset.filter;drawList();$('records').scrollTop=0;
};
function search(on) {
  $('filters').hidden=on;
  $('search').hidden=!on;
  filter='all';
  $('query').value='';
  if(on) $('query').focus();
  drawList();
}
$('find').onclick=()=>search(true);
$('dismiss-search').onclick=()=>search(false);
$('query').oninput=()=>drawList();

function edit(record) {
  placeMode(false);
  $('toast').hidden=true;
  clearProbe();
  const adding=record.id===undefined;
  const index=adding ? round.points.length : round.points.indexOf(record);
  draft={point:{...record},index,dirty:adding};
  if(adding) saveStatus();
  if(!adding){
    round.selectedId=record.id;
    persist();
  }
  $('overview').hidden=true;
  $('detail').hidden=false;
  $('delete').hidden=adding;
  $('record-name').textContent=adding?'新增巡點':'巡點紀錄';
  $('save').textContent=adding?'新增巡點':'儲存變更';
  $('record-id').textContent=adding?'':'ID · '+record.id;
  $('num').textContent=index+1;
  $('num').className='num'+(record.done?' done':'');
  for(const key of ['name','note','x','y']) $(key).value=record[key];
  $('name').setCustomValidity('');
  $('done').checked=record.done;
  $('form').querySelector('.fields').scrollTop=0;
  inspect(record.x,record.y);
  drawPins();
  requestAnimationFrame(()=>{
    if(!draft) return;
    bringIntoView();
    if(adding) $('name').focus({preventScroll:true});
  });
}
function bringIntoView() {
  const {x,y}=draft.point;
  map.panInside([y,x],{paddingTopLeft:[48,75],paddingBottomRight:[48,65],animate:false});
}
document.querySelector('.workspace').addEventListener('transitionend',e=>{
  if(draft && e.propertyName==='flex-basis') requestAnimationFrame(()=>{if(draft) bringIntoView();});
});
$('locate').onclick=()=>{
  const {x,y}=draft.point;
  map.setView([y,x],map.getZoom(),{animate:false,reset:true});
  inspect(x,y);
};
$('form').oninput=e=>{
  const el=e.target, key=el.id;
  draft.dirty=true;
  saveStatus();
  if(key==='name') el.setCustomValidity(el.value.trim()?'':'請輸入巡點名稱');
  if(key==='x'||key==='y'){
    if(!el.validity.valid) return;
    draft.point[key]=el.valueAsNumber;
    clearProbe();
    inspect(draft.point.x,draft.point.y);
  } else {
    draft.point[key]=key==='done' ? el.checked : el.value;
  }
  if(key==='done') $('num').classList.toggle('done',el.checked);
  if(key!=='note') drawPins();
};
function leave(callback){
  if(draft?.dirty) ask('放棄這次編輯？','這筆巡點的變更尚未儲存。','放棄變更',callback);
  else callback();
}
function listView(reveal=false) {
  draft=null;
  persist();
  clearProbe();
  $('overview').hidden=false;
  $('detail').hidden=true;
  drawPins();
  drawList(reveal);
}
$('back').onclick=()=>leave(()=>listView(true));
$('cancel').onclick=()=>listView(true);
function saveRecord() {
  if(!$('form').reportValidity()) return false;
  const {point,index}=draft;
  if(point.id===undefined){
    do { point.id='point-'+sequence++; }
    while(round.points.some(p=>p.id===point.id) || removed.some(r=>r.point.id===point.id));
  }
  round.points[index]=point;
  round.selectedId=point.id;
  demo=false;
  search(false);
  listView(true);
  say('已儲存巡點');
  return true;
}
$('form').onsubmit=e=>{e.preventDefault();saveRecord();};
$('delete').onclick=()=>{
  const index=draft.index;
  const [point]=round.points.splice(index,1);
  removed.push({point,index});
  round.selectedId=null;
  demo=false;
  listView();
  say('已刪除「'+point.name+'」',true);
};
$('restore').onclick=$('undo').onclick=()=>{
  if(!removed.length) return;
  const {point,index}=removed.pop();
  round.points.splice(index,0,point);
  round.selectedId=point.id;
  search(false);
  listView(true);
  say('已復原「'+point.name+'」');
};

const menus=[['export','exports'],['more','options']];
function closeMenus(){
  for(const [trigger,id] of menus){
    $(trigger).setAttribute('aria-expanded','false');
    $(id).hidden=true;
  }
}
for(const [trigger,id] of menus) $(trigger).onclick=()=>{
  const open=$(id).hidden;
  closeMenus();
  $(id).hidden=!open;
  $(trigger).setAttribute('aria-expanded',String(open));
};
document.addEventListener('click',e=>{
  if(!menus.some(([trigger])=>$(trigger).contains(e.target))) closeMenus();
});
document.addEventListener('keydown',e=>{
  if($('dialog').open) return;
  if(e.key==='Escape'){
    if(menus.some(([,id])=>!$(id).hidden)) closeMenus();
    else if(placing) placeMode(false);
    else if(draft) $('back').click();
    else if(!$('search').hidden) search(false);
    else clearProbe();
  }
  if(!draft && removed.length && (e.metaKey||e.ctrlKey) && e.key==='z' && e.target.tagName!=='INPUT'){
    e.preventDefault();$('undo').click();
  }
});

function loadRound(data,{example=false,overview=false,deletions=[],next=1}={}) {
  syncing=true;
  placeMode(false);
  $('toast').hidden=true;
  round=data;
  removed=deletions;sequence=next;demo=example;
  const layer=layers[data.view.layer];
  for(const l of Object.values(layers)) if(l!==layer) l.remove();
  layer.addTo(map);
  if(overview) home();
  else map.setView(data.view.center,data.view.zoom,{animate:false,reset:true});
  if(overview) round.view=view();
  search(false);
  syncing=false;
  zoomButtons();
  listView(true);
}

function validRound(data) {
  if(data?.format!=='map-rounds/v1' || data.venue!=='海風展館' || !Array.isArray(data.points)) return false;
  const ids=new Set();
  for (const p of data.points){
    if(!p || !(typeof p.id==='string' && p.id.length || Number.isFinite(p.id)) || ids.has(p.id) || typeof p.name!=='string' || typeof p.note!=='string' ||
       !Number.isFinite(p.x) || !Number.isFinite(p.y) || !bounds.contains([p.y,p.x]) || typeof p.done!=='boolean') return false;
    ids.add(p.id);
  }
  const v=data.view;
  return (data.selectedId===null || ids.has(data.selectedId)) && Array.isArray(v?.center) && v.center.length===2 &&
    v.center.every(Number.isFinite) && Number.isFinite(v.zoom) && v.zoom>=-2 && v.zoom<=4 && Object.hasOwn(layers,v.layer);
}
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];
  e.target.value='';
  if(!file) return;
  let incoming;
  try {
    incoming=JSON.parse(await file.text());
    if(!validRound(incoming)) throw new Error();
  } catch {
    say('交接檔格式有誤，請選擇海風展館的 JSON 檔');
    return;
  }
  const count=incoming.points.filter(p=>p.done).length;
  ask('匯入交接檔？',file.name+' · '+incoming.points.length+' 筆巡點，已完成 '+count+' 筆。匯入後將取代目前清單。','確認匯入',()=>{
    loadRound(incoming);
    say('已匯入 '+incoming.points.length+' 筆巡點');
  });
};
function download(filename,content,type){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
  link.download=filename;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function finishEditing(){
  return !draft || (draft.point.id!==undefined && !draft.dirty) || saveRecord();
}
$('json').onclick=()=>{
  if(!finishEditing()) return;
  download('海風展館-交接.json',JSON.stringify(round,null,2),'application/json');
};
$('csv').onclick=()=>{
  if(!finishEditing()) return;
  const columns=['id','name','x','y','note','done'];
  function escape(value){
    const text=String(value);
    return /[,"\r\n]/.test(text)?'"'+text.replaceAll('"','""')+'"':text;
  }
  const lines=round.points.map(p=>columns.map(k=>escape(p[k])).join(','));
  download('海風展館-巡點.csv',[columns.join(','),...lines].join('\r\n')+'\r\n','text/csv');
};
const sample=()=>fetch('samples/round.json').then(r=>r.json());
$('sample').onclick=()=>ask('載入範例？','將以 6 筆範例紀錄取代目前清單。','載入範例',async()=>loadRound(await sample(),{example:true}));
$('start').onclick=$('blank').onclick=()=>ask('建立空白清單？','目前的巡點與刪除紀錄將清空。如需保留進度，請先匯出交接檔。','建立空白清單',()=>{
  loadRound({format:'map-rounds/v1',venue:'海風展館',points:[],selectedId:null,view:{layer:'平面圖'}},{overview:true});
});
async function init(){
  let local;
  try{ local=JSON.parse(localStorage.getItem(storageKey)); }catch{}
  if(validRound(local?.round)){
    loadRound(local.round,{example:local.demo,deletions:local.removed,next:local.sequence});
    return;
  }
  const initial=await sample();
  initial.selectedId=null;
  loadRound(initial,{example:true,overview:true});
}
init();
