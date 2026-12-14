'use strict';
const key = 'field-notes:v1', viewKey = 'field-notes:view:v1';
const $ = s => document.querySelector(s), clone = x => JSON.parse(JSON.stringify(x));
const audio = $('#recording'), wave = $('#waveform'), handles = $('#handles');
const mobile = matchMedia('(max-width:880px)');
let session, waveform, view, preview = null, drag = null, frame, statusTimer;
const region = id => session.regions.find(r => r.id === id);
const selected = () => region(view.selected);
const draftKey = () => view.creating ? 'new' : view.selected;
const duration = () => session.recording.durationMs;
const percent = ms => 100 * ms / duration() + '%';
const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
const rangeText = r => r.startMs + '–' + r.endMs + ' ms';
const valid = (r,limit=duration()) =>
  Number.isInteger(r.startMs) && Number.isInteger(r.endMs) &&
  r.startMs >= 0 && r.startMs < r.endMs && r.endMs <= limit;

function say(text) {
  clearTimeout(statusTimer);
  $('#status').textContent = text;
  if (!text) return;
  statusTimer = setTimeout(() => $('#status').textContent = '', 2400);
}
function persist() {localStorage.setItem(key, JSON.stringify(session))}
function keepView() {localStorage.setItem(viewKey, JSON.stringify(view))}
function rowNode(tag, text, cls) {
  const n = document.createElement(tag);
  n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#'+name);
  svg.append(use);
  svg.setAttribute('aria-hidden','true');
  return svg;
}

