'use strict';

const key = 'field-notes:v1', viewKey = 'field-notes:view:v1';
const $ = selector => document.querySelector(selector);
const clone = value => JSON.parse(JSON.stringify(value));
const audio = $('#recording'), waveform = $('#waveform'), editor = $('#editor');
const palette = [
  ['#7aebc3','#12705c'], ['#ffc875','#915008'], ['#baa9ff','#6544b0'],
  ['#ff9d89','#a34230'], ['#80caff','#1d638f']
];
let session, view, wave, editing, drag, preview, frame, stopTimer, statusTimer;
const total = () => session.recording.durationMs;
const region = id => session.regions.find(item => item.id === id);
const current = () => region(view.selected);
const validRange = (start,end,limit=total()) =>
  Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start < end && end <= limit;
const percent = ms => 100 * ms / total() + '%';
const time = ms => {
  const n = Math.round(ms);
  return String(Math.floor(n/60000)).padStart(2,'0') + ':' +
    String(Math.floor(n/1000)%60).padStart(2,'0') + '.' + String(n%1000).padStart(3,'0');
};

function persist() { localStorage.setItem(key,JSON.stringify(session)) }
function persistView() { localStorage.setItem(viewKey,JSON.stringify(view)) }
function say(text) {
  clearTimeout(statusTimer);
  $('#status').textContent = text;
  statusTimer = setTimeout(() => $('#status').textContent='',2300);
}
function node(tag,text,cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  svg.setAttribute('aria-hidden','true');
  use.setAttribute('href','#i-'+name);
  svg.append(use);
  return svg;
}
function colors(id) {
  const index = /^R\d+$/.test(id) ? Number(id.slice(1))-1 : session.regions.findIndex(r => r.id===id);
  return palette[Math.abs(index) % palette.length];
}
function tint(element,id) {
  const [tone,dark] = colors(id);
  element.style.setProperty('--tone',tone);
  element.style.setProperty('--dark',dark);
}

// The native player drives both the playhead and the end of a region preview.
function updateClock() {
  const ms = Math.min(total(),Math.round(audio.currentTime*1000));
  $('#cursor').style.left = percent(ms);
  $('#position').textContent = time(ms);
  $('#ruler').setAttribute('aria-valuenow',ms);
  $('#ruler').setAttribute('aria-valuetext',time(ms));
}
function transportState() {
  if (view && current()) $("#preview").ariaLabel = preview ? "Stop preview" : "Preview "+current().id+" "+current().label;
  const playing = !audio.paused;
  $('#play use').setAttribute('href',playing ? '#i-pause' : '#i-play');
  $('#play').ariaLabel = playing ? 'Pause recording' : 'Play recording';
  $('#play').title = $('#play').ariaLabel+' (Space)';
  $('#preview span').textContent = preview ? 'Stop' : 'Preview';
  $('#preview use').setAttribute('href',preview ? '#i-stop' : '#i-preview');
  $('#preview').setAttribute('aria-pressed',String(!!preview));
  $('#preview').title = preview ? 'Stop preview' : 'Preview selected region (P)';
}
function clearPreview() {
  clearTimeout(stopTimer);
  preview = null;
  transportState();
}
function pause() { audio.pause(); clearPreview() }
function stopAtEnd() {
  if (!preview) return;
  const remaining = preview.endMs - audio.currentTime*1000;
  if (remaining > 1 && !audio.paused) {
    clearTimeout(stopTimer);
    stopTimer = setTimeout(stopAtEnd, remaining);
    return;
  }
  const endMs = preview.endMs;
  pause();
  audio.currentTime = endMs/1000;
  updateClock();
}
function tick() {
  updateClock();
  if (preview && audio.currentTime*1000 >= preview.endMs) stopAtEnd();
  if (!audio.paused) frame = requestAnimationFrame(tick);
}
function play() {
  audio.play().catch(err => {
    if (err.name === 'AbortError') return;
    pause();
    say('Could not play this recording.');
  });
}
function togglePlayback() {
  if (!audio.paused) { pause(); return }
  clearPreview();
  if (audio.ended || audio.currentTime*1000 >= total()) audio.currentTime = 0;
  play();
}
function togglePreview() {
  if (preview) { pause(); return }
  if (!current()) return;
  preview = current();
  audio.currentTime = preview.startMs/1000;
  updateClock();
  play();
  transportState();
  stopAtEnd();
}
function seek(ms) {
  if (preview) pause();
  audio.currentTime = Math.max(0, Math.min(total(),ms))/1000;
  updateClock();
}
audio.addEventListener('play',transportState);
audio.addEventListener('playing',() => {
  cancelAnimationFrame(frame);
  if (preview) stopAtEnd();
  tick();
});
audio.addEventListener('pause',() => {
  cancelAnimationFrame(frame);
  if (audio.paused) clearPreview();
  updateClock();
});
audio.addEventListener('timeupdate',() => {
  if (!session) return;
  if (preview && audio.currentTime*1000 >= preview.endMs) stopAtEnd();
  updateClock();
});
$('#play').onclick = togglePlayback;
$('#rewind').onclick = () => seek(0);
// A rapid tap after a waveform drag can lose the browser's synthesized click.
$('#preview').onpointerup = event => {
  if (event.pointerType==='touch' && event.isPrimary) togglePreview();
};
$('#preview').onclick = event => {
  if (event.pointerType!=='touch') togglePreview();
};
$('#ruler').onkeydown = event => {
  const step = event.shiftKey ? 1000 : 100;
  const pos = audio.currentTime*1000;
  const next = {ArrowLeft:pos-step,ArrowRight:pos+step,Home:0,End:total()}[event.key];
  if (next !== undefined) { event.preventDefault(); seek(next) }
};

