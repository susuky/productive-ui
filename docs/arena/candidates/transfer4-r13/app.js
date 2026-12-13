'use strict';
const $=id=>document.getElementById(id);
const icons={
  saved:'M8.5 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-5 M7 11l4 4L21 4',
  import:'M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4M12 3v12m-5-5 5 5 5-5',
  export:'M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4M12 16V3m-5 5 5-5 5 5',
  chevron:'M5 9l7 7 7-7',up:'M5 15l7-7 7 7',arrow:'M4 12h16m-6-6 6 6-6 6',
  table:'M3 4h18v16H3zM3 9h18M3 14h18M9 9v11',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  fit:'M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5M3 15v5a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-5',
  target:'M12 1v4m0 14v4M1 12h4m14 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  close:'M6 6l12 12M6 18 18 6',undo:'M9 4 3 10l6 6M4 10h11a6 6 0 0 1 6 6v4',redo:'M15 4l6 6-6 6M20 10H9a6 6 0 0 0-6 6v4',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  plan:'M3 3h18v18H3zM3 10h6m5-7v7h7m-11 5v6',
  check:'M5 12l4 4L19 6',
  edit:'M3 21l4.5-1L20 7.5a2.8 2.8 0 0 0-4-4L3.5 16Z M13 7l4 4',
  remove:'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15M10 10v7m4-7v7',
};
const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>';
const symbol=key=>'<i aria-hidden="true" data-icon="'+key+'">'+icon(key)+'</i>';
document.querySelectorAll('i[data-icon]').forEach(node=>node.innerHTML=icon(node.dataset.icon));
const bounds=[[0,0],[600,900]];
const layers={'平面圖':L.imageOverlay('floor.svg',bounds,{alt:'海風展館平面圖'}),'分區圖':L.imageOverlay('zones.svg',bounds,{alt:'海風展館分區圖'})};
const map=L.map('map',{crs:L.CRS.Simple,minZoom:-2,maxZoom:4,keyboard:true,zoomSnap:0,
  zoomControl:false,zoomAnimation:false,markerZoomAnimation:false,trackResize:false});
window.venueMap=map;
const zoom=L.control.zoom({zoomInTitle:'放大',zoomOutTitle:'縮小',zoomInText:symbol('plus'),zoomOutText:symbol('minus')}).addTo(map);
$('zoom').append(zoom.getContainer());
layers['平面圖'].addTo(map);
const layerControl=L.control.layers(layers,null,{position:'topleft',collapsed:false}).addTo(map);