// Session JSON retains the original schema. The current selection and drafts are local.
function setSession(data, savedView) {
  session = data;
  view = savedView?.sessionId === data.sessionId && savedView ? savedView :
    {sessionId:data.sessionId, selected:null, query:'', creating:false, open:false, drafts:{}};
  if (!selected()) view.selected = region(data.history.at(-1)?.id)?.id ?? data.regions[0]?.id ?? null;
  $('#find').value = view.query;
  $('#session-title').textContent = data.title;
  $('#summary').textContent = [data.sessionId, data.recording.sampleRate/1000+' kHz',
    data.recording.channels === 1 ? 'Mono' : data.recording.channels+' channels',
    duration()/1000+' seconds'].join('   ·   ');
  $('#start').max = duration()-1;
  $('#end').max = duration();
  persist();
  render();
}
function updateUndo() {
  const last = session.history.at(-1);
  $('#undo').disabled = !last;
  $('#undo').title = last ? 'Undo '+last.type+' '+last.id : 'Undo';
}
function render() {
  keepView();
  updateUndo();
  renderList();
  drawBands();
  renderForm();
  updateSelection();
}
function renderList() {
  const q = view.query.trim().toLocaleLowerCase();
  const host = $('#regions');
  host.replaceChildren();
  for (const r of session.regions) {
    if (q && ![r.id,r.label,r.note,...r.tags].join(' ').toLocaleLowerCase().includes(q)) continue;
    const active = r.id === view.selected;
    const card = rowNode('article','',active ? 'chosen' : '');
    card.dataset.id = r.id;
    const pick = rowNode('button','','select-row');
    pick.setAttribute('aria-pressed',active);
    pick.append(rowNode('span',r.id,'badge'),rowNode('strong',r.label),
      rowNode('span',rangeText(r),'digits'),rowNode('span',r.note,'note'));
    pick.addEventListener('click',()=>select(r.id,'row'));
    const actions = rowNode('div','','actions');
    for (const [name,symbol,fn] of [
      ['Seek','seek',()=>seek(r)], ['Edit','pencil',()=>edit(r.id)], ['Delete','trash',()=>remove(r.id)]
    ]) {
      const btn = rowNode('button','','icon '+name.toLowerCase());
      btn.append(icon(symbol));
      btn.title = name+' '+r.id;
      btn.setAttribute('aria-label',btn.title);
      btn.addEventListener('click',fn);
      actions.append(btn);
    }
    card.append(pick,actions);
    host.append(card);
  }
  const matches = host.childElementCount;
  $('#count').textContent = q ? matches+'/'+session.regions.length : matches;
  if (!matches) host.append(rowNode('p',q?'No matching regions.':'No regions yet.','empty'));
}
function selectedRow() {return $('#regions .chosen')}
function focusAfter(selector) {
  const target = $(selector);
  if (target) target.focus({preventScroll:true});
}
function select(id, source) {
  say('');
  if (preview) stopPreview();
  view.selected = id;
  view.creating = false;
  view.open = !!view.drafts[id];
  render();
  if (source === 'marker') {
    focusAfter('.band.chosen .marker');
    if (!mobile.matches) selectedRow()?.scrollIntoView({block:'nearest'});
  } else {
    focusAfter('article.chosen .'+source);
    if (wave.getBoundingClientRect().top < 0) wave.scrollIntoView({block:'start'});
  }
}
function seek(r) {
  select(r.id,'seek');
  audio.currentTime = r.startMs / 1000;
  playhead();
  say('At '+r.id+' · '+r.startMs+' ms');
}
function edit(id,field='label') {
  say('');
  if (preview) stopPreview();
  view.creating = !id;
  if (id) view.selected = id;
  view.open = true;
  render();
  $('#'+field).focus({preventScroll:true});
  $('#editor').scrollIntoView({block:'nearest'});
}
function initialForm() {
  if (!view.creating) return selected();
  const startMs = Math.min(duration()-1,Math.floor(audio.currentTime*1000));
  return {label:'', startMs, endMs:Math.min(duration(),startMs+1000), note:'',tags:[]};
}
function renderForm() {
  const base = initialForm();
  $('#editor').hidden = !base;
  $('#editor').classList.toggle('open',view.open);
  if (!base) return;
  const saved = view.drafts[draftKey()];
  const data = saved || base;
  $('#edit-title').textContent = view.creating ? 'Add region' : 'Edit '+base.id;
  $('#draft').textContent = saved ? 'Unsaved' : '';
  $('#label').value = data.label;
  $('#start').value = data.startMs;
  $('#end').value = data.endMs;
  $('#note').value = data.note;
  $('#tags').replaceChildren();
  if (base.tags.length) $('#tags').append('Tags',rowNode('span',base.tags.join(', ')));
  $('#error').textContent = '';
}
function readForm() {
  return {label:$('#label').value,startMs:$('#start').value,endMs:$('#end').value,note:$('#note').value};
}
$('#form').addEventListener('input',()=>{
  const fields = readForm();
  const dirty = view.creating || Object.keys(fields).some(k=>fields[k]!==String(selected()[k]));
  if (dirty) view.drafts[draftKey()] = fields;
  else delete view.drafts[draftKey()];
  $('#draft').textContent = dirty ? 'Unsaved' : '';
  $('#error').textContent = '';
  view.open = true;
  keepView();
});
function exitEdit() {
  view.creating = false;
  view.open = false;
  render();
  if (mobile.matches) {
    wave.scrollIntoView({block:'nearest'});
    focusAfter(selected()?'#edit-selected':'#add');
  } else focusAfter('article.chosen .select-row');
}
$('#cancel').addEventListener('click',()=>{
  delete view.drafts[draftKey()];
  exitEdit();
});
$('#form').addEventListener('keydown',e=>{
  if (e.key==='Escape') exitEdit();
});
function commit(r,changes) {
  if (Object.keys(changes).every(k=>changes[k]===r[k])) return false;
  const before = clone(r);
  Object.assign(r,changes);
  session.history.push({type:'edit',id:r.id,before,after:clone(r)});
  persist();
  return true;
}
$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const fields = readForm();
  const data = {label:fields.label.trim(),startMs:$('#start').valueAsNumber,endMs:$('#end').valueAsNumber,note:fields.note};
  if (!data.label || !valid(data)) {
    $('#error').textContent = data.label ? 'Enter whole milliseconds from 0 to '+duration()+', with start before end.' : 'Enter a label.';
    $('#form .actions').scrollIntoView({block:'nearest'});
    return;
  }
  if (preview) stopPreview();
  delete view.drafts[draftKey()];
  if (view.creating) {
    let n = 1;
    while (region('R'+String(n).padStart(2,'0'))) n++;
    const id = 'R'+String(n).padStart(2,'0');
    const after = {id,...data,tags:[]};
    session.regions.push(after);
    session.history.push({type:'add',id,after:clone(after)});
    view.selected = id;
    persist();
  } else commit(selected(),data);
  exitEdit();
  say('Saved '+view.selected);
});
function remove(id) {
  if (preview) stopPreview();
  const index = session.regions.findIndex(r=>r.id===id);
  const before = clone(session.regions[index]);
  session.regions.splice(index,1);
  session.history.push({type:'delete',id,index,before});
  delete view.drafts[id];
  if (view.selected===id) {
    view.selected = session.regions[Math.min(index,session.regions.length-1)]?.id ?? null;
    view.open = view.creating;
  }
  persist();
  render();
  focusAfter('#undo');
  say('Deleted '+id);
}
function undo() {
  const change = session.history.pop();
  if (!change) return;
  if (preview) stopPreview();
  const {type,id,before,index} = change;
  if (type==='edit') {
    const i = session.regions.findIndex(r=>r.id===id);
    if (i>=0) {
      updateDraftRange(session.regions[i],before);
      session.regions[i] = before;
    }
  } else if (type==='delete') session.regions.splice(index,0,before);
  else if (type==='add') {
    session.regions = session.regions.filter(r=>r.id!==id);
    delete view.drafts[id];
  }
  view.selected = region(id)?.id ?? selected()?.id ?? session.regions[0]?.id ?? null;
  view.creating = view.open = false;
  persist();
  render();
  say('Undid '+type+' '+id);
}
$('#add').addEventListener('click',()=>edit(null));
$('#undo').addEventListener('click',undo);
$('#edit-selected').addEventListener('click',()=>edit(view.selected));
$('#find').addEventListener('input',e=>{
  view.query = e.target.value;
  keepView();
  renderList();
});

