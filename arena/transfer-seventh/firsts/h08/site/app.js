'use strict';

const key = 'field-notes:v1', viewKey = 'field-notes:view:v1';
const $ = selector => document.querySelector(selector);
const clone = value => JSON.parse(JSON.stringify(value));
const audio = $('#recording'), wave = $('#wave'), editor = $('#editor');
const icons = {
  folder: 'M3 18V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v1M3 18a2 2 0 0 0 2 2h14l3-9H6z',
  save: 'M4 4h12l4 4v12H4z M8 4v6h7V4 M8 20v-6h8v6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  undo: 'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2',
  home: 'M5 5v14M19 5 9 12l10 7z',
  play: 'M7 5v14l12-7z',
  pause: 'M7 5h3v14H7z M14 5h3v14h-3z',
  preview: 'M3 5v14M21 5v14M9 7v10l8-5z',
  stop: 'M6 6h12v12H6z',
  volume: 'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6M19 6q6 6 0 12',
  mute: 'M3 9h4l5-4v14l-5-4H3z M16 9l6 6M22 9l-6 6',
  pencil: 'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z M14 6l4 4',
  grip: 'M8 5v1m0 5v1m0 5v1m7-13v1m0 5v1m0 5v1',
  seek: 'M5 5v14M10 6l9 6-9 6z',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
  plus: 'M12 4v16M4 12h16',
  close: 'M6 6l12 12M18 6 6 18'
};
function icon(node, name) {
  let svg = node.querySelector('svg');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.append(document.createElementNS(svg.namespaceURI, 'path'));
    node.prepend(svg);
  }
  svg.firstChild.setAttribute('d', icons[name]);
}
for (const control of document.querySelectorAll('[data-icon]')) icon(control, control.dataset.icon);

let session, peaks, view, editing = null, preview = null, gesture = null;
const duration = () => session.recording.durationMs;
const region = id => session.regions.find(r => r.id === id);
const current = () => region(view.selected);
const inRange = (start, end) => Number.isInteger(start) && Number.isInteger(end) && 0 <= start && start < end && end <= 20000;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const position = ms => 100 * ms / duration() + '%';
const time = ms => Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0') + '.' + String(ms % 1000).padStart(3, '0');
const span = r => r.startMs + '–' + r.endMs + ' ms';
function persist() { localStorage.setItem(key, JSON.stringify(session)); }
function remember() {
  view.query = $('#find').value;
  localStorage.setItem(viewKey, JSON.stringify(view));
}
function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function nameButton(button, title) {
  button.setAttribute('aria-label', title);
  button.title = title;
}
let clearStatus;
function say(text, quiet = false) {
  $('#status').classList.toggle('sr', quiet);
  $('#status').textContent = text;
  clearTimeout(clearStatus);
  clearStatus = setTimeout(() => $('#status').textContent = '', 3000);
}

// Session history stays in the original schema. The view keeps uncommitted fields separate.
function changeRegion(before, patch) {
  const after = { ...before, ...patch };
  if (Object.keys(patch).every(k => before[k] === after[k])) return false;
  session.regions[session.regions.indexOf(before)] = after;
  session.history.push({type:'edit', id:before.id, before:clone(before), after:clone(after)});
  return true;
}
function commit(message, quiet = false) {
  persist();
  remember();
  render();
  say(message, quiet);
}
function remove(id) {
  endPreview();
  const index = session.regions.findIndex(r => r.id === id);
  const [before] = session.regions.splice(index, 1);
  session.history.push({type:'delete', id, index, before});
  delete view.drafts[id];
  if (view.selected === id) view.selected = (session.regions[index] || session.regions.at(-1))?.id ?? null;
  commit('Deleted ' + id);
  $('#undo').focus({preventScroll:true});
}
function undo() {
  const change = session.history.pop();
  if (!change) return;
  endPreview();
  if (change.type === 'edit') {
    const i = session.regions.findIndex(r => r.id === change.id);
    if (i >= 0) session.regions[i] = change.before;
  } else if (change.type === 'delete') {
    session.regions.splice(change.index, 0, change.before);
  } else if (change.type === 'add') {
    session.regions = session.regions.filter(r => r.id !== change.id);
    delete view.drafts[change.id];
  }
  view.selected = region(change.id)?.id ?? current()?.id ?? session.regions[0]?.id ?? null;
  commit('Undid ' + change.type + ' ' + change.id);
}
function select(id, reveal = false) {
  if (view.selected !== id) {
    endPreview();
    view.selected = id;
    remember();
    renderSelection();
    markRows();
  }
  if (reveal && $('#deck').getBoundingClientRect().top < 0) {
    $('#deck').scrollIntoView({block:'start'});
    $('#move').focus({preventScroll:true});
  }
}

