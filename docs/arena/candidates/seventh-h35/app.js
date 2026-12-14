'use strict';

const key = 'field-notes:v1';
const viewKey = key + ':view';
const $ = s => document.querySelector(s);
const clone = x => JSON.parse(JSON.stringify(x));
const audio = $('#recording');
const narrow = matchMedia('(max-width:955px)');
const phone = matchMedia('(max-width:700px)');
const region = id => session.regions.find(r => r.id === id);
const current = () => region(view.selected);
const duration = () => session.recording.durationMs;
const pct = t => t / duration() * 100 + '%';
const rangeText = r => r.startMs + '–' + r.endMs;
let session, view, peaks, messageTimer;
let drag = null;

function rowNode(tag, text, cls) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#i-' + name);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}
function say(text) {
  clearTimeout(messageTimer);
  $('#status').textContent = text;
  messageTimer = setTimeout(() => $('#status').textContent = '', 2200);
}
function persist() {
  localStorage.setItem(key, JSON.stringify(session));
}
function saveView() {
  localStorage.setItem(viewKey, JSON.stringify(view));
}
function newView() {
  const recent = session.history.at(-1);
  return {
    sessionId: session.sessionId,
    selected: region(recent?.id)?.id ?? session.regions[0]?.id ?? null,
    filter: '', expanded: false, adding: false, drafts: {}
  };
}
function inBounds(start, end) {
  return Number.isInteger(start) && Number.isInteger(end) &&
    start >= 0 && start < end && end <= duration();
}

