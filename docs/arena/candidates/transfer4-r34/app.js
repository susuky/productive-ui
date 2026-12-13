'use strict';
const $ = id => document.getElementById(id);
const symbols = {
  upload:'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 15V3m-5 5 5-5 5 5',
  download:'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 3v12m-5-5 5 5 5-5',
  down:'M6 9l6 6 6-6', next:'m9 6 6 6-6 6', plus:'M5 12h14M12 5v14',
  home:'M9 3H4a1 1 0 0 0-1 1v5m12-6h5a1 1 0 0 1 1 1v5M3 15v5a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-5M8 8h8v8H8Z',
  sample:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16',
  pin:'M12 22s8-8 8-13A8 8 0 1 0 4 9c0 5 8 13 8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  close:'M6 6l12 12M6 18 18 6', check:'m5 12 5 5 9-10',
  edit:'M15 5 4 16l-1 5 5-1L20 8a3 3 0 0 0-4-4ZM13 7l4 4',
  remove:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  undo:'m8 5-5 5 5 5m-5-5h11a6 6 0 0 1 0 12h-2',
  saved:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-15 0 3.5 3.5L17 9',
  handoff:'M19 12V7l-4-4H4v18h8M14 3v6h5m-5 9h8m-3-3 3 3-3 3',
  table:'M3 4h18v16H3zM3 9h18M3 15h18M10 9v11',
};
const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[name]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML=icon(el.dataset.icon));