function render() {
  $('#session-title').textContent = session.title;
  const rec = session.recording;
  $('#summary').textContent = [session.sessionId, rec.sampleRate / 1000 + ' kHz', rec.channels === 1 ? 'Mono' : rec.channels + ' channels', duration()/1000 + ' seconds'].join('  ·  ');
  $('#length').textContent = ' / ' + time(duration()).split('.')[0];
  $('#undo').disabled = !session.history.length;
  $('#add span').firstChild.textContent = view.drafts.new ? 'Resume' : 'Add';
  if (view.drafts.new) nameButton($('#add'), 'Resume draft · Add region');
  else nameButton($('#add'), 'Add region');
  renderList();
  renderWave();
}
function markRows() {
  for (const row of $('#regions').querySelectorAll('article')) {
    const active = row.dataset.id === view.selected;
    row.classList.toggle('selected', active);
    row.querySelector('.choose').setAttribute('aria-pressed', active);
  }
}
function renderList() {
  const q = $('#find').value.trim().toLocaleLowerCase();
  const host = $('#regions');
  host.replaceChildren();
  for (const r of session.regions) {
    if (q && ![r.id, r.label, r.note, ...r.tags, r.startMs, r.endMs].join(' ').toLocaleLowerCase().includes(q)) continue;
    const row = node('article');
    row.dataset.id = r.id;
    const choose = node('button', null, 'choose');
    choose.append(node('span', r.id, 'id'), node('span', r.label, 'label'), node('span', span(r), 'meta'), node('span', r.note, 'note'));
    choose.title = 'Select ' + r.id + ' · ' + span(r);
    choose.onclick = () => select(r.id, true);
    const actions = node('div', null, 'actions');
    function action(name, glyph, run) {
      const b = node('button', null, name.toLowerCase());
      icon(b, glyph);
      nameButton(b, name + ' ' + r.id);
      if (name !== 'Delete') b.append(node('span', name === 'Edit' && view.drafts[r.id] ? 'Draft' : name));
      b.onclick = run;
      actions.append(b);
    }
    action('Seek','seek', () => { select(r.id, true); seek(r.startMs); say('At ' + r.id); });
    action('Edit','pencil', () => edit(r.id));
    action('Delete','trash', () => remove(r.id));
    row.append(choose, actions);
    host.append(row);
  }
  $('#count').textContent = q ? host.childElementCount + '/' + session.regions.length : session.regions.length;
  if (!host.childElementCount) host.append(node('p', q ? 'No matching regions.' : 'No regions yet.', 'empty'));
  markRows();
}