// Keep draft fields separate from the portable, committed session.
const fields = ['label', 'start', 'end', 'note'];
const draftKey = () => view.adding ? 'new' : view.selected;
const formData = () => Object.fromEntries(fields.map(k => [k, $('#' + k).value]));
function values(r) {
  return {label: r.label, start: String(r.startMs), end: String(r.endMs), note: r.note};
}
function cacheDraft() {
  const data = formData();
  if (!view.adding && fields.every(k => data[k] === values(current())[k])) {
    delete view.drafts[draftKey()];
  } else {
    view.drafts[draftKey()] = data;
  }
  saveView();
  updateEditorTitle();
  updateDraftMarks();
}
function updateDraftMarks() {
  for (const card of document.querySelectorAll('article')) {
    card.querySelector('.draft').hidden = !view.drafts[card.dataset.id];
  }
  const hasNew = view.drafts.new && !view.adding;
  $('#add span').textContent = hasNew ? 'Resume draft' : 'Add region';
  $('#add').setAttribute('aria-label', hasNew ? 'Resume draft' : 'Add region');
}
function updateEditorTitle() {
  const draft = view.drafts[draftKey()];
  $('#edit-title').textContent = (view.adding ? 'Add region' : 'Edit ' + view.selected) + (draft ? ' · Draft' : '');
  const a = $('#start').valueAsNumber, b = $('#end').valueAsNumber;
  $('#duration').textContent = inBounds(a, b) ? (b - a) + ' ms' : '';
}
function paintEditor() {
  const r = current();
  $('#editor').hidden = !r && !view.adding;
  $('.work').classList.toggle('empty-session', !r && !view.adding);
  if ($('#editor').hidden) return;
  $('#editor').classList.toggle('expanded', view.expanded || view.adding);
  $('#expand').setAttribute('aria-expanded', String(view.expanded || view.adding));
  const draft = view.drafts[draftKey()];
  const t = Math.min(duration() - 1000, Math.floor(audio.currentTime * 1000));
  const initial = draft || (view.adding ? {label: '', start: t, end: t + 1000, note: ''} : values(r));
  fields.forEach(k => $('#' + k).value = initial[k]);
  $('#error').textContent = '';
  updateEditorTitle();
  if (r) {
    $('#selected').hidden = false;
    $('#selected .rid').textContent = r.id;
    $('#chosen').textContent = r.label;
    $('#chosen-range').textContent = rangeText(r) + ' ms';
    $('#expand span').textContent = view.drafts[r.id] ? 'Draft' : 'Edit';
  } else $('#selected').hidden = true;
}
function edit(id) {
  if (id !== null) select(id, false);
  view.adding = id === null;
  view.expanded = true;
  saveView();
  paintEditor();
  updateDraftMarks();
  $('#label').focus({preventScroll:true});
  $('#form').scrollIntoView({block:'nearest'});
}
function cancel() {
  delete view.drafts[draftKey()];
  view.adding = view.expanded = false;
  saveView();
  paintEditor();
  updateDraftMarks();
  if (narrow.matches && current()) $('#expand').focus();
}
function commitEdit(after) {
  const i = session.regions.findIndex(r => r.id === after.id);
  const before = clone(session.regions[i]);
  if (before.startMs === after.startMs && before.endMs === after.endMs &&
      before.note === after.note && before.label === after.label) return;
  stopPreview();
  session.regions[i] = after;
  session.history.push({type:'edit', id:after.id, before, after:clone(after)});
  persist();
}
$('#form').addEventListener('input', () => {
  $('#error').textContent = '';
  cacheDraft();
});
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const startMs = $('#start').valueAsNumber, endMs = $('#end').valueAsNumber;
  const label = $('#label').value.trim(), note = $('#note').value;
  if (!label || !inBounds(startMs, endMs)) {
    $('#error').textContent = !label ? 'Enter a region label.' :
      'Use whole milliseconds from 0 to 20000. Start must be earlier than end.';
    return;
  }
  delete view.drafts[draftKey()];
  if (view.adding) {
    let n = 1;
    while (region('R' + String(n).padStart(2, '0'))) n++;
    const id = 'R' + String(n).padStart(2, '0');
    const after = {id, label, startMs, endMs, note, tags:[]};
    stopPreview();
    session.regions.push(after);
    session.history.push({type:'add', id, after:clone(after)});
    view.selected = id;
    persist();
  } else {
    commitEdit({...current(), label, startMs, endMs, note});
  }
  view.adding = view.expanded = false;
  render();
  say('Saved ' + view.selected);
  if (narrow.matches) {
    $('#expand').focus({preventScroll:true});
    showWave();
  }
});
function remove(id) {
  const index = session.regions.findIndex(r => r.id === id);
  const before = clone(session.regions[index]);
  if (id === view.selected) {
    stopPreview();
    view.selected = session.regions[index+1]?.id ?? session.regions[index-1]?.id ?? null;
  }
  delete view.drafts[id];
  session.regions.splice(index, 1);
  session.history.push({type:'delete', id, index, before});
  persist();
  render();
  say('Deleted ' + id);
}
function syncDraft(before, after) {
  const draft = view.drafts[before.id];
  if (!draft) return;
  const old = values(before), next = values(after);
  for (const k of fields) if (old[k] === draft[k]) draft[k] = next[k];
}
function undo() {
  const change = session.history.pop();
  if (!change) return;
  stopPreview();
  const i = session.regions.findIndex(r => r.id === change.id);
  if (change.type === 'edit' && i >= 0) {
    syncDraft(session.regions[i], change.before);
    session.regions[i] = change.before;
    view.selected = change.id;
  } else if (change.type === 'delete') {
    session.regions.splice(change.index, 0, change.before);
    view.selected = change.id;
  } else if (change.type === 'add' && i >= 0) {
    delete view.drafts[change.id];
    session.regions.splice(i, 1);
    if (change.id === view.selected) view.selected = session.regions.at(-1)?.id ?? null;
  }
  view.adding = false;
  persist();
  render();
  say('Undid ' + change.type + ' ' + change.id);
}