const key = 'venue-rounds:'+location.pathname.replace(/index\.html$/, '');
const bounds = [[0,0],[600,900]];
const layers = {'平面圖':L.imageOverlay('floor.svg',bounds),'分區圖':L.imageOverlay('zones.svg',bounds)};
const map = L.map('map',{
  crs:L.CRS.Simple,minZoom:-2,maxZoom:4,keyboard:true,zoomSnap:0,
  zoomControl:false,zoomAnimation:false,trackResize:false
});
window.venueMap=map;
let work = {format:'map-rounds/v1',venue:'海風展館',points:[],selectedId:null,view:null};
let trash=[],draft=null,restoring=false,fit=true;
let loaded;
try {loaded=JSON.parse(localStorage.getItem(key));} catch {}
if (loaded) ({work,trash,draft,fit}=loaded);
const pointById = id => work.points.find(p=>p.id===id);
const num = i => String(i+1).padStart(2,'0');
function persist(){
  const status=$('storage');
  try {
    localStorage.setItem(key,JSON.stringify({work,trash,draft,fit}));
    if(!status.children.length||status.classList.contains('failure')){
      status.classList.remove('failure');
      status.innerHTML=icon('saved')+'<span class="saved">已儲存於本機</span>';
    }
  } catch {
    status.classList.add('failure');
    status.innerHTML='<button type="button">本機儲存失敗 · 重試</button>';
    status.firstChild.onclick=persist;
  }
}
function fullView(){
  fit=true;
  map.fitBounds(bounds,{padding:[8,Math.min(map.getSize().y*.18,48)],animate:false});
  fit=true;
  saveView();
}
function saveView(){
  if(restoring)return;
  const c=map.getCenter();
  work.view={center:[c.lat,c.lng],zoom:map.getZoom(),layer:map.hasLayer(layers['分區圖'])?'分區圖':'平面圖'};
  persist();
}
function restoreView(){
  restoring=true;
  const base=layers[work.view?.layer||'平面圖'];
  Object.values(layers).forEach(l=>{if (l!==base&&map.hasLayer(l))map.removeLayer(l)});
  base.addTo(map);
  if(work.view)map.setView(work.view.center,work.view.zoom,{animate:false,reset:true});
  else fullView();
  restoring=false;
}
restoreView();
L.control.layers(layers,null,{collapsed:false,position:'topleft'}).addTo(map);
L.control.zoom({position:'topright',zoomInTitle:'放大',zoomOutTitle:'縮小'}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');
map.on('moveend',()=>{
  if(restoring)return;
  fit=false;
  saveView(); drawMarkers();
});
map.on('baselayerchange',saveView);
$('home').onclick=()=>{clearPosition();fullView()};
saveView();
new ResizeObserver(()=>{
  const size=map.getSize();
  if(size.x===$('map').clientWidth && size.y===$('map').clientHeight)return;
  const center=map.getCenter(),zoom=map.getZoom();
  restoring=true;
  map.invalidateSize({pan:false});
  if(fit)fullView();
  else map.setView(center,zoom,{animate:false,reset:true});
  restoring=false;
  saveView();drawMarkers();
}).observe($('canvas'));

let picked=null,placing=false,cursor=null;
function clearPosition(){
  if(cursor)cursor.remove();
  cursor=picked=null;
  placing=false;
  $('pick').hidden=$('location').hidden=true;
  $('canvas').classList.remove('picking');
  $('add').innerHTML=icon('plus')+'新增巡點';
}
function locate(latlng,openNow){
  clearPosition();
  picked={x:latlng.lng,y:latlng.lat};
  $('position').value='X '+picked.x.toFixed(3)+' · Y '+picked.y.toFixed(3);
  $('location').hidden=false;
  cursor=L.marker(latlng,{keyboard:false,interactive:false,icon:L.divIcon({className:'cursor-pin',iconSize:[18,18]})}).addTo(map);
  if(openNow)openEditor(picked);
}
map.on('click',e=>locate(e.latlng,placing));
$('map').addEventListener('keydown',e=>{
  if(e.target===$('map') && e.key==='Enter'){
    e.preventDefault();
    if(picked)openEditor(picked);else locate(map.getCenter(),true);
  }
});
$('add').onclick=()=>{
  if(picked)return openEditor(picked);
  if(placing)return clearPosition();
  placing=true;
  $('add').innerHTML=icon('close')+'取消新增';
  $('pick').hidden=false;
  $('canvas').classList.add('picking');
  $('map').focus({preventScroll:true});
};
$('clear').onclick=()=>{clearPosition();$('add').focus()};
$('here').onclick=()=>locate(map.getCenter(),true);
$('createHere').onclick=()=>openEditor(picked);

// A badge may be displaced for legibility. Leaflet always owns the true coordinate.
const markers=new Map();
const pos=p=>[p.y,p.x];
function drawMarkers(){
  const points=work.points;
  const locations=points.map(p=>map.latLngToContainerPoint(pos(p)));
  const occupied=[];
  const size=map.getSize();
  const inset=$('map').getBoundingClientRect();
  const controls=[...document.querySelectorAll('#home,.leaflet-control-layers,.leaflet-control-zoom')].map(el=>{
    const r=el.getBoundingClientRect();
    return {l:r.left-inset.left,t:r.top-inset.top,r:r.right-inset.left,b:r.bottom-inset.top};
  });
  for(const [id,mark] of markers){
    if(!pointById(id)){mark.remove();markers.delete(id)}
  }
  const focused=document.activeElement?.closest('.point-marker')?.dataset.id;
  points.forEach((p,i)=>{
    const origin=locations[i];
    const inView=origin.x>=0&&origin.y>=0&&origin.x<size.x&&origin.y<size.y;
    const near=locations.findIndex((l,j)=>i!==j&&Math.abs(l.x-origin.x)<44&&Math.abs(l.y-origin.y)<44);
    const offsets=near>=0 ? [[origin.x===locations[near].x?(i<near?-28:28):origin.x<locations[near].x?-28:28,0]] : [[0,0]];
    for(let n=1;n<=5;n++){
      const d=47*n;
      offsets.push([d,0],[-d,0],[0,d],[0,-d],[d,d],[-d,d],[d,-d],[-d,-d]);
    }
    const [dx,dy]=offsets.find(([x,y])=>{
      const a=origin.x+x,b=origin.y+y;
      if(inView&&(a<22||a>size.x-22||b<22||b>size.y-24||controls.some(r=>a>r.l-22&&a<r.r+22&&b>r.t-22&&b<r.b+22)))return false;
      return !occupied.some(([u,v])=>Math.abs(a-u)<44&&Math.abs(b-v)<44);
    })||[0,0];
    occupied.push([origin.x+dx,origin.y+dy]);
    const active=work.selectedId===p.id;
    const stem=(dx||dy)?'<svg class="stem" aria-hidden="true"><line x2="'+(-dx)+'" y2="'+(-dy)+'" stroke="#234745" stroke-width="2"/><circle cx="'+(-dx)+'" cy="'+(-dy)+'" r="3.5" stroke="white" fill="#234745"/></svg>':'';
    const badge=L.divIcon({
      className:'point-marker'+(active?' active':'')+(p.done?' done':''),
      html:stem+'<span class="badge">'+num(i)+(p.done?'<span class="tick">'+icon('check')+'</span>':'')+'</span>',
      iconSize:[44,44],iconAnchor:[22-dx,22-dy]
    });
    const label=num(i)+' '+p.name+'，'+(p.done?'已完成':'待巡')+'，X '+p.x+'，Y '+p.y;
    let marker=markers.get(p.id);
    if(!marker){
      marker=L.marker(pos(p),{icon:badge,keyboard:true,title:label,autoPanOnFocus:false}).addTo(map);
      marker.on('click',()=>select(p.id,false));
      markers.set(p.id,marker);
    } else marker.setLatLng(pos(p)).setIcon(badge);
    marker.setZIndexOffset(active?500:0);
    const el=marker.getElement();
    el.dataset.id=p.id;
    el.title=label;
    el.setAttribute('aria-label',label);
    el.setAttribute('aria-pressed',String(active));
    el.tabIndex=inView?0:-1;
    el.onkeydown=e=>{
      if(e.key===' '||e.key==='Enter'){
        e.preventDefault();e.stopPropagation();select(p.id,false);
      }
    };
    if(focused===String(p.id)&&inView)el.focus({preventScroll:true});
  });
}

function record(p,i){
  const selected=p.id===work.selectedId;
  const li=document.createElement('li');
  li.className='record'+(selected?' selected':'')+(p.done?' done':'');
  li.dataset.id=p.id;
  li.innerHTML='<div class="recordLine"><button class="inspect" type="button"><span class="badge">'+num(i)+'</span><span class="meta"><span class="name"></span><small></small></span></button><button class="toggle" type="button" role="checkbox"><span class="box">'+(p.done?icon('check'):'')+'</span>'+(p.done?'已完成':'待巡')+'</button></div>';
  const query=sel=>li.querySelector(sel);
  const inspect=query('.inspect');
  query('.name').textContent=p.name;
  query('small').textContent='X '+p.x+'　Y '+p.y;
  inspect.setAttribute('aria-expanded',String(selected));
  inspect.onclick=()=>select(p.id,true);
  const toggle=query('.toggle');
  toggle.setAttribute('aria-label',num(i)+' '+p.name+'，標記完成');
  toggle.setAttribute('aria-checked',String(p.done));
  toggle.onclick=()=>{
    p.done=!p.done;
    persist();
    replaceRows([i]);updateHeader();drawMarkers();
    reveal(i,'.toggle');
    $('live').textContent=num(i)+' '+p.name+(p.done?' 已完成':' 改為待巡');
  };
  if(selected){
    li.insertAdjacentHTML('beforeend','<div class="detail"><p class="fullNote"></p><div class="actions"><button class="edit" type="button">'+icon('edit')+'編輯</button><button class="delete" type="button">'+icon('remove')+'刪除</button></div></div>');
    query('.fullNote').textContent=p.note;
    query('.fullNote').hidden=!p.note;
    query('.edit').onclick=()=>openEditor(p);
    query('.delete').onclick=()=>removePoint(i);
  } else if(p.note){
    const preview=document.createElement('span');
    preview.className='preview';preview.textContent=p.note;
    query('.meta').append(preview);
  }
  return li;
}
function replaceRows(indices){
  for(const i of new Set(indices))if(i>=0)$('list').children[i].replaceWith(record(work.points[i],i));
}
function updateHeader(){
  const n=work.points.length,done=work.points.filter(p=>p.done).length;
  $('list').hidden=$('progress').hidden=!n;
  $('empty').hidden=!!n;
  $('completed').textContent='已完成 '+done+' / '+n;
  $('remaining').textContent=n===done?'全部完成':'待巡 '+(n-done);
  document.querySelector('progress').max=n||1;
  document.querySelector('progress').value=done;
  $('trash').hidden=!trash.length;
  if(trash.length){
    const {p,i}=trash.at(-1);
    $('deleted').textContent='已刪除 '+num(i)+' '+p.name;
    $('deleted').title=$('deleted').textContent;
    $('undo').setAttribute('aria-label','復原刪除 '+num(i)+' '+p.name);
  }
}
function reveal(i,focus){
  const row=$('list').children[i];
  if(!row)return;
  const list=$('list');
  const r=row.getBoundingClientRect(),l=list.getBoundingClientRect();
  if((l.height<245&&row.classList.contains('selected')&&focus!=='.toggle')||r.height>=l.height||r.top<l.top)list.scrollTop+=r.top-l.top;
  else if(r.bottom>l.bottom)list.scrollTop+=r.bottom-l.bottom;
  if(focus)row.querySelector(focus)?.focus({preventScroll:true});
}
function render(focus){
  $('list').replaceChildren(...work.points.map(record));
  updateHeader();drawMarkers();
  reveal(work.points.findIndex(p=>p.id===work.selectedId),focus);
}
function findOnMap(p){
  const pt=map.latLngToContainerPoint(pos(p)),size=map.getSize();
  if(pt.x<25||pt.x>size.x-25||pt.y<25||pt.y>size.y-25)
    map.setView(pos(p),map.getZoom(),{animate:false,reset:true});
}
function select(id,fromList){
  clearPosition();
  const old=work.points.findIndex(p=>p.id===work.selectedId);
  const i=work.points.findIndex(p=>p.id===id);
  work.selectedId=id;
  if(fromList)findOnMap(work.points[i]);
  persist();
  replaceRows([old,i]);drawMarkers();reveal(i,'.inspect');
}
function removePoint(i){
  const p=work.points.splice(i,1)[0];
  trash.push({p,i});
  work.selectedId=work.points[Math.min(i,work.points.length-1)]?.id??null;
  persist();render('.inspect');
  if(!work.points.length)$('undo').focus();
  $('live').textContent=$('deleted').textContent+'，可以復原';
}
function restoreDeleted(){
  if(!trash.length)return;
  const {p,i}=trash.pop();
  work.points.splice(i,0,p);
  work.selectedId=p.id;
  findOnMap(p);persist();render('.inspect');
  $('live').textContent='已復原 '+num(i)+' '+p.name;
}
$('undo').onclick=restoreDeleted;


const fields=['name','note','x','y'];
function clearError(){
  $('problem').textContent='';
  for(const field of fields){
    $(field).removeAttribute('aria-invalid');
    $(field).removeAttribute('aria-describedby');
  }
}
function error(field,message){
  $(field).setAttribute('aria-invalid','true');
  $(field).setAttribute('aria-describedby','problem');
  $('problem').textContent=message;
  $(field).focus();$(field).scrollIntoView({block:'nearest'});
}
function openEditor(p){
  clearError();
  const id=p.id??null;
  draft={id,name:p.name??'',note:p.note??'',x:String(p.x),y:String(p.y),done:p.done??false};
  $('formTitle').textContent=id===null?'新增巡點':'編輯巡點 '+num(work.points.findIndex(pt=>pt.id===id));
  for(const field of fields)$(field).value=draft[field];
  $('done').checked=draft.done;
  $('editor').showModal();$('name').focus();$('name').select();
  $('editor').querySelector('.dialogBody').scrollTop=0;
}
$('pointForm').oninput=e=>{
  clearError();
  draft[e.target.id]=e.target.id==='done'?e.target.checked:e.target.value;
  persist();
};
function cancelEdit(){
  const id=draft.id;
  draft=null;persist();$('editor').close();
  if(id===null)(picked?$('createHere'):$('add')).focus();
  else reveal(work.points.findIndex(p=>p.id===id),'.edit');
}
$('cancelEdit').onclick=cancelEdit;
$('editor').oncancel=e=>{e.preventDefault();cancelEdit()};
function nextId(){
  let n=work.points.length+1;
  while(pointById('point-'+n)||trash.some(entry=>entry.p.id==='point-'+n))n++;
  return 'point-'+n;
}
$('pointForm').onsubmit=e=>{
  e.preventDefault();
  clearError();
  if(!$('name').value.trim())return error('name','請輸入巡點名稱。');
  for(const [field,max] of [['x',900],['y',600]]){
    const val=$(field).value.trim();
    if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(val)||!Number.isFinite(Number(val))||Number(val)<0||Number(val)>max)
      return error(field,field.toUpperCase()+' 座標請填 0 到 '+max+' 之間的數值。');
  }
  const existing=pointById(draft.id);
  const p={
    id:draft.id??nextId(),name:draft.name,x:Number(draft.x),y:Number(draft.y),
    note:draft.note,done:$('done').checked
  };
  if(existing)work.points[work.points.indexOf(existing)]=p;
  else work.points.push(p);
  work.selectedId=p.id;
  draft=null;
  $('editor').close();clearPosition();
  if(!existing||p.x!==existing.x||p.y!==existing.y)findOnMap(p);
  persist();render('.inspect');
  $('live').textContent=(existing?'已更新 ':'已新增 ')+p.name;
};