// Peaks are 20 ms apart. Each bar shows the maximum of the corresponding source window.
function drawPeaks() {
  const canvas = $('#peaks'), ctx = canvas.getContext('2d');
  const {width, height} = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.scale(scale, scale);
  const count = Math.min(peaks.length, Math.floor(width / (width < 500 ? 2 : 3)));
  const max = Math.max(...peaks);
  ctx.fillStyle = '#b6d5df';
  for (let i = 0; i < count; ++i) {
    const a = Math.floor(i * peaks.length / count), b = Math.floor((i+1) * peaks.length / count);
    const size = Math.max(2, Math.max(...peaks.slice(a,b)) / max * (height-2));
    const x = Math.round(width * i / count);
    ctx.fillRect(x, (height-size)/2, Math.max(1, Math.round(width*(i+1)/count) - x - 1), size);
  }
}
function renderWave() {
  $('#bands').replaceChildren();
  $('#markers').replaceChildren();
  for (const r of session.regions) {
    const band = node('div', null, 'band');
    band.dataset.id = r.id;
    band.style.left = position(r.startMs);
    band.style.width = position(r.endMs - r.startMs);
    $('#bands').append(band);
    const marker = node('button', null, 'marker');
    marker.dataset.id = r.id;
    marker.dataset.part = 'move';
    marker.style.setProperty('--mid', position((r.startMs+r.endMs)/2));
    marker.style.setProperty('--size', position(r.endMs-r.startMs));
    marker.append(node('span', r.id));
    nameButton(marker, 'Select ' + r.id + ' · ' + r.label + ' · ' + span(r));
    marker.onclick = e => {
      if (e.detail === 0) {
        select(r.id);
        $('#move').focus();
      }
    };
    $('#markers').append(marker);
  }
  renderSelection();
}
function renderSelection() {
  const r = current();
  $('#selection').hidden = !r;
  $('#preview').disabled = $('#edit-selected').disabled = !r;
  $('#active-name').textContent = r ? r.label : 'No selection';
  $('#edit-selected span').textContent = view.drafts[r?.id] ? 'Draft' : 'Edit';
  nameButton($('#edit-selected'), r ? 'Edit ' + r.id + ' · ' + r.label : 'Edit selected region');
  for (const mark of wave.querySelectorAll('.band, .marker')) mark.hidden = mark.dataset.id === view.selected;
  if (r) {
    for (const el of wave.querySelectorAll('#selection button')) {
      el.dataset.id = r.id;
      el.setAttribute('aria-describedby', 'keys');
    }
    updateHandles(r);
  }
  placeMarkers();
  showPlayback();
}
// Keep overlapping IDs reachable. Only the labels move aside, the bands stay at true times.
function placeMarkers() {
  const width = wave.clientWidth;
  const placed = [];
  const small = matchMedia('(max-width:600px)').matches;
  const active = current();
  const centre = r => width * (r.startMs+r.endMs) / (2*duration());
  if (active) {
    const half = Math.max(small ? 23 : 34, width * (active.endMs-active.startMs) / (2*duration()));
    placed.push({x:clamp(centre(active),half-6,width-half+6),half});
  }
  const half = small ? 18 : 23;
  for (const m of wave.querySelectorAll('.marker:not([hidden])')) {
    const r = region(m.dataset.id);
    const mid = centre(r);
    const ideal = clamp(mid,half-6,width-half+6);
    const positions = [ideal,...placed.flatMap(a => [a.x-a.half-half-1,a.x+a.half+half+1])];
    const x = positions.filter(n => n>=half-6 && n<=width-half+6 && placed.every(a => Math.abs(a.x-n)>=a.half+half-0.5))
      .sort((a,b) => Math.abs(a-ideal)-Math.abs(b-ideal))[0] ?? ideal;
    placed.push({x,half});
    m.style.setProperty('--mid', x+'px');
    m.style.setProperty('--size', (2*half)+'px');
    m.style.setProperty('--shift', (mid-x)+'px');
    m.classList.toggle('offset', Math.abs(x-ideal) > 1);
  }
}
function updateHandles(r) {
  const {id, startMs, endMs} = r;
  const frame = $('#frame');
  frame.style.left = position(startMs);
  frame.style.width = position(endMs-startMs);
  for (const part of ['start','end']) {
    const handle = $('#' + part + '-handle');
    const ms = part === 'start' ? startMs : endMs;
    handle.style.setProperty('--anchor', position(ms));
    handle.querySelector('span').textContent = (part === 'start' ? 'Start ' : 'End ') + ms + ' ms';
    nameButton(handle, (part === 'start' ? 'Adjust start of ' : 'Adjust end of ') + id + ' · ' + ms + ' ms');
  }
  const move = $('#move');
  move.style.setProperty('--mid', position((startMs+endMs)/2));
  move.style.setProperty('--size', position(endMs-startMs));
  move.querySelector('span').textContent = id;
  nameButton(move, 'Move ' + id + ' · ' + r.label + ' · ' + span(r));
  const selectedTime = $('#regions .selected .meta');
  if (selectedTime) selectedTime.textContent = span(r);
}
function resizeWave() {
  const interval = wave.clientWidth < 560 ? 5 : 2;
  const ticks = $('#ticks');
  ticks.replaceChildren();
  for (let t = 0; t <= duration()/1000; t += interval) ticks.append(node('span', t + 's'));
  wave.style.setProperty('--tick', position(interval * 1000));
  drawPeaks();
  placeMarkers();
}