// Keep the selected region and the waveform independent of the text filter.
function showWave() {
  const bounds = $('.deck').getBoundingClientRect();
  if (bounds.top < 0 || bounds.bottom > innerHeight) {
    $('.deck').scrollIntoView({block:'start'});
  }
}
function select(id, reveal = true) {
  if (drag) return;
  if (view.selected !== id) stopPreview();
  view.selected = id;
  view.adding = view.expanded = false;
  saveView();
  paintEditor();
  updateSelection();
  updateDraftMarks();
  if (reveal) showWave();
}
function paintList() {
  const q = view.filter.trim().toLocaleLowerCase(), host = $('#regions');
  host.replaceChildren();
  for (const r of session.regions) {
    if (q && ![r.id, r.label, r.note, ...r.tags].join(' ').toLocaleLowerCase().includes(q)) continue;
    const card = rowNode('article', '');
    card.dataset.id = r.id;
    const name = rowNode('button', '', 'name');
    const text = rowNode('span', r.label, 'text');
    text.append(rowNode('span', 'Draft', 'draft'));
    name.append(rowNode('span', r.id, 'rid'), text);
    name.setAttribute('aria-label', 'Select ' + r.id + ' ' + r.label);
    card.append(name, rowNode('p', rangeText(r), 'meta'), rowNode('p', r.note, 'note'));
    const actions = rowNode('div', '', 'actions');
    for (const [label, glyph, handler] of [
      ['Seek', 'seek', () => { select(r.id); seekTo(r.startMs); say('At ' + r.id); }],
      ['Edit', 'edit', () => edit(r.id)],
      ['Delete', 'delete', () => remove(r.id)]
    ]) {
      const b = rowNode('button', '', 'icon ' + (glyph === 'delete' ? 'trash' : glyph));
      b.title = label + ' ' + r.id;
      b.setAttribute('aria-label', b.title);
      b.append(icon(glyph));
      b.addEventListener('click', e => {e.stopPropagation(); handler();});
      actions.append(b);
    }
    card.addEventListener('click', () => select(r.id));
    card.append(actions);
    host.append(card);
  }
  const n = host.childElementCount;
  $('#count').textContent = q ? n + '/' + session.regions.length : n;
  if (!n) {
    const empty = rowNode('p', q ? 'No matching regions.' : 'No regions yet.', 'empty');
    if (q) {
      const clear = rowNode('button', 'Clear search');
      clear.onclick = () => { $('#find').value = ''; filter(); $('#find').focus(); };
      empty.append(clear);
    }
    host.append(empty);
  }
  updateDraftMarks();
  markRows();
}
function markRows() {
  for (const card of document.querySelectorAll('article')) {
    const active = card.dataset.id === view.selected;
    card.classList.toggle('current', active);
    card.querySelector('.name').setAttribute('aria-pressed', String(active));
  }
}
function filter() {
  view.filter = $('#find').value;
  saveView();
  paintList();
}
function render() {
  document.title = session.title + ' · Field Notes';
  $('#session-title').textContent = session.title;
  const rec = session.recording;
  $('#summary').textContent = [session.sessionId, rec.durationMs / 1000 + ' s', rec.sampleRate / 1000 + ' kHz', rec.channels === 1 ? 'Mono' : rec.channels + ' channels'].join('   ·   ');
  $('#undo').disabled = !session.history.length;
  const last = session.history.at(-1);
  $('#undo').title = last ? 'Undo ' + last.type + ' ' + last.id : 'Undo';
  $('#find').value = view.filter;
  saveView();
  paintEditor();
  paintList();
  paintWave();
}