// Peaks stay on the recording's time axis. Only the colored region overlay moves.
function drawRuler() {
  const ruler = $('#ruler');
  const divisions = ruler.clientWidth < 500 ? 4 : 10;
  ruler.replaceChildren();
  for (let i=0; i<=divisions*4; i++) {
    const tick = node('span',null,'tick');
    tick.style.left = (100*i/(divisions*4))+'%';
    if (i%4===0) {
      tick.classList.add('major');
      tick.append(node('span',String(total()*i/(divisions*4000))+'s'));
    }
    ruler.append(tick);
  }
}
function drawPeaks(active=current()) {
  const canvas = $('#peaks'), ctx = canvas.getContext('2d');
  const width = canvas.clientWidth, height = canvas.clientHeight, dpr = window.devicePixelRatio;
  if (!width || !height) return;
  const px = Math.round(width*dpr), py = Math.round(height*dpr);
  if (canvas.width !== px || canvas.height !== py) { canvas.width=px; canvas.height=py }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  const divisions = width < 500 ? 4 : 10;
  ctx.fillStyle = '#75949326';
  for (let i=0;i<=divisions;i++) ctx.fillRect(Math.floor(width*i/divisions),0,1,height);
  const ranges = session.regions.filter(r=>r.id!==active?.id);
  if (active) ranges.unshift(active);
  const tones = ranges.map(r=>colors(r.id)[0]);
  const stride = width < 500 ? 2 : 3;
  const center = height*.56;
  for (let x=0;x<width;x+=stride) {
    const t = (x+stride/2)*total()/width;
    const i = Math.floor(x*total()/width/wave.intervalMs);
    const j = Math.ceil((x+stride)*total()/width/wave.intervalMs);
    let peak = 0;
    for (let k=i;k<j;k++) peak = Math.max(peak,wave.peaks[k]||0);
    const h = Math.max(1,peak*height*.64);
    const band = ranges.findIndex(r=>r.startMs<=t && r.endMs>t);
    ctx.fillStyle = band < 0 ? '#87a5a7' : tones[band];
    ctx.fillRect(x,center-h,stride===2 ? 1.25 : 2,h*2);
  }
}
function bandNode(r) {
  const band = node('div',null,'band');
  band.dataset.id = r.id;
  tint(band,r.id);
  const move = node('button',null,'move');
  move.dataset.part = 'move';
  const cap = node('span',null,'cap');
  cap.append(icon('move'),node('span',r.id,'code'));
  move.append(cap);
  move.onclick = event => { if (!event.detail) select(r.id) };
  band.append(move);
  for (const part of ['start','end']) {
    const handle = node('button',null,'handle '+part);
    handle.dataset.part = part;
    const grip = node('span');
    grip.append(icon('grip'));
    handle.append(grip);
    handle.onclick = event => { if (!event.detail) edit(r.id,part) };
    band.append(handle);
  }
  positionBand(band,r);
  return band;
}
function positionBand(band,r) {
  band.style.left = percent(r.startMs);
  band.style.width = percent(r.endMs-r.startMs);
  band.classList.toggle('compact',(r.endMs-r.startMs)*waveform.clientWidth/total()<65);
  const move = band.querySelector('.move');
  move.ariaLabel = 'Move '+r.id+' '+r.label+', '+r.startMs+' to '+r.endMs+' ms';
  move.title = r.id+' · '+r.label+' · Drag to move';
  for (const part of ['start','end']) {
    const b = band.querySelector('.'+part);
    b.ariaLabel = 'Adjust '+part+' of '+r.id+', '+r[part+'Ms']+' ms';
    b.title = 'Drag to adjust '+part+' · Arrow keys to fine-tune';
  }
}
function drawSelection(r=current()) {
  $('#current-id').hidden = !r;
  $('#current-label').textContent = r ? r.label : 'No region selected';
  $('#range').textContent = r ? r.startMs+' – '+r.endMs+' ms' : '';
  $('#duration').textContent = r ? ((r.endMs-r.startMs)/1000).toFixed(3)+' s' : '';
  $('#duration').hidden = !r;
  $('#edit').disabled = $('#preview').disabled = !r;
  if (!r) return;
  $('#current-id').textContent = r.id;
  tint($('#current-id'),r.id);
  $('#edit').classList.toggle('has-draft',!!view.drafts[r.id]);
  $('#edit').ariaLabel = 'Edit selected region '+r.id;
  $('#preview').ariaLabel = preview ? 'Stop preview' : 'Preview '+r.id+' '+r.label;
}
function markSelection() {
  for (const band of $('#bands').children) {
    const selected = band.dataset.id === view.selected;
    band.classList.toggle('active',selected);
    band.querySelector('.move').tabIndex = selected ? 0 : -1;
    band.querySelector('.move').setAttribute('aria-pressed',selected);
    for (const handle of band.querySelectorAll('.handle')) handle.hidden=!selected;
  }
  for (const row of $('#regions').querySelectorAll('article')) {
    const selected = row.dataset.id === view.selected;
    row.classList.toggle('selected',selected);
    row.querySelector('.choose').setAttribute('aria-pressed',selected);
  }
  drawSelection();
  drawPeaks();
}
function select(id,reveal=false) {
  if (id !== view.selected) {
    if (preview) pause();
    view.selected = id;
    persistView();
    markSelection();
  }
  if (reveal && $('.studio').getBoundingClientRect().top < 0) {
    $('.studio').scrollIntoView({block:'start'});
  }
}
function adjusted(r,part,delta) {
  const startMs = r.startMs + (part==='end' ? 0 : delta);
  const endMs = r.endMs + (part==='start' ? 0 : delta);
  if (validRange(startMs,endMs)) return {...r,startMs,endMs};
}
function commitRange(before,after) {
  if (!after) { say('Keep start before end within 0–'+total()+' ms.'); return }
  if (before.startMs===after.startMs && before.endMs===after.endMs) return;
  if (preview) pause();
  recordEdit(after);
  persist();
  positionBand($('.band.active'),after);
  drawSelection();
  drawPeaks();
  renderRows();
  updateUndo();
  say(after.id+' · '+after.startMs+' – '+after.endMs+' ms');
}
waveform.addEventListener('pointerdown',event => {
  if (!event.isPrimary || event.button!==0 || drag) return;
  const button = event.target.closest('[data-part]');
  const rect = waveform.getBoundingClientRect();
  waveform.setPointerCapture(event.pointerId);
  drag = {pointer:event.pointerId,x:event.clientX,width:rect.width,left:rect.left,
    part:button?.dataset.part || 'seek',threshold:event.pointerType==='touch'?4:2};
  if (!button) {
    seek(Math.round((event.clientX-rect.left)*total()/rect.width));
    return;
  }
  drag.band = button.closest('.band');
  select(drag.band.dataset.id);
  drag.before = current();
});
function movePointer(event) {
  if (!drag || drag.pointer!==event.pointerId) return;
  if (drag.part==='seek') {
    seek(Math.round((event.clientX-drag.left)*total()/drag.width));
    return;
  }
  const dx = event.clientX-drag.x;
  if (!drag.changed && Math.abs(dx)<drag.threshold) return;
  if (!drag.changed && preview) pause();
  drag.changed = true;
  drag.after = adjusted(drag.before,drag.part,Math.round(dx*total()/drag.width));
  drag.band.classList.add('moving');
  drag.band.classList.toggle('invalid',!drag.after);
  const shown = drag.after||drag.before;
  positionBand(drag.band,shown);
  drawSelection(shown);
  drawPeaks(shown);
}
function finishPointer(event,cancel=false) {
  if (!drag || drag.pointer!==event.pointerId) return;
  if (!cancel) movePointer(event);
  const d = drag;
  drag = null;
  if (!d.changed) return;
  d.band.classList.remove('moving','invalid');
  if (cancel || !d.after) {
    positionBand(d.band,d.before);
    drawSelection();
    drawPeaks();
  }
  if (!cancel) commitRange(d.before,d.after);
}
waveform.addEventListener('pointermove',movePointer);
waveform.addEventListener('pointerup',e=>finishPointer(e));
waveform.addEventListener('pointercancel',e=>finishPointer(e,true));
waveform.addEventListener('lostpointercapture',e=>finishPointer(e,true));
$('#bands').onkeydown = event => {
  const part = event.target.dataset.part;
  if (!part || drag) return;
  if (['ArrowUp','ArrowDown'].includes(event.key)) {
    event.preventDefault();
    const index = session.regions.indexOf(current())+(event.key==='ArrowUp'?-1:1);
    if (session.regions[index]) {
      select(session.regions[index].id);
      $('.band.active .'+part).focus();
    }
  }
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const step = event.altKey ? 1 : event.shiftKey ? 100 : 10;
  const delta = event.key==='ArrowLeft' ? -step : step;
  commitRange(current(),adjusted(current(),part,delta));
};