// Capture on the stationary waveform so a drag survives moving off the original handle.
function shifted(r, part, delta) {
  let {startMs, endMs} = r;
  if (part === 'move') {
    const offset = clamp(delta, -startMs, duration()-endMs);
    startMs += offset;
    endMs += offset;
  } else if (part === 'start') startMs = Math.max(0, startMs + delta);
  else endMs = Math.min(duration(), endMs + delta);
  return inRange(startMs,endMs) ? {...r, startMs, endMs} : null;
}
function applyShift(r, next) {
  if (!next) {
    updateHandles(r);
    say('Start must be before end.');
    return;
  }
  if (changeRegion(r, {startMs:next.startMs, endMs:next.endMs})) {
    commit(r.id + ' · ' + span(next), true);
  }
}
function point(e) {
  return clamp(Math.round((e.clientX-wave.getBoundingClientRect().left) * duration() / wave.clientWidth), 0, duration());
}
wave.addEventListener('touchstart', e => {
  if (e.target.closest('[data-part]')) e.preventDefault();
}, {passive:false});
wave.addEventListener('pointerdown', e => {
  if (e.button !== 0 || gesture || !e.isPrimary) return;
  const target = e.target.closest('[data-part]');
  if (!target) {
    const relative = point(e);
    const hit = session.regions.find(r => r.startMs <= relative && relative <= r.endMs);
    if (hit) {
      const box = wave.getBoundingClientRect();
      if (e.clientY > box.top+40 && e.clientY < box.bottom-40) {
        select(hit.id);
        return;
      }
    }
    seek(relative);
    return;
  }
  e.preventDefault();
  const {id, part} = target.dataset;
  wave.setPointerCapture(e.pointerId);
  select(id);
  const control = part === 'move' ? $('#move') : $('#' + part + '-handle');
  if (e.pointerType === 'touch') document.activeElement.blur();
  else control.focus({preventScroll:true});
  control.classList.add('dragging');
  gesture = {id:e.pointerId, r:current(), part, x:e.clientX, control};
});
function dragTarget(x) {
  const {r, part} = gesture;
  return shifted(r, part, Math.round((x-gesture.x) * duration() / wave.getBoundingClientRect().width));
}
wave.addEventListener('pointermove', e => {
  if (!gesture || gesture.id !== e.pointerId) return;
  if (!gesture.moved && Math.abs(e.clientX-gesture.x) < 3) return;
  if (!gesture.moved) endPreview();
  gesture.moved = true;
  const next = dragTarget(e.clientX);
  updateHandles(next || gesture.r);
  gesture.control.classList.toggle('invalid', !next);
});
function finishDrag(e) {
  if (!gesture || gesture.id !== e.pointerId) return;
  const {r, moved, control} = gesture;
  const next = e.type === 'pointerup' ? dragTarget(e.clientX) : r;
  gesture = null;
  control.classList.remove('dragging','invalid');
  if (moved) applyShift(r, next);
  updateHandles(current());
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) wave.addEventListener(type, finishDrag);
$('#selection').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !gesture) {
    e.preventDefault();
    edit(view.selected);
    const field = {start:fields.startMs, end:fields.endMs}[e.target.dataset.part];
    if (field) { field.focus(); field.select(); }
    return;
  }
  const direction = {ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key];
  if (!direction || gesture) return;
  e.preventDefault();
  endPreview();
  applyShift(current(), shifted(current(), e.target.dataset.part, direction * (e.shiftKey ? 100 : 1)));
});