// Render the supplied 20 ms peak bins, retaining the maximum when pixels are scarce.
function paintPeaks(r) {
  const canvas = $('#peaks'), ratio = devicePixelRatio;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const ctx = canvas.getContext('2d');
  if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const bars = Math.max(1, Math.round(w / (phone.matches ? 2.5 : 3)));
  const step = w / bars;
  ctx.lineWidth = step * .65;
  ctx.lineCap = 'round';
  for (let j = 0; j < bars; j++) {
    const a = Math.floor(j * peaks.length / bars), b = Math.ceil((j+1) * peaks.length / bars);
    let amp = 0;
    for (let i = a; i < b; i++) amp = Math.max(amp, peaks[i]);
    const level = amp * h * .70;
    const t = (j+.5) * duration() / bars;
    ctx.strokeStyle = r && t >= r.startMs && t < r.endMs ? '#80f2cc' : '#a1bec9';
    ctx.beginPath();
    ctx.moveTo((j+.5)*step,h/2-level);
    ctx.lineTo((j+.5)*step,h/2+level);
    ctx.stroke();
  }
}
function setBand(node, r) {
  node.style.left = pct(r.startMs);
  node.style.width = pct(r.endMs - r.startMs);
}
function placeMarkers() {
  const rail = $('#markers'), w = rail.clientWidth;
  const lanes = [], step = phone.matches ? 43 : 38;
  // Preserve existing marker lanes when a later region overlaps an earlier one.
  for (const el of rail.children) {
    const r = region(el.dataset.id), half = el.offsetWidth / 2;
    const x = Math.max(half - 8, Math.min(w - half + 8, (r.startMs + r.endMs) / (2*duration()) * w));
    let lane = lanes.findIndex(row => row.every(box => x-half >= box.right || x+half <= box.left));
    if (lane < 0) lane = lanes.push([]) - 1;
    lanes[lane].push({left:x-half, right:x+half});
    el.style.left = x + 'px';
    el.style.top = lane * step + 'px';
  }
  rail.style.height = lanes.length * step + 'px';
}
function ruler() {
  const ticks = $('#ruler');
  ticks.replaceChildren();
  for (let i=0; i<=20; i++) {
    const tick = rowNode('span','','tick');
    tick.style.left=i*5+'%';
    if (i % (phone.matches ? 5 : 2) === 0) {
      tick.classList.add('major');
      tick.append(rowNode('span','0:'+String(i).padStart(2,'0')));
    }
    ticks.append(tick);
  }
}
function paintWave() {
  $('#bands').replaceChildren();
  $('#markers').replaceChildren();
  for (const r of session.regions) {
    const band = rowNode('div','','band');
    band.dataset.id = r.id;
    setBand(band, r);
    band.addEventListener('click', () => { if (r.id !== view.selected) select(r.id); });
    $('#bands').append(band);
    const button = rowNode('button', r.id,'marker');
    button.dataset.id = r.id;
    button.title = r.id + ' · ' + r.label + ' · ' + rangeText(r) + ' ms';
    button.setAttribute('aria-label', 'Select ' + button.title);
    // Chromium may suppress the click just after a touch drag. Use the
    // completed tap itself. A scrolling gesture cancels its pointer.
    button.onpointerup = e => {
      if (e.pointerType === 'touch' && e.isPrimary &&
          document.elementFromPoint(e.clientX,e.clientY) === button) select(r.id);
    };
    button.onclick = e => {
      if (e.pointerType !== 'touch') select(r.id);
    };
    $('#markers').append(button);
  }
  placeMarkers();
  updateSelection();
}
function updateSelection() {
  const r = current();
  markRows();
  for (const band of $('#bands').children) band.classList.toggle('active', band.dataset.id === view.selected);
  for (const mark of $('#markers').children) mark.setAttribute('aria-pressed', String(mark.dataset.id === view.selected));
  $('#selection').hidden = !r;
  $('#preview').disabled = !r;
  if (r) {
    for (const [id, action, val] of [
      ['left','Adjust start of ', r.startMs],['move','Move ', rangeText(r)],['right','Adjust end of ', r.endMs]
    ]) {
      const el = $('#' + id);
      el.title = action + r.id + ' · Drag or use ← → (10 ms), Shift (100 ms), Alt (1 ms)';
      el.setAttribute('aria-label', action + r.id + ', ' + val + ' ms');
    }
    positionSelection(r);
  }
  paintPeaks(r);
  playButtons();
}
function positionSelection(r) {
  const css = $('#selection').style;
  css.setProperty('--a', pct(r.startMs));
  css.setProperty('--b', pct(r.endMs));
  css.setProperty('--span', pct(r.endMs-r.startMs));
}