function rowNode(r) {
  const row = node('article');
  row.dataset.id = r.id;
  tint(row,r.id);
  const choose = node('button',null,'choose');
  const identity = node('span',null,'identity');
  identity.append(node('span',r.id,'badge'),node('strong',r.label));
  identity.title = (r.tags||[]).join(', ');
  choose.append(identity,node('span',String(r.startMs),'ms start'),
    node('span',String(r.endMs),'ms end'),node('span',r.note,'note'));
  choose.ariaLabel = 'Select '+r.id+' '+r.label+', '+r.startMs+' to '+r.endMs+' ms. '+r.note;
  choose.setAttribute('aria-pressed',view.selected===r.id);
  choose.onclick = () => select(r.id,true);
  row.classList.toggle('selected',view.selected===r.id);
  const actions = node('div',null,'row-actions');
  for (const [name,fn] of [
    ['Seek',()=>{ select(r.id,true); seek(r.startMs); say('At '+r.id+' · '+time(r.startMs)) }],
    ['Edit',()=>{ select(r.id); edit(r.id) }],
    ['Delete',()=>remove(r.id)]
  ]) {
    const b = node('button',null,name.toLowerCase());
    b.append(icon(name.toLowerCase()),node('span',name));
    b.title = b.ariaLabel = name+' '+r.id;
    if (name==='Edit' && view.drafts[r.id]) {
      b.classList.add('has-draft');
      b.title = 'Resume draft for '+r.id;
    }
    b.onclick = fn;
    actions.append(b);
  }
  row.append(choose,actions);
  return row;
}
function renderRows() {
  const host = $('#regions');
  const q = view.filter.trim().toLocaleLowerCase();
  const rows = session.regions.filter(r => !q ||
    [r.id,r.label,r.note,...(r.tags||[])].join(' ').toLocaleLowerCase().includes(q));
  $('#count').textContent = q ? rows.length+'/'+session.regions.length : session.regions.length;
  host.replaceChildren(...rows.map(rowNode));
  if (!rows.length) {
    const empty = node('div',q?'No matching regions.':'No regions yet.','empty');
    if (q) {
      const clear = node('button','Clear filter');
      clear.onclick = () => { $('#find').value=''; filter(); $('#find').focus() };
      empty.append(clear);
    }
    host.append(empty);
  }
}
function updateUndo() {
  const last = session.history.at(-1);
  $('#undo').disabled = !last;
  $('#undo').title = last ? 'Undo '+last.type+' '+last.id+' (Ctrl+Z)' : 'Nothing to undo';
}
function render() {
  $('#session-title').textContent = session.title;
  const recording = session.recording;
  $('#summary').textContent = [session.sessionId,'WAV',recording.sampleRate/1000+' kHz',recording.channels===1?'Mono':'Stereo'].join('  ·  ');
  $('#total').textContent = time(total());
  $('#ruler').setAttribute('aria-valuemax',total());
  $('#start').max = total()-1;
  $('#end').max = total();
  $('#find').value = view.filter;
  $('#add').classList.toggle('has-draft',!!view.drafts.new);
  updateUndo();
  renderRows();
  $('#bands').replaceChildren(...session.regions.map(bandNode));
  drawRuler();
  markSelection();
  updateClock();
  transportState();
}
function filter() {
  view.filter = $('#find').value;
  persistView();
  renderRows();
}
$('#find').oninput = filter;
$('#regions').onkeydown = e => {
  if (!e.target.matches('.choose') || !['ArrowDown','ArrowUp'].includes(e.key)) return;
  e.preventDefault();
  const row = e.target.closest('article');
  const next = e.key==='ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
  if (next) { select(next.dataset.id); next.querySelector('.choose').focus() }
};

