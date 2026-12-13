'use strict';
const $ = id => document.getElementById(id);
const icons = {
  upload:'M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  download:'M12 3v13m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  table:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 9h18M3 14.5h18M9 9v11M15 9v11',
  plus:'M12 4v16M4 12h16',
  close:'M5 5l14 14M5 19 19 5',
  check:'M4.5 12.5 10 18 20 6.5',
  saved:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9ZM8 12l3 3 5-6',
  target:'M20 12a8 8 0 1 1-8-8 8 8 0 0 1 8 8ZM12 1v5m0 12v5M1 12h5m12 0h5M12 11v2',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15',
  fit:'M9 4H4v5M4 15v5h5m6 0h5v-5M20 9V4h-5',
  undo:'M9 4 3 10l6 6M4 10h10q7 0 7 8v2',
  trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
  up:'m6 15 6-6 6 6'
};
function icon(id) {
  const holder = document.createElement('span');
  holder.innerHTML = '<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
  return holder.firstChild;
}
function el(tag,cls,content) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (content !== undefined) node.textContent = content;
  return node;
}
function renderIcons(node) {
  node.querySelectorAll('[data-icon]').forEach(i => i.replaceWith(icon(i.dataset.icon)));
}
renderIcons(document);
let timer;
function message(text) {
  clearTimeout(timer);
  $('toast').textContent = text;
  $('toast').hidden = false;
  timer = setTimeout(() => { $('toast').hidden = true; }, 2700);
}
function ask(title, info, action) {
  const dialog = $('dialog');
  $('dialogTitle').textContent = title;
  $('dialogInfo').textContent = info;
  $('stay').hidden = !action;
  $('confirm').textContent = action || '知道了';
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise(resolve => {
    dialog.onclose = () => resolve(dialog.returnValue === 'yes');
  });
}