// One pointer gesture becomes one undo entry. Intermediate frames never persist.
function offset(r, part, amount) {
  return {...r, startMs:r.startMs + (part === 'end' ? 0 : amount),
    endMs:r.endMs + (part === 'start' ? 0 : amount)};
}
function updateRange(next) {
  const r = current();
  if (r.startMs === next.startMs && r.endMs === next.endMs) return;
  syncDraft(r, next);
  commitEdit(next);
  render();
  say(r.id + ' · ' + rangeText(next) + ' ms');
}
function startDrag(e) {
  if (drag || !e.isPrimary || e.button !== 0 || !current()) return;
  const target = e.target.closest('.grip,.band.active');
  if (!target) return;
  const part = target.dataset.handle || 'move';
  const handle = document.querySelector('[data-handle="' + part + '"]');
  handle.focus({preventScroll:true});
  target.setPointerCapture(e.pointerId);
  drag = {pid:e.pointerId, x:e.clientX, width:$('#plot').getBoundingClientRect().width,
    original:current(), part, moved:false};
}
function dragFrame(e) {
  if (!drag || drag.pid !== e.pointerId) return;
  const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) < 2) return;
  if (!drag.moved) stopPreview();
  drag.moved = true;
  const next = offset(drag.original, drag.part, Math.round(dx / drag.width * duration()));
  drag.valid = inBounds(next.startMs, next.endMs);
  $('#selection').classList.toggle('invalid', !drag.valid);
  drag.next = drag.valid ? next : drag.original;
  const r = drag.next;
  setBand($('.band.active'), r);
  positionSelection(r);
  paintPeaks(r);
  $('#chosen-range').textContent = rangeText(r) + ' ms';
  const meta = $('article.current .meta');
  if (meta) meta.textContent = rangeText(r);
  const marker = $('.marker[aria-pressed="true"]');
  marker.style.left = pct((r.startMs+r.endMs)/2);
  if (!view.adding && !view.drafts[r.id]) {
    $('#start').value = r.startMs;
    $('#end').value = r.endMs;
    updateEditorTitle();
  }
}
function finishDrag(e, cancel = false) {
  if (!drag || drag.pid !== e.pointerId) return;
  if (!cancel) dragFrame(e);
  const state = drag;
  drag = null;
  $('#selection').classList.remove('invalid');
  if (!state.moved) return;
  if (cancel || !state.valid) {
    render();
    if (!cancel) say('Outside the valid range. ' + state.original.id + ' unchanged.');
    return;
  }
  updateRange(state.next);
  placeMarkers();
}
$('#plot').addEventListener('pointerdown', startDrag);
$('#plot').addEventListener('pointermove', dragFrame);
$('#plot').addEventListener('pointerup', e => finishDrag(e));
for (const event of ['pointercancel','lostpointercapture']) {
  $('#plot').addEventListener(event, e => finishDrag(e, true));
}
$('#selection').addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight'].includes(e.key) || drag) return;
  e.preventDefault();
  const increment = e.altKey ? 1 : e.shiftKey ? 100 : 10;
  const next = offset(current(), e.target.dataset.handle, e.key === 'ArrowLeft' ? -increment : increment);
  if (inBounds(next.startMs,next.endMs)) updateRange(next);
  else say('Outside the valid range. ' + next.id + ' unchanged.');
});
$('#wave').addEventListener('click', e => {
  if (e.target.closest('button,.band')) return;
  const b = $('#plot').getBoundingClientRect();
  seekTo(Math.round((e.clientX-b.x) / b.width * duration()));
});

// The full recording and the bounded preview share one audio element and playhead.
let previewEnd = null, frame, endTimer;
function clock(ms) {
  return '0:' + String(Math.floor(ms / 1000)).padStart(2,'0') + '.' + String(ms % 1000).padStart(3,'0');
}
function playButtons() {
  const previewing = previewEnd !== null;
  const playing = !audio.paused && !previewing;
  $('#play').title = playing ? 'Pause recording' : 'Play recording';
  $('#play').setAttribute('aria-label', $('#play').title);
  $('#play use').setAttribute('href', playing ? '#i-pause' : '#i-play');
  $('#preview use').setAttribute('href', previewing ? '#i-stop' : '#i-preview');
  $('#preview span').textContent = previewing ? 'Stop ' + view.selected : 'Preview' + (current() ? ' ' + view.selected : '');
  $('#preview').title = previewing ? 'Stop preview' : 'Preview selected region';
  $('#preview').classList.toggle('active', previewing);
}
function timeDisplay() {
  const t = Math.round(audio.currentTime * 1000);
  $('#playhead').style.left = pct(t);
  $('#position').textContent = clock(t);
  $('#seek').value = t;
  $('#seek').setAttribute('aria-valuetext', clock(t));
}
function stopPreview(atEnd = false) {
  if (previewEnd === null) return;
  const end = previewEnd;
  previewEnd = null;
  clearTimeout(endTimer);
  audio.pause();
  if (atEnd) audio.currentTime = end;
  playButtons();
  timeDisplay();
}
function previewLimit() {
  if (previewEnd === null || audio.paused) return;
  const remaining = (previewEnd-audio.currentTime) * 1000 / audio.playbackRate;
  if (remaining <= 2) stopPreview(true);
  else {
    clearTimeout(endTimer);
    endTimer = setTimeout(previewLimit, remaining);
  }
}
function tick() {
  cancelAnimationFrame(frame);
  if (previewEnd !== null && audio.currentTime >= previewEnd) stopPreview(true);
  timeDisplay();
  if (!audio.paused) frame = requestAnimationFrame(tick);
}
function seekTo(ms) {
  stopPreview();
  audio.currentTime = Math.max(0, Math.min(duration(), ms)) / 1000;
  timeDisplay();
}
function play() {
  audio.play().catch(err => {
    if (err.name === 'AbortError') return;
    stopPreview();
    say('Playback failed. ' + err.message);
  });
}
$('#play').onclick = () => {
  if (previewEnd !== null) {
    previewEnd = null;
    clearTimeout(endTimer);
    playButtons();
    return;
  }
  if (!audio.paused) { audio.pause(); return; }
  if (audio.ended || audio.currentTime >= duration()/1000) seekTo(0);
  play();
};
$('#preview').onclick = () => {
  if (previewEnd !== null) { stopPreview(); return; }
  const r = current();
  audio.pause();
  seekTo(r.startMs);
  previewEnd = r.endMs / 1000;
  play();
  playButtons();
};
$('#begin').onclick = () => seekTo(0);
$('#seek').oninput = e => seekTo(Number(e.target.value));
$('#mute').onclick = () => { audio.muted = !audio.muted; if (!audio.volume) audio.volume = 1; };
$('#volume').oninput = e => { audio.volume = Number(e.target.value); audio.muted = false; };
audio.addEventListener('volumechange', () => {
  const off = audio.muted || audio.volume === 0;
  $('#volume').value = audio.muted ? 0 : audio.volume;
  $('#mute').title = off ? 'Unmute' : 'Mute';
  $('#mute').setAttribute('aria-label', $('#mute').title);
  $('#mute use').setAttribute('href', off ? '#i-mute' : '#i-volume');
});
audio.addEventListener('playing', () => { previewLimit(); tick(); playButtons(); });
audio.addEventListener('pause', () => {
  if (audio.paused && previewEnd !== null) stopPreview();
  tick();
  playButtons();
});
audio.addEventListener('ratechange', previewLimit);
audio.addEventListener('ended', () => stopPreview(true));
audio.addEventListener('timeupdate', () => { if (session) timeDisplay(); });