layerControl.getContainer().querySelector('.leaflet-control-layers-toggle').setAttribute('aria-label','圖層');
map.attributionControl.addAttribution('Venue plan · Productive UI');
$('map').setAttribute('aria-label','海風展館地圖，方向鍵平移，加減鍵縮放，Enter 選取中心座標');
function home(){
  const size=map.getSize();
  const padding=[0,Math.max(8,Math.min(46,(size.y-168)/2))];
  map.fitBounds(bounds,{padding,animate:false});
}
home();
const storageKey='map-rounds/v1:'+location.pathname.replace(/index\.html$/,'')+'海風展館';
const getView=()=>({center:[map.getCenter().lat,map.getCenter().lng],zoom:map.getZoom(),layer:map.hasLayer(layers['分區圖'])?'分區圖':'平面圖'});
let work={format:'map-rounds/v1',venue:'海風展館',points:[],selectedId:null,view:getView()};
let past=[],future=[],restoring=false,choice=null,placing=false,cursor=null,sequence=0;
const markers=new Map(),rows=new Map();
const selected=()=>work.points.find(p=>p.id===work.selectedId);
const locationOf=p=>[p.y,p.x];
const inside=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=900&&y>=0&&y<=600;
const label=(p,i)=>'第 '+(i+1)+' 點 '+p.name+'，X '+p.x+'，Y '+p.y+'，'+(p.done?'已完成':'待巡');
function announce(message){$('status').textContent=message}
let timer;
function hideNotice(){clearTimeout(timer);$('notice').hidden=true}
function notify(message,undoable=false){
  hideNotice();
  $('notice').querySelector('span').textContent=message;
  $('notice').hidden=false;
  $('revert').hidden=!undoable;
  announce(message);
  timer=setTimeout(hideNotice,undoable?7000:3200);
}
$('dismiss').onclick=hideNotice;
function problem(message){
  $('problem').querySelector('span').textContent=message;
  $('problem').hidden=false;$('sync').hidden=true;
}
function persist(){
  try{
    localStorage.setItem(storageKey,JSON.stringify({work,past,future,sequence}));
    $('problem').hidden=true;$('sync').hidden=false;
    return true;
  }catch{
    problem('本機儲存失敗，請重試或匯出交接檔。');
    return false;
  }
}
$('retry').onclick=()=>{if(persist())notify('已儲存於本機')};
function updateView(){
  if(restoring)return;
  work.view=getView();persist();
}
function restoreView(){
  restoring=true;
  const {layer,center,zoom}=work.view;
  for(const tile of Object.values(layers))if(tile!==layers[layer])map.removeLayer(tile);
  layers[layer].addTo(map);
  map.setView(center,zoom,{animate:false,reset:true});
  restoring=false;
}
map.on('moveend',()=>{updateView();drawMarkers()});
map.on('baselayerchange',()=>{updateView();drawMarkers()});
$('home').onclick=()=>{clearChoice();home();updateView()};
const main=document.querySelector('main');
const credit=map.attributionControl.getContainer();
const sizeTools=new ResizeObserver(()=>{
  main.classList.toggle('large',parseFloat(getComputedStyle($('heading')).fontSize)>23);
  main.style.setProperty('--credit',(credit.offsetHeight+5)+'px');
});
sizeTools.observe(credit);
sizeTools.observe($('heading'));
let previousSize=map.getSize();
new ResizeObserver(()=>{
  const size=L.point($('map').clientWidth,$('map').clientHeight);
  if(size.equals(previousSize))return;
  previousSize=size;
  restoring=true;map.invalidateSize({pan:false,animate:false});restoreView();
  drawMarkers();
}).observe($('map'));
function showReadout(){
  $('map').classList.toggle('choosing',placing);
  $('add').innerHTML=placing?symbol('close')+'取消':symbol('plus')+'<span>新增<span class="wide">巡點</span></span>';
  $('add').setAttribute('aria-label',placing?'取消新增巡點':'新增巡點');
  $('add').setAttribute('aria-pressed',String(placing));
  $('here').hidden=!choice||!inside(choice.x,choice.y);
  $('exact').hidden=!placing;
  $('clear').hidden=!choice;
  const p=choice||selected();
  $('position').textContent=placing?'點選巡點位置':p?
    'X '+p.x.toFixed(3)+' · Y '+p.y.toFixed(3):'點選地圖查看座標';
}
function clearChoice(){
  placing=false;choice=null;
  if(cursor){cursor.remove();cursor=null}
  showReadout();
}
function choose(latlng){
  const start=placing;
  clearChoice();
  choice={x:+latlng.lng.toFixed(3),y:+latlng.lat.toFixed(3)};
  cursor=L.marker(locationOf(choice),{interactive:false,keyboard:false,zIndexOffset:-1000,icon:L.divIcon({className:'cursor',iconSize:[36,36],html:symbol('target')})}).addTo(map);
  showReadout();
  if(!inside(choice.x,choice.y)){
    notify('請在圖內選點，X 為 0 至 900，Y 為 0 至 600');
    placing=start;showReadout();
    $('position').textContent='X '+choice.x.toFixed(3)+' · Y '+choice.y.toFixed(3);
  }else if(start)openEditor();
}
map.on('click',e=>choose(e.latlng));
$('map').addEventListener('keydown',e=>{
  if(e.target!==$('map')||e.key!=='Enter'||e.isComposing)return;
  e.preventDefault();choose(map.getCenter());
});
$('add').onclick=()=>{
  if(placing)return clearChoice();
  if(choice&&inside(choice.x,choice.y))return openEditor();
  clearChoice();
  if(document.querySelector('main').classList.contains('expanded'))toggleList();
  placing=true;showReadout();$('map').focus({preventScroll:true});
};
$('here').onclick=()=>openEditor();
$('exact').onclick=()=>{clearChoice();openEditor()};
function toggleList(){
  const open=document.querySelector('main').classList.toggle('expanded');
  $('expand').setAttribute('aria-expanded',String(open));
  $('expand').setAttribute('aria-label',open?'收合清單':'展開清單');
}
$('expand').onclick=toggleList;
function badge(p,i){
  return '<span aria-hidden="true" class="badge'+(i>98?' big':'')+'">'+(i+1)+(p.done?'<span class="flag">'+symbol('check')+'</span>':'')+'</span>';
}
// Offset only a pin's label. The underlying Leaflet marker always holds the exact position.
function layoutPins(){
  const occupied=[];
  const points=work.points.map((p,i)=>({p,i,pos:map.latLngToContainerPoint(locationOf(p))}));
  const screen=map.getSize();
  const tray=document.querySelector('.readout').getBoundingClientRect();
  const mapRect=$('map').getBoundingClientRect();
  const lowerLimit=tray.top-mapRect.top-23;
  const crowded=new Set();
  for(let i=0;i<points.length;i++)for(let j=0;j<i;j++)
    if(points[i].pos.distanceTo(points[j].pos)<48){crowded.add(i);crowded.add(j)}
  // Keep uncrowded positions stable. For adjacent stops, place paired labels on either side.
  const result=[];
  // Keep the building's own signs readable at every scale.
  const signs=map.hasLayer(layers['平面圖'])?
    [[110,300,44],[790,300,44],[450,530,58],[690,119,63],...[442,217].flatMap(y=>[230,390,550,705].map(x=>[x,y,31]))]:
    [[250,300,46],[650,300,46]];
  const scale=map.options.crs.scale(map.getZoom());
  const labels=signs.map(([x,y,w])=>({pos:map.latLngToContainerPoint([y,x]),width:w*scale+19,height:15*scale+19}));
  for(const {pos,i} of points){
    const other=crowded.has(i)?points.find(v=>v.i!==i&&v.pos.distanceTo(pos)<48):null;
    const sign=other&&(pos.x<other.pos.x||(pos.x===other.pos.x&&i<other.i))?-1:1;
    const flip=pos.y+34<lowerLimit?1:-1;
    const options=other?[[sign*25,flip*33],[-sign*25,flip*33],[sign*25,-flip*33],[-sign*25,-flip*33]]:[[0,0]];
    for(let r=48;r<=192;r+=48){
      const count=Math.floor(Math.PI*2*r/49);
      for(let j=0;j<count;j++)options.push([Math.round(r*Math.cos(j*2*Math.PI/count)),Math.round(r*Math.sin(j*2*Math.PI/count))]);
    }
    const free=([dx,dy])=>occupied.every(loc=>loc.distanceTo(pos.add([dx,dy]))>=47);
    const visible=([dx,dy])=>pos.x+dx>23&&pos.x+dx<screen.x-23&&pos.y+dy>65&&pos.y+dy<screen.y-23&&(pos.y+dy<lowerLimit||pos.x+dx<tray.left-mapRect.left-24||pos.x+dx>tray.right-mapRect.left+24);
    const onScreen=pos.x>=0&&pos.y>=0&&pos.x<=screen.x&&pos.y<=screen.y;
    const clear=([dx,dy])=>labels.every(label=>Math.abs(pos.x+dx-label.pos.x)>label.width||Math.abs(pos.y+dy-label.pos.y)>label.height);
    const offset=(onScreen&&options.find(o=>Math.hypot(...o)<100&&visible(o)&&clear(o)&&free(o)))||
      (onScreen&&options.find(o=>visible(o)&&free(o)))||options.find(free)||options[0];
    occupied.push(pos.add(offset));result.push(offset);
  }
  return result;
}
function drawMarkers(){
  const positions=layoutPins();
  const ids=new Set(work.points.map(p=>p.id));
  for(const [id,marker] of markers)if(!ids.has(id)){marker.remove();markers.delete(id)}
  work.points.forEach((p,i)=>{
    const [dx,dy]=positions[i],active=p.id===work.selectedId;
    const leader=dx||dy?'<svg aria-hidden="true" class="leader"><path d="M0 0L'+(-dx)+' '+(-dy)+'" stroke="#164945" stroke-width="1.7"/><circle r="3.5" cx="'+(-dx)+'" cy="'+(-dy)+'" fill="#164945" stroke="#fff" stroke-width="1.4"/></svg>':'';
    const options={className:'pin'+(active?' active':'')+(p.done?' done':''),iconAnchor:[20-dx,20-dy],iconSize:[40,40],html:leader+badge(p,i)};
    let marker=markers.get(p.id);
    if(!marker){
      marker=L.marker(locationOf(p),{icon:L.divIcon(options),autoPanOnFocus:false,riseOnHover:true,keyboard:true}).addTo(map);
      marker.on('click',()=>activate(p.id,'pin'));
      const node=marker.getElement();
      node.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();activate(p.id,'pin')}
      });
      markers.set(p.id,marker);
    }else{
      marker.setLatLng(locationOf(p));marker.setIcon(L.divIcon(options));
    }
    marker.setZIndexOffset(active?1000:0);
    const node=marker.getElement();
    node.title=label(p,i);
    node.setAttribute('aria-label',label(p,i));
    node.setAttribute('aria-pressed',String(active));
  });
}
function revealRow(id){
  const row=rows.get(id);
  if(!row)return;
  const rect=row.getBoundingClientRect(),container=$('body').getBoundingClientRect();
  if(rect.top<container.top||rect.height>container.height)$('body').scrollTop+=rect.top-container.top;
  else if(rect.bottom>container.bottom)$('body').scrollTop+=rect.bottom-container.bottom+1;
}
function locate(p,center=false){
  const pos=map.latLngToContainerPoint(locationOf(p)),s=map.getSize();
  if(center||pos.x<45||pos.y<88||pos.x>s.x-45||pos.y>s.y-88)map.setView(locationOf(p),map.getZoom(),{animate:false,reset:true});
}
function activate(id,from){
  work.selectedId=id;
  clearChoice();hideNotice();
  if(from==='row')locate(selected());
  draw();revealRow(id);persist();
}
function makeRow(p){
  const el=document.createElement('li');
  el.innerHTML='<button class="select"><span class="num"></span><span class="name"></span><span class="note"></span><span class="coords"><span></span><span></span></span></button>'+
    '<button class="done-switch" role="checkbox">'+symbol('check')+'<span></span></button>'+
    '<div class="point-actions"><button class="edit">'+symbol('edit')+'編輯</button><button class="locate quiet">'+symbol('target')+'定位</button><button class="delete quiet">'+symbol('remove')+'刪除</button></div>';
  const find=()=>work.points.find(point=>point.id===p.id);
  el.querySelector('.select').onclick=()=>activate(p.id,'row');
  el.querySelector('.done-switch').onclick=()=>{const point=find();commit(point,{...point,done:!point.done},'變更完成狀態')};
  el.querySelector('.edit').onclick=()=>openEditor(find());
  el.querySelector('.locate').onclick=()=>{if(document.querySelector('main').classList.contains('expanded'))toggleList();locate(find(),true)};
  el.querySelector('.delete').onclick=()=>commit(find(),null,'刪除');
  return el;
}
function draw(){
  const completed=work.points.filter(p=>p.done).length,count=work.points.length;
  $('progress').textContent=count?'已完成 '+completed+' / '+count:'0 個巡點';
  $('bar').style.width=(count?100*completed/count:0)+'%';
  $('empty').hidden=!!count;
  $('points').hidden=!count;
  $('undo').disabled=!past.length;
  $('redo').disabled=!future.length;
  for(const [id,record,verb] of [['undo',past.at(-1),'復原'],['redo',future.at(-1),'重做']]){
    const desc=record?verb+record.verb+'「'+(record.after||record.before).name+'」':verb;
    $(id).title=desc;$(id).setAttribute('aria-label',desc);
  }
  const ids=new Set(work.points.map(p=>p.id));
  for(const [id,node] of rows)if(!ids.has(id)){node.remove();rows.delete(id)}
  work.points.forEach((p,i)=>{
    const active=p.id===work.selectedId;
    let row=rows.get(p.id);
    if(!row){row=makeRow(p);rows.set(p.id,row);$('points').insertBefore(row,$('points').children[i]||null)}
    row.className='point'+(active?' active':'')+(p.done?' done':'');
    const select=row.querySelector('.select');
    select.setAttribute('aria-description','第 '+(i+1)+' 點，'+(p.done?'已完成':'待巡'));
    select.setAttribute('aria-pressed',String(active));
    select.firstElementChild.outerHTML=badge(p,i);
    row.querySelector('.name').textContent=p.name;
    row.querySelector('.note').textContent=p.note;
    row.querySelector('.note').hidden=!p.note;
    row.querySelector('.coords span').textContent='X '+p.x;
    row.querySelector('.coords span:last-child').textContent='Y '+p.y;
    const check=row.querySelector('.done-switch');
    check.setAttribute('aria-checked',String(p.done));
    check.setAttribute('aria-label','第 '+(i+1)+' 點 '+p.name+(p.done?'，取消完成':'，標記完成'));
    check.querySelector('span').textContent=p.done?'完成':'待巡';
    row.querySelector('.point-actions').hidden=!active;
  });
  drawMarkers();showReadout();
}