// Keep the original Simple CRS, native controls and the two supplied local plans.
const bounds = [[0,0],[600,900]];
const map = L.map('map', {
  crs:L.CRS.Simple, minZoom:-2, maxZoom:4, zoomSnap:0, keyboard:true,
  trackResize:false
});
window.venueMap = map;
const layers = {
  '平面圖':L.imageOverlay('floor.svg', bounds, {alt:'海風展館平面圖'}),
  '分區圖':L.imageOverlay('zones.svg', bounds, {alt:'海風展館分區圖'})
};
layers['平面圖'].addTo(map);
L.control.layers(layers, null, {collapsed:false}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');
const home = new L.Control({position:'topleft'});
home.onAdd = () => {
  const button = el('button');
  button.id = 'home';
  button.title = '顯示全館';
  button.append(icon('fit'), '全館');
  L.DomEvent.disableClickPropagation(button);
  button.onclick = fit;
  return button;
};
home.addTo(map);
function fit() {
  const h = map.getSize().y;
  const pad = h < 250 ? 8 : h < 480 ? 38 : 48;
  map.fitBounds(bounds, {paddingTopLeft:[12,pad],paddingBottomRight:[12,pad], animate:false});
}
fit();
function currentView() {
  const c = map.getCenter();
  return {center:[c.lat,c.lng],zoom:map.getZoom(),layer:map.hasLayer(layers['分區圖'])?'分區圖':'平面圖'};
}
const storageKey = 'map-rounds/v1:' + location.pathname.replace(/index\.html$/,'');
let round = {format:'map-rounds/v1', venue:'海風展館',points:[],selectedId:null,view:currentView()};
let removed = [], filter = 'all', loading = false, editor = null, placing = false;
function persist() {
  const status = $('status');
  try {
    localStorage.setItem(storageKey, JSON.stringify({round,removed}));
    status.className = '';
    if (editor?.dirty || editor?.isNew) pendingStatus();
    else {
      status.title = '已儲存在此瀏覽器';
      status.replaceChildren(icon('saved'), el('span','saveText','已儲存於本機'));
    }
  } catch {
    status.className = 'error';
    status.title = '請匯出交接檔保留進度';
    status.replaceChildren(el('span','saveText','本機儲存失敗，請匯出'));
  }
}
function pendingStatus() {
  if ($('status').className==='error') return;
  $('status').title = '按下儲存即可保留修改';
  $('status').replaceChildren(el('span','saveText','尚未儲存'));
}
function syncView() {
  if (loading) return;
  round.view = currentView();
  persist();
}
map.on('moveend baselayerchange', syncView);
function resizeMap() {
  if (map.getSize().x === $('map').clientWidth && map.getSize().y === $('map').clientHeight) return;
  const {center,zoom} = round.view;
  loading = true;
  map.invalidateSize({pan:false});
  map.setView(center,zoom,{reset:true,animate:false});
  loading = false;
}
new ResizeObserver(resizeMap).observe($('map'));

function validPosition(x,y) {
  return Number.isFinite(x) && Number.isFinite(y) && x>=0 && x<=900 && y>=0 && y<=600;
}
function checkRound(data) {
  if (data?.format !== 'map-rounds/v1' || data.venue !== '海風展館' || !Array.isArray(data.points))
    throw Error('請選擇海風展館的 map-rounds/v1 交接檔。');
  const ids = new Set();
  data.points.forEach((p,i) => {
    if (!p || !(typeof p.id==='string' && p.id.length || Number.isFinite(p.id)) ||
        typeof p.name!=='string' || typeof p.note!=='string' || typeof p.done!=='boolean' ||
        !validPosition(p.x,p.y)) throw Error('第 '+(i+1)+' 筆巡點的欄位或座標有誤。');
    if (ids.has(p.id)) throw Error('第 '+(i+1)+' 筆巡點的 ID 與前面的記錄重複。');
    ids.add(p.id);
  });
  if (data.selectedId !== null && !ids.has(data.selectedId)) throw Error('交接檔中缺少選取的巡點。');
  const v = data.view;
  if (!v || !Array.isArray(v.center) || v.center.length!==2 || !v.center.every(Number.isFinite) ||
      !Number.isFinite(v.zoom) || v.zoom < -2 || v.zoom > 4 || !Object.hasOwn(layers,v.layer))
    throw Error('交接檔的地圖位置、縮放或圖層有誤。');
}

// Separate neighbouring icons in screen space while retaining their exact anchors.
const pins = L.layerGroup().addTo(map);
function pinOffset(points) {
  const groups = [];
  points.forEach((p,i) => {
    const pixel = map.project([p.y,p.x]);
    let group = groups.find(g => g.some(a => a.pixel.distanceTo(pixel)<34));
    if (!group) groups.push(group=[]);
    group.push({pixel,i});
  });
  const offsets = points.map(() => [0,0]);
  groups.forEach(g => {
    if (g.length<2) return;
    g.sort((a,b)=>a.pixel.x-b.pixel.x);
    const columns = Math.ceil(Math.sqrt(g.length));
    const lift = Math.min(12,Math.max(0,Math.round((map.getZoom()+1.5)*16)));
    g.forEach(({i},n) => {
      offsets[i] = [((n%columns)-(columns-1)/2)*44, -lift-Math.floor(n/columns)*51];
    });
  });
  return offsets;
}
function pinArt(number,done,active,dx,dy) {
  const color = done ? '#007364' : '#c35413';
  const leader = dx || dy ? '<svg class="leader" width="1" height="1"><path d="M0 -2L'+(-dx)+' '+(-dy)+'" stroke="'+color+'" stroke-width="2"/><circle cx="'+(-dx)+'" cy="'+(-dy)+'" r="3.5" fill="'+color+'" stroke="white"/></svg>' : '';
  return leader+'<svg class="pin" viewBox="0 0 36 43" aria-hidden="true">'+
    '<path d="M18 41Q2 25 2 17a16 16 0 0 1 32 0Q34 25 18 41Z" fill="'+color+'" stroke="'+(active?'#16343e':'#ffffff')+'" stroke-width="'+(active?3:2)+'"/>'+
    (active?'<circle cx="18" cy="17" r="13.6" fill="none" stroke="#fff" stroke-width="1.5"/>':'')+
    '<text x="18" y="22" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="750" font-size="'+(number>99?10:14)+'" fill="white">'+number+'</text>'+
    (done?'<circle cx="31" cy="5" r="7.5" fill="white" stroke="#007364" stroke-width="1.5"/><path d="m27.5 5 2.5 2.5 4-5" fill="none" stroke="#007364" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>':'')+'</svg>';
}
function drawPins() {
  pins.clearLayers();
  const points = round.points.slice();
  if (editor) points[editor.index] = editor.preview;
  const offsets = pinOffset(points);
  points.forEach((p,i) => {
    const [dx,dy] = offsets[i];
    const active = editor ? editor.index===i : round.selectedId===p.id;
    const label = (i+1)+' · '+(p.name || '新增巡點')+' · '+(p.done?'已完成':'待巡')+' · X '+p.x+' Y '+p.y;
    const marker = L.marker([p.y,p.x],{
      icon:L.divIcon({className:'point',iconSize:[36,43],iconAnchor:[18-dx,42-dy],html:pinArt(i+1,p.done,active,dx,dy)}),
      title:label, keyboard:true, riseOnHover:true,zIndexOffset:active?1500:0
    }).addTo(pins);
    marker.getElement().setAttribute('aria-label',label);
    marker.getElement().addEventListener('keydown',e=>{
      if (e.key==='Enter' || e.key===' ') {
        e.preventDefault();
        e.stopPropagation();
        marker.fire('click');
        editor?.form.elements.pointName.focus({preventScroll:true});
      }
    });
    marker.on('click',() => {
      if (placing) startNew(p.x,p.y);
      else if (editor?.index === i) reveal(i);
      else openRecord(i,false);
    });
  });
}
map.on('zoomend',drawPins);
function showPosition(x,y) {
  $('position').value = 'X '+x.toFixed(3)+' · Y '+y.toFixed(3);
}
const locationHint = L.layerGroup().addTo(map);
function suggest(x,y) {
  const point = [y,x];
  const pixel = map.latLngToContainerPoint(point), size = map.getSize();
  L.marker(point,{icon:L.divIcon({className:'target',iconSize:[14,14]}),interactive:false,keyboard:false}).addTo(locationHint);
  const button = el('button','add-here');
  button.append(icon('plus'),'在此新增');
  button.onclick = () => startNew(x,y);
  L.DomEvent.disableClickPropagation(button);
  const ax = Math.max(12, Math.min(104, pixel.x-5, 58+Math.max(0,pixel.x-size.x+64)));
  L.marker(point,{keyboard:false,zIndexOffset:2000,
    icon:L.divIcon({className:'hint',html:button,iconSize:[116,40], iconAnchor:[ax,pixel.y>115?58:-18]})
  }).addTo(locationHint);
}
function setPlacing(on) {
  locationHint.clearLayers();
  placing = on;
  $('map').classList.toggle('placing',on);
  $('map').classList.toggle('adjusting',Boolean(editor?.isNew));
  $('place').classList.toggle('cancelMode',on);
  $('place').replaceChildren(icon(on?'close':'plus'),on?'取消選點':'新增巡點');
  $('place').setAttribute('aria-pressed',String(on));
  $('instruction').hidden = !on;
  $('instruction').textContent = on ? '點選地圖放置巡點' : '';
  $('place').hidden = !!editor?.isNew;
}
$('place').onclick = () => {
  if (placing) {setPlacing(false);return;}
  guard(() => {
    if (editor) closeEditor();
    setPlacing(true);
    if ($('place').matches(':focus-visible')) {
      $('instruction').textContent = '方向鍵移動地圖，按 Enter 在中央新增';
      $('map').focus({preventScroll:true});
    }
  });
};
$('map').addEventListener('keydown',e => {
  if (e.key==='Enter' && placing && e.target===$('map')) {
    const c = map.getCenter();
    choosePosition(c.lng,c.lat);
  }
});
document.addEventListener('keydown',e => {
  if (e.key==='Escape' && !$('dialog').open) {
    locationHint.clearLayers();
    if (placing) setPlacing(false);
    else if (editor) guard(closeEditor);
  }
});
map.on('movestart', () => locationHint.clearLayers());
map.on('click', e => choosePosition(e.latlng.lng,e.latlng.lat));
function choosePosition(x,y) {
  locationHint.clearLayers();
  x = Number(x.toFixed(3));
  y = Number(y.toFixed(3));
  showPosition(x,y);
  if (!validPosition(x,y)) {
    if (placing || editor?.isNew) message('請點選圖面內的位置');
    return;
  }
  if (editor?.isNew) {
    editor.form.elements.x.value = x;
    editor.form.elements.y.value = y;
    editor.preview.x=x;
    editor.preview.y=y;
    drawPins();
  } else if (placing) startNew(x,y);
  else suggest(x,y);
}

function numbered(i,done) {
  return el('span','num'+(done?' done':''),String(i+1).padStart(2,'0'));
}
function reveal(index) {
  const item = $('item-'+index);
  if (!item) return;
  const scroll = $('scroll');
  const start = item.getBoundingClientRect().top-scroll.getBoundingClientRect().top;
  const end = start+item.offsetHeight;
  if (editor || start<0) scroll.scrollTop += start;
  else if (end>scroll.clientHeight) {
    const rowsAbove=Math.floor(scroll.clientHeight/item.offsetHeight/2);
    scroll.scrollTop += start-rowsAbove*item.offsetHeight;
  }
}
function render() {
  document.body.classList.toggle('hasEditor',Boolean(editor));
  const points = round.points;
  const total = points.length;
  const count = points.filter(p=>p.done).length;
  $('count').replaceChildren('已完成 ',el('strong','',count),' / '+total);
  $('progress').max = total||1;
  $('progress').value = count;
  $('empty').hidden = !!total || !!editor;
  $('filters').hidden = !total || !!editor?.isNew;
  const titles = {all:'全部 '+total,open:'待巡 '+(total-count),done:'已完成 '+count};
  for (const button of $('filters').children) {
    const key = button.dataset.filter;
    button.textContent = titles[key];
    button.setAttribute('aria-pressed',String(key===filter));
  }
  $('undoBar').hidden = !removed.length;
  if (removed.length) $('deleted').textContent = '已刪除「'+removed.at(-1).point.name+'」';
  $('list').replaceChildren();
  if (editor?.isNew) {
    const article = el('article','item active editing');
    article.id = 'item-'+editor.index;
    const title = el('h3','draftTitle');
    title.append(numbered(editor.index,false),'新增巡點',el('small','','點地圖可調整位置'));
    article.append(title,editor.form);
    $('list').append(article);
  } else {
    points.forEach((p,i)=>{
      if (filter!=='all' && p.done!==(filter==='done')) return;
      const editing = editor?.index===i;
      const active = p.id===round.selectedId;
      const article = el('article','item'+(active?' active':'')+(editing?' editing':''));
      article.id = 'item-'+i;
      const row = el('div','row');
      const open = el('button','open');
      open.setAttribute('aria-expanded',String(editing));
      open.setAttribute('aria-label',(editing?'收合':'開啟')+'巡點 '+(i+1)+' '+p.name+' X '+p.x+' Y '+p.y);
      if (active) open.setAttribute('aria-current','true');
      const description = el('span','description');
      description.append(el('b','',p.name));
      if (!editing) {
        if (p.note) description.append(el('span','',p.note));
        description.append(el('span','xy','X '+p.x+'　Y '+p.y));
      }
      open.append(numbered(i,p.done),description);
      open.onclick = () => editing ? guard(closeEditor) : openRecord(i,true);
      row.append(open);
      article.append(row);
      if (editing) {
        open.append(icon('up'));
        article.append(editor.form);
      } else {
        const toggle = el('button','toggle');
        toggle.title = p.done?'改為待巡':'標記完成';
        toggle.setAttribute('aria-label',toggle.title+' '+(i+1)+' '+p.name);
        toggle.setAttribute('aria-pressed',String(p.done));
        const box = el('span');
        if (p.done) box.append(icon('check'));
        toggle.append(box);
        toggle.onclick = () => guard(()=>{
          p.done = !p.done;
          round.selectedId = p.id;
          closeEditor();
          if (filter!=='all') message('已移至「'+(p.done?'已完成':'待巡')+'」');
        });
        row.append(toggle);
      }
      $('list').append(article);
    });
    if (total && !$('list').childElementCount)
      $('list').append(el('p','noResults',filter==='done'?'還沒有已完成的巡點':'所有巡點都已完成'));
  }
  drawPins();
  resizeMap();
}
function fitsFilter(p) {
  return filter==='all' || p.done===(filter==='done');
}
for (const b of $('filters').children) {
  b.onclick = ()=>guard(()=>{
    filter = b.dataset.filter;
    closeEditor();
    $('scroll').scrollTop = 0;
  });
}
async function guard(action) {
  if (editor?.dirty && !(await ask('捨棄未儲存的變更？','離開後，這次的修改將不會保留。','捨棄變更'))) return;
  action();
}
function closeEditor() {
  const closing = editor;
  editor = null;
  setPlacing(false);
  render();
  if (closing && $('scroll').scrollTop < 44) $('scroll').scrollTop = 0;
  persist();
}
function openRecord(index,pan) {
  guard(()=>{
    const p = round.points[index];
    if (!fitsFilter(p)) filter='all';
    round.selectedId = p.id;
    edit(index,p,false);
    if (pan) map.setView([p.y,p.x], map.getZoom(), {animate:false,reset:true});
    else keepVisible(p);
    persist();
  });
}
function startNew(x,y) {
  guard(()=>{
    let next = round.points.length+1;
    const used = new Set([...round.points,...removed.map(r=>r.point)].map(p=>p.id));
    while (used.has('point-'+next)) next++;
    const point = {id:'point-'+next,name:'',x,y,note:'',done:false};
    edit(round.points.length,point,true);
    pendingStatus();
    keepVisible(point);
    if (matchMedia('(pointer:fine)').matches) editor.form.elements.pointName.focus({preventScroll:true});
  });
}
function keepVisible(p) {
  const spot = map.latLngToContainerPoint([p.y,p.x]);
  const s = map.getSize();
  if (spot.x<32 || spot.x>s.x-32 || spot.y<80 || spot.y>s.y-44) {
    map.setView([p.y,p.x],map.getZoom(),{animate:false,reset:true});
  }
}
function edit(index,p,isNew) {
  const form = $('record').content.firstElementChild.cloneNode(true);
  renderIcons(form);
  editor = {form,index,isNew,dirty:false,preview:{...p}};
  setPlacing(false);
  const f = form.elements;
  f.pointName.value = p.name;
  f.x.value = p.x;
  f.y.value = p.y;
  f.note.value = p.note;
  f.done.checked = p.done;
  showPosition(p.x,p.y);
  form.oninput = event => {
    if (!editor.dirty) pendingStatus();
    editor.dirty = true;
    f.pointName.setCustomValidity(f.pointName.value.trim()?'':'請輸入巡點名稱');
    const x=f.x.valueAsNumber,y=f.y.valueAsNumber;
    if (event.target===f.done) editor.preview.done=f.done.checked;
    if (event.target===f.x || event.target===f.y) {
      if (!validPosition(x,y)) return;
      editor.preview.x=x;
      editor.preview.y=y;
      showPosition(x,y);
    }
    if (event.target!==f.pointName && event.target!==f.note) drawPins();
  };
  form.onsubmit = event => {
    event.preventDefault();
    saveRecord();
  };
  form.querySelector('.cancel').onclick = closeEditor;
  const remove = form.querySelector('.remove');
  remove.hidden = isNew;
  remove.onclick = () => {
    const [point] = round.points.splice(index,1);
    removed.push({point,index});
    round.selectedId=null;
    closeEditor();
  };
  render();
  reveal(index);
}
function saveRecord() {
  const {index,isNew,form,preview} = editor;
  if (!form.reportValidity()) return false;
  const f = form.elements;
  const old = round.points[index];
  const p = {...preview,name:f.pointName.value,x:f.x.valueAsNumber,y:f.y.valueAsNumber,note:f.note.value,done:f.done.checked};
  // Preserve JSON line endings when a user edits another field.
  if (old && old.note.replace(/\r\n?/g,'\n')===p.note) p.note=old.note;
  round.points[index]=p;
  round.selectedId=p.id;
  if (!fitsFilter(p)) filter='all';
  closeEditor();
  if (isNew || p.x!==old.x || p.y!==old.y) keepVisible(p);
  reveal(index);
  message(isNew?'已新增巡點':'已儲存變更');
  return true;
}
$('undo').onclick = () => guard(()=>{
  const {index,point} = removed.pop();
  round.points.splice(index,0,point);
  round.selectedId=point.id;
  if (!fitsFilter(point)) filter='all';
  closeEditor();
  reveal(index);
  message('已復原巡點');
});

function restore(data, history=[]) {
  loading = true;
  round=data;
  removed=history;
  editor=null;
  filter='all';
  setPlacing(false);
  document.body.classList.remove('hasEditor');
  map.invalidateSize({pan:false});
  Object.entries(layers).forEach(([name,layer])=>{
    if (name!==data.view.layer) layer.remove();
  });
  layers[data.view.layer].addTo(map);
  map.setView(data.view.center,data.view.zoom,{reset:true,animate:false});
  $('position').value='點選地圖查看座標';
  $('scroll').scrollTop=0;
  render();
  const selected = data.points.findIndex(p=>p.id===data.selectedId);
  if (selected!==-1) {
    reveal(selected);
    const p = data.points[selected];
    showPosition(p.x,p.y);
  }
  loading=false;
  persist();
}
async function importRound(read) {
  let data;
  try {
    data = JSON.parse(await read());
    checkRound(data);
  } catch(err) {
    await ask('匯入失敗', (err instanceof SyntaxError ? '檔案不是有效的 JSON。' : err.message)+' 目前的巡點記錄已保留。');
    return;
  }
  if (round.points.length || removed.length || editor) {
    if (!(await ask('取代目前的巡點記錄？',
      '匯入的 '+data.points.length+' 筆巡點將取代目前的 '+round.points.length+' 筆記錄、未儲存的變更及刪除記錄。','確認匯入'))) return;
  }
  restore(data);
  message('已匯入 '+data.points.length+' 筆巡點');
}
$('import').onclick = () => $('file').click();
$('file').onchange = () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (file) importRound(()=>file.text());
};
$('sample').onclick = () => importRound(async()=> (await fetch('./round.json')).text());