// Use a single audio element for both playback modes, with an explicit preview boundary.
let frameRequest, boundaryTimer;
function showTime() {
  const ms = Math.round(audio.currentTime * 1000);
  $('#now').textContent = time(ms);
  $('#scrub').value = ms;
  $('#scrub').setAttribute('aria-valuetext', time(ms));
  $('.playhead').style.left = position(ms);
}
function showPlayback() {
  const playing = !audio.paused;
  icon($('#play'), playing ? 'pause' : 'play');
  nameButton($('#play'), playing ? 'Pause recording' : 'Play recording');
  icon($('#preview'), preview ? 'stop' : 'preview');
  const text = (preview ? 'Stop ' : 'Preview ') + (current()?.id ?? '');
  $('#preview span').textContent = text;
  nameButton($('#preview'), text.trim());
  $('#preview').setAttribute('aria-pressed', !!preview);
}
function endPreview(atEnd = false) {
  if (!preview) return;
  const end = preview.endMs;
  preview = null;
  clearTimeout(boundaryTimer);
  audio.pause();
  if (atEnd) audio.currentTime = end/1000;
  showPlayback();
  showTime();
}
function checkBoundary() {
  if (!preview) return;
  const left = preview.endMs - audio.currentTime * 1000;
  if (left <= 0) endPreview(true);
  else {
    clearTimeout(boundaryTimer);
    boundaryTimer = setTimeout(checkBoundary, Math.max(5, left));
  }
}
function tick() {
  if (preview && audio.currentTime * 1000 >= preview.endMs) endPreview(true);
  showTime();
  if (!audio.paused) frameRequest = requestAnimationFrame(tick);
}
function seek(ms) {
  endPreview();
  audio.currentTime = ms/1000;
  showTime();
}
async function play() {
  try { await audio.play(); }
  catch (err) { if (err.name !== 'AbortError') {endPreview(); say(err.message);} }
}
function togglePlayback() {
  if (preview) endPreview();
  else if (!audio.paused) audio.pause();
  else { if (audio.ended || audio.currentTime * 1000 >= duration()) seek(0); play(); }
}
audio.onplay = () => {
  cancelAnimationFrame(frameRequest);
  tick();
  showPlayback();
};
audio.onpause = () => {
  cancelAnimationFrame(frameRequest);
  if (preview) endPreview(audio.ended);
  showTime();
  showPlayback();
};
audio.ontimeupdate = () => {
  if (!session) return;
  if (preview && audio.currentTime * 1000 >= preview.endMs) endPreview(true);
  showTime();
};
$('#preview').onclick = () => {
  if (preview) return endPreview();
  const r = current();
  seek(r.startMs);
  preview = {startMs:r.startMs, endMs:r.endMs};
  showPlayback();
  play();
  checkBoundary();
};
$('#play').onclick = togglePlayback;
$('#home').onclick = () => seek(0);
$('#scrub').oninput = e => seek(+e.target.value);
$('#mute').onclick = () => {
  if (!audio.volume) {audio.volume = 1; audio.muted = false;}
  else audio.muted = !audio.muted;
};
$('#volume').oninput = e => { audio.volume = +e.target.value; audio.muted = false; };
audio.onvolumechange = () => {
  const muted = audio.muted || !audio.volume;
  $('#volume').value = muted ? 0 : audio.volume;
  icon($('#mute'), muted ? 'mute' : 'volume');
  nameButton($('#mute'), muted ? 'Unmute' : 'Mute');
};