// Record operations keep original order, values and IDs. View changes are independent.
function apply(action,reverse){
  const {before,after,index,verb}=action;
  const value=reverse?before:after,original=reverse?after:before;
  const oldIndex=original?work.points.findIndex(p=>p.id===original.id):index;
  work.points.splice(oldIndex,original?1:0,...(value?[value]:[]));
  work.selectedId=value?value.id:(work.points[oldIndex]||work.points[oldIndex-1])?.id??null;
  clearChoice();
  if(value&&verb!=='變更完成狀態')locate(value);
  draw();persist();
  if(selected())revealRow(work.selectedId);
}
function focusRecord(){
  const node=rows.get(work.selectedId)?.querySelector('.select')||$('add');
  node.focus({preventScroll:true});
}
function commit(before,after,verb){
  const index=before?work.points.indexOf(before):work.points.length;
  const action={before,after,index,verb};
  past.push(action);future=[];
  apply(action,false);hideNotice();
  if(!after){
    focusRecord();
    notify('已刪除第 '+(index+1)+' 點「'+before.name+'」',true);
  }else if(verb==='變更完成狀態')announce(after.name+(after.done?' 已完成':' 待巡'));
  else focusRecord();
}
function historyStep(back){
  const source=back?past:future;
  if(!source.length)return;
  const action=source.pop();
  (back?future:past).push(action);
  apply(action,back);focusRecord();
  notify((back?'已復原':'已重做')+action.verb+'「'+(action.after||action.before).name+'」');
}
$('revert').onclick=$('undo').onclick=()=>historyStep(true);
$('redo').onclick=()=>historyStep(false);
let editing=null;
function openEditor(point=null){
  hideNotice();editing=point;
  const p=point||choice||{};
  const index=point?work.points.indexOf(point)+1:work.points.length+1;
  $('edit-title').textContent=point?'編輯第 '+index+' 個巡點':'新增巡點';
  $('name').value=p.name??'';
  $('x').value=p.x??'';$('y').value=p.y??'';
  $('note').value=p.note??'';$('done').checked=!!p.done;
  $('save').textContent=point?'儲存變更':'新增巡點';
  $('error').hidden=true;
  $('editor').showModal();
  $('name').focus();
}
document.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>el.closest('dialog').close());
function invalid(field,message){
  $('error').textContent=message;$('error').hidden=false;
  $(field).focus();$(field).setAttribute('aria-invalid','true');$(field).setAttribute('aria-describedby','error');
}
function clearErrors(){
  $('error').hidden=true;
  $('record').querySelectorAll('[aria-invalid]').forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')});
}
$('record').oninput=clearErrors;
$('editor').onclose=clearErrors;
function nextID(){
  let id;
  do{id='point-'+(++sequence)}while(work.points.some(p=>p.id===id));
  return id;
}
$('record').onsubmit=e=>{
  e.preventDefault();
  const name=$('name').value,x=$('x').valueAsNumber,y=$('y').valueAsNumber,done=$('done').checked;
  if(!name.trim())return invalid('name','請輸入巡點名稱。');
  if(!Number.isFinite(x)||x<0||x>900)return invalid('x','X 座標請輸入 0 至 900 之間的數字。');
  if(!Number.isFinite(y)||y<0||y>600)return invalid('y','Y 座標請輸入 0 至 600 之間的數字。');
  // Preserve the file's original newline convention when this field was untouched.
  const note=editing&&editing.note.replace(/\r\n?/g,'\n')===$('note').value?editing.note:$('note').value;
  const point={id:editing?.id??nextID(),name,x,y,note,done};
  $('editor').close();
  if(editing&&Object.keys(point).every(k=>point[k]===editing[k]))return;
  commit(editing,point,editing?'編輯':'新增');
};
function validate(data){
  if(data?.format!=='map-rounds/v1'||data.venue!=='海風展館'||!Array.isArray(data.points))
    throw Error('請選擇海風展館的 map-rounds/v1 交接檔。');
  const ids=new Set();
  const points=data.points.map((p,i)=>{
    if(!p||typeof p.id!=='string'||!p.id.trim()||ids.has(p.id))throw Error('第 '+(i+1)+' 個巡點的 ID 缺漏或重複。');
    if(!inside(p.x,p.y))throw Error('第 '+(i+1)+' 個巡點的座標超出圖面或格式有誤。');
    if(typeof p.name!=='string'||!p.name.trim()||typeof p.note!=='string'||typeof p.done!=='boolean')throw Error('第 '+(i+1)+' 個巡點的名稱、備註或完成狀態有誤。');
    ids.add(p.id);
    return {id:p.id,name:p.name,x:p.x,y:p.y,note:p.note,done:p.done};
  });
  if(data.selectedId!==null&&!ids.has(data.selectedId))throw Error('交接檔的選取點不在清單內。');
  const v=data.view;
  if(!Array.isArray(v?.center)||v.center.length!==2||!v.center.every(Number.isFinite)||!Number.isFinite(v.zoom)||v.zoom< -2||v.zoom>4||!Object.hasOwn(layers,v.layer))
    throw Error('請檢查交接檔的地圖中心、縮放等級與圖層。');
  return {format:data.format,venue:data.venue,points,selectedId:data.selectedId,view:{center:v.center,zoom:v.zoom,layer:v.layer}};
}
function closeMenu(){
  $('files').hidden=true;$('transfer').setAttribute('aria-expanded','false');
}
$('transfer').onclick=()=>{
  if(!$('files').hidden)return closeMenu();
  $('files').hidden=false;$('transfer').setAttribute('aria-expanded','true');
};
document.addEventListener('click',e=>{if(!e.target.closest('.dropdown'))closeMenu()});
document.addEventListener('focusin',e=>{if(!e.target.closest('.dropdown'))closeMenu()});
document.addEventListener('keydown',e=>{
  if(e.isComposing||document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'){
    if(!$('files').hidden){closeMenu();$('transfer').focus()}
    else if(placing||choice)clearChoice();
    else hideNotice();
  }
  if((e.metaKey||e.ctrlKey)&&!e.target.closest('textarea,input,[contenteditable]')){
    const k=e.key.toLowerCase();
    if(k==='z'||k==='y'){e.preventDefault();historyStep(k==='z'&&!e.shiftKey)}
  }
});
function exportFile(csv){
  closeMenu();$('transfer').focus();
  const quote=value=>{
    const str=String(value);
    return /[",\r\n]/.test(str)?'"'+str.replaceAll('"','""')+'"':str;
  };
  const body=csv?['id,name,x,y,note,done',...work.points.map(p=>[p.id,p.name,p.x,p.y,p.note,p.done].map(quote).join(','))].join('\r\n')+'\r\n':JSON.stringify(work,null,2);
  const blob=new Blob([body],{type:(csv?'text/csv':'application/json')+';charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=csv?'海風展館-全部巡點.csv':'海風展館-巡點交接.json';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$('json').onclick=()=>exportFile(false);
$('csv').onclick=()=>exportFile(true);
let pending;
function receive(){
  work=pending;pending=null;past=[];future=[];sequence=0;
  for(const row of rows.values())row.remove();
  rows.clear();
  clearChoice();restoreView();draw();persist();
  $('body').scrollTop=0;
  revealRow(work.selectedId);
  notify('已載入 '+work.points.length+' 個巡點');
}
async function importFile(source){
  try{
    const raw=await source();
    pending=validate(JSON.parse(raw.replace(/^\ufeff/,'')));
  }catch(error){
    pending=null;
    $('prompt').textContent='匯入失敗';
    $('message').textContent=error instanceof SyntaxError?'JSON 格式有誤，請重新選擇交接檔。':error.message;
    $('replace').hidden=true;$('cancelImport').textContent='關閉';
    $('confirm').showModal();
    return;
  }
  if(!work.points.length&&!past.length&&!future.length)return receive();
  $('prompt').textContent='用交接檔取代目前記錄？';
  $('message').textContent='即將匯入 '+pending.points.length+' 個巡點，其中 '+pending.points.filter(p=>p.done).length+' 個已完成。這會取代目前的 '+work.points.length+' 個巡點與復原紀錄。';
  $('replace').hidden=false;$('cancelImport').textContent='取消';
  $('confirm').showModal();
}
$('replace').onclick=()=>{$('confirm').close();receive()};
$('sample').onclick=()=>importFile(async()=>{const file=await fetch('sample.json');return file.text()});
$('import').onclick=$('receive').onclick=()=>{closeMenu();$('file').value='';$('file').click()};
$('file').onchange=e=>{const [file]=e.target.files;e.target.value='';if(file)importFile(()=>file.text())};
try{
  const stored=JSON.parse(localStorage.getItem(storageKey));
  if(stored){
    work=validate(stored.work);
    past=stored.past;future=stored.future;sequence=stored.sequence;
    restoreView();
  }else persist();
}catch{problem('本機記錄讀取失敗，請匯入交接檔。')}
draw();revealRow(work.selectedId);

new ResizeObserver(drawMarkers).observe(document.querySelector('.readout'));