function csvText() {
  const keys = ['id','name','x','y','note','done'];
  function escapeField(value) {
    const s=String(value);
    return /[,"\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
  }
  return [keys.join(','), ...round.points.map(p => keys.map(k=>escapeField(p[k])).join(','))].join('\r\n')+'\r\n';
}
async function download(csv) {
  if (editor && (editor.dirty || editor.isNew)) {
    if (!editor.form.reportValidity()) return;
    if (!(await ask('儲存本次修改後匯出？','交接資料會包含這次輸入的巡點內容。','儲存並匯出'))) return;
    if (!saveRecord()) return;
  }
  const blob = new Blob([csv?csvText():JSON.stringify(round,null,2)],{type:(csv?'text/csv':'application/json')+';charset=utf-8'});
  const link = el('a');
  link.href = URL.createObjectURL(blob);
  link.download = '海風展館-'+(csv?'巡點記錄.csv':'交接檔.json');
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
$('export').onclick = () => download(false);
$('csv').onclick = () => download(true);
let saved;
try {
  const stored = localStorage.getItem(storageKey);
  if (stored) {
    const state = JSON.parse(stored);
    checkRound(state.round);
    saved = state;
  }
} catch {
  message('本機記錄讀取失敗');
}
if (saved) restore(saved.round,saved.removed);
else {render();persist();}