function download(name,content,type) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([content],{type}));
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('#save').addEventListener('click',()=>download('field-notes.json',JSON.stringify(session,null,2)+'\n','application/json'));
$('#csv').addEventListener('click',()=>{
  const columns = ['id','label','startMs','endMs','note'];
  const quote = value => /[",\r\n]/.test(value) ? '"'+String(value).replaceAll('"','""')+'"' : value;
  const rows = session.regions.map(r=>columns.map(k=>quote(r[k])).join(','));
  download('field-notes.csv',[columns.join(','),...rows].join('\r\n')+'\r\n','text/csv;charset=utf-8');
});
$('#open').addEventListener('click',()=>$('#file').click());
$('#file').addEventListener('change',async e=>{
  const f = e.target.files[0];
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (data.recording?.durationMs !== waveform.durationMs || !Array.isArray(data.regions) ||
        !Array.isArray(data.history) || data.regions.some(r=>!valid(r,data.recording.durationMs) ||
          !Array.isArray(r.tags) || !r.id || !r.label)) throw Error('Open a valid Field Notes session.');
    if (preview) stopPreview();
    audio.pause();
    audio.currentTime = 0;
    setSession(data);
    say('Opened '+f.name);
  } catch (err) {say(err.message)}
  e.target.value = '';
});