// Session history retains the original full-record before/after format.
function recordEdit(after) {
  const index = session.regions.findIndex(r=>r.id===after.id);
  const before = clone(session.regions[index]);
  session.regions[index] = after;
  session.history.push({type:'edit',id:after.id,before,after:clone(after)});
}
function finishChange(id,message) {
  view.selected = id;
  persist();
  persistView();
  render();
  say(message);
}
function remove(id) {
  const index = session.regions.findIndex(r=>r.id===id);
  const before = clone(session.regions[index]);
  if (preview?.id===id) pause();
  session.regions.splice(index,1);
  session.history.push({type:'delete',id,index,before});
  const next = session.regions[index]||session.regions.at(-1);
  finishChange(view.selected===id ? next?.id||null : view.selected,'Deleted '+id);
  $('#undo').focus({preventScroll:true});
}
function undo() {
  if (drag) return;
  const change = session.history.pop();
  if (!change) return;
  if (preview) pause();
  let id = change.id;
  if (change.type==='edit') {
    const index = session.regions.findIndex(r=>r.id===id);
    if (index>=0) session.regions[index]=change.before;
  } else if (change.type==='delete') {
    session.regions.splice(change.index,0,change.before);
  } else if (change.type==='add') {
    session.regions = session.regions.filter(r=>r.id!==id);
    delete view.drafts[id];
    id = current()?.id || session.regions.at(-1)?.id || null;
  }
  finishChange(id,'Undid '+change.type+' '+change.id);
  if ($('#undo').disabled) $('#play').focus({preventScroll:true});
}
$('#undo').onclick = undo;