function download(name, content, type) {
  const a = document.createElement('a');
  const u = URL.createObjectURL(new Blob([content], {type}));
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
  if (Object.keys(view.drafts).length) say('Exported saved regions. Drafts stay on this device.');
}
function exportCSV() {
  const keys = ['id','label','startMs','endMs','note'];
  const quote = x => /[",\r\n]/.test(String(x)) ? '"' + String(x).replaceAll('"','""') + '"' : String(x);
  const lines = session.regions.map(r => keys.map(k => quote(r[k])).join(','));
  download('field-notes.csv', [keys.join(','), ...lines].join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
}
$('#cancel').onclick = cancel;
$('#add').onclick = () => edit(null);
$('#expand').onclick = () => edit(view.selected);
$('#undo').onclick = undo;
$('#find').oninput = filter;
$('#save').onclick = () => download('field-notes.json', JSON.stringify(session,null,2) + '\n', 'application/json');
$('#csv').onclick = exportCSV;
$('#open').onclick = () => $('#file').click();
$('#file').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const v = JSON.parse(await file.text());
    if (v?.recording?.durationMs !== 20000 || !Array.isArray(v.regions) || !Array.isArray(v.history) ||
        !v.regions.every(r => r.id && typeof r.label === 'string' &&
          Array.isArray(r.tags) && inBounds(r.startMs, r.endMs))) {
      throw new Error('Open a Field Notes session for this recording.');
    }
    audio.pause();
    seekTo(0);
    session = v;
    view = newView();
    persist();
    render();
    say('Opened ' + file.name);
  } catch (err) { say(err.message); }
  e.target.value = '';
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && drag) {
    finishDrag({pointerId:drag.pid}, true);
  } else if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey) &&
      !e.shiftKey && !e.target.matches('input,textarea') && !drag) {
    e.preventDefault();
    undo();
  }
});
(async () => {
  const saved = localStorage.getItem(key);
  const [initial, waveform] = await Promise.all([
    saved ? JSON.parse(saved) : fetch('session.json').then(r => r.json()),
    fetch('waveform.json').then(r => r.json())
  ]);
  peaks = waveform.peaks;
  session = initial;
  const previous = saved && JSON.parse(localStorage.getItem(viewKey));
  view = previous?.sessionId === session.sessionId ? previous : newView();
  if (!current()) view.selected = session.regions[0]?.id ?? null;
  if (!saved) persist();

  $('.transport').hidden = false;
  ruler();
  render();
  new ResizeObserver(() => {
    ruler();
    placeMarkers();
    paintPeaks(current());
  }).observe($('#plot'));
})();