// The same time-to-pixel mapping drives the peak bars, selection, cursor and gestures.
function ruler() {
  const host = $('#ruler'), width = wave.clientWidth;
  host.replaceChildren();
  const every = width < 500 ? 5 : width < 850 ? 2 : 1;
  for(let i=0; i<=duration()/1000; i++) {
    const major = i % every === 0;
    const tick = rowNode('div','',major?'tick':'tick short');
    tick.style.left = percent(i*1000);
    if (major) tick.append(rowNode('span','0:'+String(i).padStart(2,'0')));
    host.append(tick);
  }
}
function paint(r) {
  const canvas = $('#peaks');
  const w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio;
  if (!w || !h) return;
  if (canvas.width!==Math.round(w*dpr) || canvas.height!==Math.round(h*dpr)) {
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
  }
  const c = canvas.getContext('2d');
  c.setTransform(dpr,0,0,dpr,0,0);
  c.clearRect(0,0,w,h);
  const peaks = waveform.peaks;
  const count = Math.min(peaks.length,Math.floor(w / (w>700 ? 3 : 2)));
  const step = w/count;
  c.fillStyle = '#a3bac8';
  c.fillRect(0,Math.round(h/2),w,1);
  for(let i=0; i<count; i++) {
    const first = Math.floor(i*peaks.length/count), last = Math.floor((i+1)*peaks.length/count);
    let amplitude = 0;
    for(let j=first; j<last; j++) amplitude = Math.max(amplitude,peaks[j]);
    const t = (i+0.5)/count*duration();
    const height = Math.max(2,Math.round(h*.8*amplitude));
    c.fillStyle = r && t>=r.startMs && t<r.endMs ? '#0879bc' : '#557c95';
    c.fillRect(Math.round(i*step),Math.round(h/2)-height,Math.round(step)-1,height*2);
  }
}
function place(el,r) {
  el.style.left = percent(r.startMs);
  el.style.width = percent(r.endMs-r.startMs);
}
function drawBands() {
  const host = $('#bands');
  host.replaceChildren();
  for (const r of session.regions) {
    const active = r.id===view.selected;
    const band = rowNode('div','',active ? 'band chosen' : 'band');
    band.dataset.id = r.id;
    place(band,r);
    const btn = rowNode('button',r.id,'marker');
    btn.setAttribute('aria-pressed',active);
    btn.title = [r.id,r.label,rangeText(r),r.note].join(' · ');
    btn.setAttribute('aria-label','Select '+r.id+' '+r.label+' '+rangeText(r));
    btn.addEventListener('click',()=>select(r.id,'marker'));
    band.addEventListener('click',e=>{if (e.target===band && !active) select(r.id,'marker')});
    band.append(btn);
    host.append(band);
  }
  positionMarkers();
}
function positionMarkers() {
  // Keep labels apart even when two regions occupy the same audio.
  const items = [...document.querySelectorAll('.band')].sort((a,b)=>a.offsetLeft+a.offsetWidth/2-b.offsetLeft-b.offsetWidth/2);
  const spacing = mobile.matches ? 37 : 44;
  const perLine = Math.floor(wave.clientWidth/spacing)+1;
  const lines = Math.max(1,Math.ceil(items.length/perLine));
  wave.style.marginTop = (lines-1)*30+'px';
  for (let line=0;line<lines;line++) {
    const group = items.filter((_,i)=>i%lines===line);
    const centers = group.map(b=>b.offsetLeft+b.offsetWidth/2);
    let last = -spacing;
    group.forEach((band,i)=>{
      const limit = wave.clientWidth-(group.length-1-i)*spacing;
      const next = centers[i+1] ?? Infinity;
      const ideal = Math.min(centers[i],(centers[i]+next-spacing)/2);
      const x = clamp(ideal,last+spacing,limit);
      const marker = band.firstElementChild;
      marker.style.top = -32-line*30+'px';
      marker.style.left = x-band.offsetLeft+'px';
      last = x;
    });
  }
}
function updateSelection(r=selected()) {
  handles.hidden = !r;
  $('#preview').disabled = $('#edit-selected').disabled = !r;
  $('#current-id').hidden = !r;
  $('#current-id').textContent = r?.id ?? '';
  $('#current-name').textContent = r?.label ?? 'No selection';
  $('#current-time').textContent = r ? rangeText(r) : '';
  if (r) {
    place($('.band.chosen'),r);
    if (drag) positionMarkers();
    handles.classList.toggle('short',(r.endMs-r.startMs)*wave.clientWidth/duration()<105 || mobile.matches);
    $('#start-handle').style.left = percent(r.startMs);
    $('#move-handle').style.left = percent((r.startMs+r.endMs)/2);
    $('#end-handle').style.left = percent(r.endMs);
    $('#preview').title = 'Preview '+r.id+' · '+rangeText(r);
    $('#start-handle').setAttribute('aria-description',r.startMs+' ms. Left or right arrow adjusts by 1 ms. Hold Shift for 100 ms.');
    $('#end-handle').setAttribute('aria-description',r.endMs+' ms. Left or right arrow adjusts by 1 ms. Hold Shift for 100 ms.');
    $('#move-handle').setAttribute('aria-description',rangeText(r)+'. Left or right arrow moves by 1 ms. Hold Shift for 100 ms.');
    const row = $('article.chosen .digits');
    if (row) row.textContent = rangeText(r);
  }
  paint(r);
  playhead();
}
function updateDraftRange(before,after) {
  const draft = view.drafts[before.id];
  if (!draft) return;
  for (const k of ['startMs','endMs']) {
    if (draft[k]===String(before[k])) draft[k] = String(after[k]);
  }
}
function shifted(r,part,delta) {
  let {startMs,endMs} = r;
  if (part==='move') {
    delta = clamp(delta,-startMs,duration()-endMs);
    startMs += delta;
    endMs += delta;
  } else if (part==='start') startMs = Math.max(0,startMs+delta);
  else endMs = Math.min(duration(),endMs+delta);
  return {...r,startMs,endMs};
}
function showMotion(r) {
  updateSelection(r);
  if (!view.creating && !view.drafts[r.id]) {
    $('#start').value = r.startMs;
    $('#end').value = r.endMs;
  }
}
function finishMotion(r) {
  if (!valid(r)) {
    say('Start must be before end.');
    showMotion(selected());
    positionMarkers();
    return;
  }
  updateDraftRange(selected(),r);
  if (commit(selected(),{startMs:r.startMs,endMs:r.endMs})) {
    keepView();
    updateUndo();
    renderForm();
    const marker = $('.band.chosen .marker');
    marker.title = [r.id,r.label,rangeText(r),r.note].join(' · ');
    marker.setAttribute('aria-label','Select '+r.id+' '+r.label+' '+rangeText(r));
    positionMarkers();
  }
  showMotion(selected());
}
function dragValue(e) {
  const delta = Math.round((e.clientX-drag.x)*duration()/drag.width);
  return shifted(drag.before,drag.part,delta);
}
wave.addEventListener('pointerdown',e=>{
  if (!e.isPrimary || e.button!==0 || drag || e.target.closest('.marker')) return;
  const band = e.target.closest('.band');
  if (band && !band.classList.contains('chosen')) return;
  const part = e.target.closest('[data-drag]')?.dataset.drag || (band && 'move');
  const rect = wave.getBoundingClientRect();
  say('');
  if (preview) stopPreview();
  if (!part) {
    audio.currentTime = clamp((e.clientX-rect.left)/rect.width,0,1)*duration()/1000;
    playhead();
    return;
  }
  e.preventDefault();
  drag = {pointerId:e.pointerId,x:e.clientX,width:rect.width,part,before:clone(selected()),moved:false};
  wave.setPointerCapture(e.pointerId);
  handles.classList.add('dragging');
});
wave.addEventListener('pointermove',e=>{
  if (!drag || drag.pointerId!==e.pointerId) return;
  if (Math.abs(e.clientX-drag.x)>=2) drag.moved = true;
  if (!drag.moved) return;
  const r = dragValue(e);
  showMotion(valid(r) ? r : drag.before);
});
function releaseDrag() {
  const {pointerId} = drag;
  drag = null;
  handles.classList.remove('dragging');
  if (wave.hasPointerCapture(pointerId)) wave.releasePointerCapture(pointerId);
}
function cancelDrag() {
  if (!drag) return;
  releaseDrag();
  showMotion(selected());
  positionMarkers();
}
wave.addEventListener('pointerup',e=>{
  if (!drag || drag.pointerId!==e.pointerId) return;
  const r = dragValue(e), {moved,part} = drag;
  releaseDrag();
  if (moved) finishMotion(r);
  else if (part!=='move') edit(r.id,part);
});
wave.addEventListener('pointercancel',cancelDrag);
wave.addEventListener('lostpointercapture',cancelDrag);
document.addEventListener('keydown',e=>{if(e.key==='Escape') cancelDrag()});
handles.addEventListener('keydown',e=>{
  if (drag) return;
  const part = e.target.dataset.drag;
  if (e.key==='Enter' || e.key===' ') {
    e.preventDefault();
    edit(view.selected,part==='move'?'start':part);
    return;
  }
  if (e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
  e.preventDefault();
  if (preview) stopPreview();
  const delta = (e.key==='ArrowRight' ? 1 : -1)*(e.shiftKey ? 100 : 1);
  finishMotion(shifted(selected(),part,delta));
});

function playhead() {
  $('#playhead').style.left = percent(audio.currentTime*1000);
}
function stopPreview(atEnd=false) {
  if (!preview) return;
  const end = preview.endMs/1000;
  preview = null;
  audio.pause();
  if (atEnd) audio.currentTime = end;
  $('#preview').replaceChildren(icon('play'),rowNode('span','Preview'));
  $('#preview').setAttribute('aria-label','Preview selected region');
  playhead();
}
function playbackTick() {
  if (preview && audio.currentTime*1000>=preview.endMs) stopPreview(true);
  playhead();
  if (!audio.paused) frame=requestAnimationFrame(playbackTick);
}
audio.addEventListener('play',()=>{
  cancelAnimationFrame(frame);
  playbackTick();
});
audio.addEventListener('pause',()=>{
  if (!audio.paused) return;
  cancelAnimationFrame(frame);
  if (preview) stopPreview(audio.ended);
  playhead();
});
audio.addEventListener('timeupdate',playhead);
audio.addEventListener('seeking',()=>{
  const time = audio.currentTime*1000;
  if (preview && (time<preview.startMs-.5 || time>preview.endMs)) stopPreview();
  playhead();
});
$('#preview').addEventListener('click',async()=>{
  if (preview) return stopPreview();
  preview = clone(selected());
  audio.currentTime = preview.startMs/1000;
  $('#preview').replaceChildren(icon('stop'),rowNode('span','Stop'));
  $('#preview').setAttribute('aria-label','Stop preview');
  try {await audio.play()}
  catch (err) {
    if (preview) {
      stopPreview();
      say('Could not play this recording.');
    }
  }
});

(async()=>{
  const saved = localStorage.getItem(key);
  const [data,peaks] = await Promise.all([
    saved ? JSON.parse(saved) : fetch('session.json').then(r=>r.json()),
    fetch('waveform.json').then(r=>r.json())
  ]);
  waveform = peaks;
  setSession(data,saved ? JSON.parse(localStorage.getItem(viewKey)) : null);
  new ResizeObserver(()=>{
    ruler();
    positionMarkers();
    updateSelection();
  }).observe(wave);
})();