// Drafts track only changed fields. Moving an interval does not reset a pending note.
const fields = {label:$('#label'), startMs:$('#start'), endMs:$('#end'), note:$('#note')};
function edit(id) {
  endPreview();
  if (id) select(id);
  const r = region(id);
  editing = id || 'new';
  const start = Math.min(duration()-1, Math.floor(audio.currentTime*1000));
  const initial = r || {label:'',startMs:start,endMs:Math.min(duration(),start+1000),note:''};
  const draft = view.drafts[editing] ?? {};
  $('#edit-title').textContent = r ? 'Edit ' + r.id : 'Add region';
  for (const [field, input] of Object.entries(fields)) input.value = draft[field] ?? initial[field];
  $('#error').textContent = '';
  view.open = editing;
  remember();
  editor.showModal();
  $('#label').focus();
}
$('#form').addEventListener('input', () => {
  const original = region(editing), draft = {};
  for (const [field, input] of Object.entries(fields)) {
    if (!original || input.value !== String(original[field])) draft[field] = input.value;
  }
  if (Object.keys(draft).length) view.drafts[editing] = draft;
  else delete view.drafts[editing];
  $('#error').textContent = '';
  remember();
});
function closeEditor(discard) {
  const id = editing;
  if (discard) delete view.drafts[id];
  view.open = null;
  editing = null;
  editor.close();
  const returnToRow = document.activeElement.closest('article')?.dataset.id;
  remember();
  render();
  if (returnToRow) {
    const source = [...$('#regions').children].find(row => row.dataset.id === returnToRow);
    (source?.querySelector('.edit') || $('#edit-selected')).focus({preventScroll:true});
  }
  if (!discard && view.drafts[id]) say('Draft kept on this device');
}
$('#close').onclick = $('#keep').onclick = () => closeEditor(false);
$('#cancel').onclick = () => closeEditor(true);
editor.oncancel = e => { e.preventDefault(); closeEditor(false); };
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const label = fields.label.value.trim(), note = fields.note.value;
  const startMs = fields.startMs.valueAsNumber, endMs = fields.endMs.valueAsNumber;
  if (!label || !inRange(startMs,endMs)) {
    $('#error').textContent = !label ? 'Enter a label.' : 'Use whole milliseconds from 0 to 20000. Start must be before end.';
    (!label ? fields.label : (!Number.isInteger(endMs) || endMs > duration() ? fields.endMs : fields.startMs)).focus();
    return;
  }
  const values = {label, note, startMs, endMs};
  let id = editing;
  if (id === 'new') {
    let n = 1;
    do { id = 'R' + String(n++).padStart(2, '0'); } while (region(id));
    const after = {id, ...values, tags:[]};
    session.regions.push(after);
    session.history.push({type:'add',id,after:clone(after)});
  } else changeRegion(region(id), values);
  view.selected = id;
  persist();
  closeEditor(true);
  say('Saved ' + id);
});
$('#edit-selected').onclick = () => edit(view.selected);
$('#add').onclick = () => edit(null);
$('#undo').onclick = undo;
$('#find').oninput = () => { remember(); renderList(); };
document.addEventListener('keydown', e => {
  if (!session || editor.open || gesture || e.target.matches('input,textarea') || e.defaultPrevented) return;
  if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
    e.preventDefault();
    undo();
  } else if (e.code === 'Space' && !e.target.closest('button')) {
    e.preventDefault();
    togglePlayback();
  }
});

// Both exports use the complete session, independent of the visible rows.
function download(name, value, type) {
  const a = document.createElement('a');
  const u = URL.createObjectURL(new Blob([value],{type}));
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
  say('Downloaded ' + name);
}
$('#save').onclick = () => download('field-notes.json', JSON.stringify(session,null,2) + '\n', 'application/json');
$('#csv').onclick = () => {
  const quote = text => '"' + String(text).replaceAll('"', '""') + '"';
  const rows = session.regions.map(r => [quote(r.id), quote(r.label), r.startMs, r.endMs, quote(r.note)].join(','));
  download('field-notes.csv', ['id,label,startMs,endMs,note', ...rows].join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
};
$('#open').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const value = JSON.parse(await f.text());
    if (value.recording?.durationMs !== 20000 || !Array.isArray(value.regions) || !Array.isArray(value.history) ||
        !value.regions.every(r => r.id && r.label && Array.isArray(r.tags) && inRange(r.startMs,r.endMs))) {
      throw new Error('Open a valid 20-second Field Notes session.');
    }
    endPreview();
    audio.pause();
    seek(0);
    load(value, null);
    persist();
    say('Opened ' + f.name);
  } catch (err) { say(err instanceof SyntaxError ? 'Open a Field Notes JSON session.' : err.message); }
  e.target.value = '';
};
function load(data, state) {
  session = data;
  view = state?.sessionId === data.sessionId ? state : {sessionId:data.sessionId, query:'', drafts:{}};
  if (!current()) view.selected = region(data.history.at(-1)?.id)?.id ?? data.regions[0]?.id ?? null;
  $('#find').value = view.query;
  remember();
  render();
  resizeWave();
  showTime();
  if (view.open === 'new' || region(view.open)) edit(view.open === 'new' ? null : view.open);
}
(async () => {
  const saved = localStorage.getItem(key);
  const [data, waveform] = await Promise.all([
    saved ? JSON.parse(saved) : fetch('session.json').then(r => r.json()),
    fetch('waveform.json').then(r => r.json())
  ]);
  peaks = waveform.peaks;
  load(data, JSON.parse(localStorage.getItem(viewKey)));
  new ResizeObserver(resizeWave).observe(wave);
})();