function importRound(raw){
  let data;
  try{data=JSON.parse(raw.replace(/^\uFEFF/,''))}catch{throw Error('請選擇完整的 JSON 交接檔。')}
  if(data?.format!=='map-rounds/v1'||data.venue!=='海風展館'||!Array.isArray(data.points))
    throw Error('請匯入海風展館的 map-rounds/v1 交接檔。');
  const ids=new Set();
  const points=data.points.map((p,i)=>{
    if(!p||!(typeof p.id==='string'&&p.id||Number.isFinite(p.id))||ids.has(p.id)||typeof p.name!=='string'||
      typeof p.note!=='string'||typeof p.done!=='boolean'||!Number.isFinite(p.x)||!Number.isFinite(p.y)||
      p.x<0||p.x>900||p.y<0||p.y>600)
      throw Error('第 '+(i+1)+' 筆巡點資料有誤，請檢查編號、名稱、座標、備註與完成狀態。');
    ids.add(p.id);
    const {id,name,x,y,note,done}=p;
    return {id,name,x,y,note,done};
  });
  const view=data.view;
  if(!view||!Array.isArray(view.center)||view.center.length!==2||!view.center.every(Number.isFinite)||
      !Number.isFinite(view.zoom)||view.zoom< -2||view.zoom>4||!Object.hasOwn(layers,view.layer))
    throw Error('交接檔的地圖中心、縮放或圖層有誤。');
  if(data.selectedId!==null&&!ids.has(data.selectedId))throw Error('交接檔的選取編號沒有對應的巡點。');
  return {format:data.format,venue:data.venue,points,selectedId:data.selectedId,view:{center:view.center,zoom:view.zoom,layer:view.layer}};
}
function message(title,body,action,fn){
  $('msgTitle').textContent=title;
  $('msgBody').textContent=body;
  $('apply').textContent=action;
  $('back').hidden=!fn;
  $('apply').onclick=()=>{$('message').close();if(fn)fn()};
  $('message').showModal();
}
$('back').onclick=()=>$('message').close();
async function receive(file,sample=false){
  try{
    const raw=sample?await (await fetch('round.json')).text():await file.text();
    const decoded=importRound(raw);
    const n=decoded.points.length,complete=decoded.points.filter(p=>p.done).length;
    const current=work.points.length||trash.length?'\n將取代目前的 '+work.points.length+' 個巡點、地圖視角與刪除記錄。':'';
    const label=sample?'開啟範例巡點？':'匯入交接檔？';
    message(label,(sample?'海風展館':file.name)+'\n'+n+' 個巡點，已完成 '+complete+' 個，待巡 '+(n-complete)+' 個。'+current,sample?'開啟範例':'匯入',()=>{
      clearPosition();
      work=decoded;trash=[];draft=null;fit=false;
      restoreView();persist();render('.inspect');
      $('live').textContent='已匯入 '+n+' 個巡點';
    });
  } catch(e) {
    message('匯入失敗',e.message+'\n現有巡點已保留。','關閉');
  }
}
$('import').onclick=()=>$('file').click();
$('file').onchange=()=>{
  const file=$('file').files[0];
  $('file').value='';
  if(file)receive(file);
};
$('sample').onclick=()=>receive(null,true);
function choices(open,focus=false){
  $('choices').hidden=!open;
  $('export').setAttribute('aria-expanded',String(open));
  if(focus)(open?$('json'):$('export')).focus();
}
$('export').onclick=()=>choices($('choices').hidden,true);
document.addEventListener('click',e=>{
  if(!e.target.closest('#export,#choices'))choices(false);
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('#export,#choices'))choices(false);
});
document.addEventListener('keydown',e=>{
  if(e.isComposing||document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'){
    if(!$('choices').hidden)choices(false,true);
    else if(placing||picked){clearPosition();$('map').focus()}
  }
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&trash.length){
    e.preventDefault();restoreDeleted();
  }
});
function download(content,type,filename){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
  a.download='海風展館-'+filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  choices(false,true);
}
$('json').onclick=()=>download(JSON.stringify(work,null,2),'application/json','交接檔.json');
$('csv').onclick=()=>{
  const cols=['id','name','x','y','note','done'];
  const quote=v=>/[\r\n",]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v);
  const rows=work.points.map(p=>cols.map(k=>quote(p[k])).join(','));
  download('\uFEFF'+[cols.join(','),...rows].join('\r\n')+'\r\n','text/csv','巡點表.csv');
};
render();
if(draft)openEditor(draft);