// Keep local editing intent separate from the portable, committed session.
const fields = ['label','start','end','note'];
function edit(id,focus='label') {
  editing = id;
  const r = region(id);
  const start = Math.min(total()-1000,Math.floor(audio.currentTime*1000));
  const values = {
    label:r?.label||'',start:r?.startMs??start,end:r?.endMs??start+1000,note:r?.note||'',
    ...view.drafts[id||'new']
  };
  $('#edit-title').textContent = r ? 'Edit '+id : 'Add region';
  for (const name of fields) $('#'+name).value = values[name];
  $('#error').textContent = '';
  view.editor = id||'new';
  persistView();
  editor.showModal();
  $('#'+focus).focus();
}
$('#form').oninput = e => {
  const draft = view.drafts[editing||'new'] ||= {};
  if (editing) draft[e.target.id] = e.target.value;
  else for (const name of fields) draft[name] = $('#'+name).value;
  $('#error').textContent = '';
  persistView();
};
function closeEditor(discard=false) {
  if (discard) delete view.drafts[editing||'new'];
  delete view.editor;
  persistView();
  editor.close();
  $('#add').classList.toggle('has-draft',!!view.drafts.new);
  renderRows();
  drawSelection();
  const target = [...document.querySelectorAll('article')].find(row=>row.dataset.id===editing);
  const next = editing ? target?.querySelector('.edit')||$('#edit') : $('#add');
  next.focus({preventScroll:true});
}
$('#form').onsubmit = e => {
  e.preventDefault();
  const startMs = $('#start').valueAsNumber, endMs = $('#end').valueAsNumber;
  const label = $('#label').value.trim(), note = $('#note').value;
  if (!label) { $('#error').textContent='Enter a label.'; $('#label').focus(); return }
  if (!validRange(startMs,endMs)) {
    $('#error').textContent='Use whole milliseconds from 0 to '+total()+', with start before end.';
    return;
  }
  let id = editing;
  if (id) {
    const before = region(id);
    const after = {...before,label,startMs,endMs,note};
    if (Object.keys(after).some(k=>before[k]!==after[k])) recordEdit(after);
  } else {
    let n = 1;
    do { id='R'+String(n++).padStart(2,'0') } while (region(id));
    const after = {id,label,startMs,endMs,note,tags:[]};
    delete view.drafts[id];
    session.regions.push(after);
    session.history.push({type:'add',id,after:clone(after)});
  }
  if (preview) pause();
  delete view.drafts[editing||'new'];
  delete view.editor;
  editor.close();
  finishChange(id,'Saved '+id);
  $('#edit').focus({preventScroll:true});
};
$('#cancel').onclick = ()=>closeEditor(true);
$('#close-edit').onclick = ()=>closeEditor();
editor.oncancel = e => {e.preventDefault(); closeEditor()};
$('#edit').onclick = ()=>edit(view.selected);
$('#add').onclick = ()=>edit(null);

function download(name,contents,type) {
  const a = node('a');
  const url = URL.createObjectURL(new Blob([contents],{type}));
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('#save').onclick = () => {
  download('field-notes.json',JSON.stringify(session,null,2)+'\n','application/json');
  say('Saved full session · '+session.regions.length+' regions');
};
$('#csv').onclick = () => {
  const quote = value => '"'+String(value).replaceAll('"','""')+'"';
  const rows = session.regions.map(r=>[quote(r.id),quote(r.label),r.startMs,r.endMs,quote(r.note)].join(','));
  download('field-notes.csv',['id,label,startMs,endMs,note',...rows].join('\r\n')+'\r\n','text/csv;charset=utf-8');
  say('Exported '+rows.length+' regions');
};
function loadSession(data,savedView) {
  if (!data.recording || data.recording.durationMs!==wave.durationMs ||
      !Array.isArray(data.regions) || !Array.isArray(data.history) ||
      data.regions.some(r=>!r.id || typeof r.label!=='string' ||
        !validRange(r.startMs,r.endMs,data.recording.durationMs))) {
    throw new Error('Open a Field Notes session for this recording.');
  }
  session = data;
  view = savedView?.sessionId===data.sessionId && savedView
    ? savedView : {sessionId:data.sessionId,filter:'',drafts:{}};
  if (!current()) view.selected = region(data.history.at(-1)?.id)?.id||data.regions[0]?.id||null;
  persistView();
  render();
  if (view.editor==='new' || region(view.editor)) edit(view.editor==='new'?null:view.editor);
}
$('#open').onclick = ()=>$('#file').click();
$('#file').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    pause();
    loadSession(data);
    seek(0);
    persist();
    say('Opened '+f.name);
  } catch(err) { say(err instanceof SyntaxError?'Open a Field Notes JSON session.':err.message) }
  e.target.value = '';
};
$('#tips').onclick = ()=>$('#help').showModal();
$('#close-help').onclick = ()=>$('#help').close();
document.addEventListener('keydown',e=>{
  if (document.querySelector('dialog[open]') || e.target.matches('input,textarea') || drag) return;
  const key = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && key==='z') { e.preventDefault(); undo(); return }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (key==='/') { e.preventDefault(); $('#find').focus(); $('#find').select() }
  if (key==='p' && !e.repeat) { e.preventDefault(); togglePreview() }
  if (key===' ' && !e.target.matches('button')) { e.preventDefault(); if (!e.repeat) togglePlayback() }
});
(async()=>{
  const saved = localStorage.getItem(key);
  const savedView = localStorage.getItem(viewKey);
  wave = await (await fetch('waveform.json')).json();
  loadSession(saved ? JSON.parse(saved) : await (await fetch('session.json')).json(),savedView && JSON.parse(savedView));
  new ResizeObserver(()=>{
    drawRuler();
    for (const band of $('#bands').children) positionBand(band,region(band.dataset.id));
    drawPeaks();
  }).observe($('#plot'));
})();

