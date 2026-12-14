'use strict';
const key = 'field-notes:v1', $ = s => document.querySelector(s);
const audio = $('#recording'), editor = $('#editor'), track = $('#track');
const compact = matchMedia('(max-width:900px)');
const fields = { label: $('#label'), startMs: $('#start'), endMs: $('#end'), note: $('#note') };
const clone = o => JSON.parse(JSON.stringify(o));
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const percent = n => 100 * n / session.recording.durationMs + '%';
const region = id => session.regions.find(r => r.id === id);
const selected = () => region(view.selectedId);
const editing = () => view.adding ? null : view.selectedId;
const draft = id => view.drafts.find(d => d.id === id);
const asRange = r => r.startMs + '–' + r.endMs;
let session, view, waveform, drag = null, preview = null, animation;
function say(text) { $('#status').textContent = text; }
function problem(text = '') {
  $('#problem').hidden = !text;
  $('#problem').textContent = text;
}
function snapshot() { return { ...session, workspace: view }; }
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(snapshot()));
    problem();
  } catch {
    problem('Local save failed. Use Save session to keep your changes.');
  }
}
function validRange(s, e) {
  return Number.isInteger(s) && Number.isInteger(e) && s >= 0 && s < e && e <= waveform.durationMs;
}
function validRecord(r) {
  return r && typeof r.id === 'string' && r.id && typeof r.label === 'string' && r.label.trim()
    && typeof r.note === 'string' && Array.isArray(r.tags) && validRange(r.startMs, r.endMs);
}
function loadSession(value) {
  const records = value?.regions;
  if (value?.recording?.durationMs !== waveform.durationMs || !Array.isArray(records)
    || !records.every(validRecord) || new Set(records.map(r => r.id)).size !== records.length
    || !Array.isArray(value.history) || !value.history.every(h =>
      (h?.type === 'edit' && validRecord(h.before) && validRecord(h.after))
      || (h?.type === 'add' && validRecord(h.after)) || (h?.type === 'delete' && validRecord(h.before)))) {
    throw new Error('Choose a Field Notes session with valid regions in this 20-second recording.');
  }
  const w = value.workspace || {};
  session = value;
  view = {
    selectedId: records.find(r => r.id === w.selectedId)?.id ?? records[0]?.id ?? null,
    query: w.query || '', drafts: w.drafts || [], redo: w.redo || [],
    adding: Boolean(w.adding), editorOpen: Boolean(w.editorOpen)
  };
  if (view.adding && !draft(null)) view.adding = false;
  $('#find').value = view.query;
  $('#session-title').textContent = session.title;
  const { sampleRate, channels } = session.recording;
  $('#summary').textContent = [session.sessionId, sampleRate / 1000 + ' kHz', channels === 1 ? 'Mono' : channels + ' ch', '20 s'].join('  ·  ');
  render();
}
function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function button(cls, label, icon) {
  const b = node('button', null, cls);
  b.type = 'button';
  b.title = label;
  b.setAttribute('aria-label', label);
  if (icon) b.innerHTML = '<svg aria-hidden="true"><use href="#i-' + icon + '"/></svg>';
  return b;
}
function markDrafts() {
  const pending = Boolean(draft(editing()));
  $('#draft').textContent = pending ? 'Draft' : '';
  $('#cancel').disabled = !pending && !compact.matches;
  $('#add span').textContent = draft(null) ? 'Resume draft' : 'Add region';
  $('#add').title = draft(null) ? 'Resume new region draft' : 'Add region';
  $('#add').setAttribute('aria-label', $('#add').title);
  for (const item of $('#regions').querySelectorAll('article')) {
    item.querySelector('.pending').hidden = !draft(item.dataset.id);
  }
}
function renderList() {
  const q = view.query.trim().toLocaleLowerCase(), host = $('#regions');
  host.replaceChildren();
  let count = 0;
  for (const r of session.regions) {
    if (q && ![r.id, r.label, r.note, ...r.tags, r.startMs, r.endMs].join(' ').toLocaleLowerCase().includes(q)) continue;
    count++;
    const active = r.id === view.selectedId;
    const row = node('article', null, active ? 'active' : '');
    row.dataset.id = r.id;
    const choose = node('button', null, 'choose');
    choose.setAttribute('aria-pressed', active);
    const name = node('span', null, 'region-name');
    const label = node('span', r.label);
    label.append(node('span', 'Draft', 'pending'));
    name.append(node('span', r.id, 'badge'), label);
    choose.append(name, node('span', asRange(r), 'meta'), node('span', r.note, 'note'));
    row.append(choose, button('row-seek', 'Seek to ' + r.id, 'seek'), button('row-edit', 'Edit ' + r.id, 'edit'));
    host.append(row);
  }
  $('#count').textContent = q ? count + '/' + session.regions.length : count;
  if (!count) host.append(node('p', q ? 'No matching regions.' : 'Add a region at the playhead.', 'empty'));
  markDrafts();
}
function showTimes(r) {
  if (!r) return;
  $('#span-time').textContent = asRange(r) + ' ms';
  $('#duration').textContent = ((r.endMs - r.startMs) / 1000).toFixed(3) + ' s';
  const meta = $('article.active .meta');
  if (meta) meta.textContent = asRange(r);
  for (const key of ['startMs','endMs']) {
    if (editing() === r.id && !Object.hasOwn(draft(r.id)?.changes || {}, key)) fields[key].value = r[key];
  }
}
function position(el, r) {
  el.style.left = percent(r.startMs);
  el.style.width = percent(r.endMs - r.startMs);
}
function renderWave() {
  const host = $('#ranges');
  host.replaceChildren();
  for (const r of session.regions) {
    const active = r.id === view.selectedId;
    const band = node('div', null, active ? 'region active' : 'region');
    band.dataset.id = r.id;
    position(band, r);
    const identity = r.id + ' ' + r.label + ', ' + asRange(r) + ' ms';
    const move = button('move', (active ? 'Move ' : 'Select ') + identity);
    move.setAttribute('aria-pressed', active);
    move.setAttribute('aria-describedby','controls');
    move.dataset.action = 'move';
    const mark = node('span', r.id);
    move.append(mark);
    band.append(move);
    if (active) {
      for (const edge of ['start', 'end']) {
        const handle = button('handle ' + edge, 'Adjust ' + edge + ' of ' + r.id + ', ' + r[edge + 'Ms'] + ' ms');
        handle.dataset.action = edge;
        handle.setAttribute('aria-describedby','controls');
        band.append(handle);
      }
    }
    host.append(band);
  }
  const r = selected();
  $('.selection').hidden = !r;
  $('#preview').disabled = !r;
  if (r) {
    $('#chosen').textContent = r.id;
    $('#chosen-label').textContent = r.label;
    $('#chosen-label').title = r.label;
    $('#edit').title = 'Edit ' + r.id + ' · ' + r.label;
    $('#seek').title = 'Seek to ' + r.id + ' start';
    showTimes(r);
  }
  showTransport();
  arrangeMarkers();
  paint();
}
function clearError() {
  $('#error').textContent = '';
  Object.values(fields).forEach(el => el.removeAttribute('aria-invalid'));
}
function renderEditor() {
  const id = editing(), r = region(id);
  const visible = (r || view.adding) && (!compact.matches || view.editorOpen);
  if (editor.open && (!visible || compact.matches !== editor.matches(':modal'))) editor.close();
  if (!visible) return;
  $('#edit-title').textContent = r ? 'Edit ' + id : 'Add region';
  $('#delete').hidden = !r;
  $('#delete').title = 'Delete ' + id;
  const data = { ...r, ...draft(id)?.changes };
  for (const [k, el] of Object.entries(fields)) el.value = data[k] ?? '';
  clearError();
  markDrafts();
  if (!editor.open) compact.matches ? editor.showModal() : editor.setAttribute('open','');
}
function render() {
  const focus = document.activeElement;
  const band = focus?.closest('.region'), row = focus?.closest('article');
  for (const [name, stack] of [['undo',session.history],['redo',view.redo]]) {
    const el = $('#' + name), top = stack.at(-1);
    el.disabled = !top;
    el.title = name === 'undo' ? 'Undo' : 'Redo';
    if (top) el.title += ' ' + top.type + ' ' + top.id;
  }
  renderList();
  renderWave();
  renderEditor();
  if (band || row) {
    const old = band || row;
    const target = [...old.ownerDocument.querySelectorAll(band ? '.region' : 'article')].find(el => el.dataset.id === old.dataset.id);
    const next = target?.querySelector('.' + focus.classList[0] + (focus.dataset.action ? '.' + focus.dataset.action : ''));
    next?.focus({preventScroll:true});
  }
}
function select(id) {
  if (id === view.selectedId && !view.adding) return;
  if (preview) stopPreview();
  view.selectedId = id;
  view.adding = false;
  view.editorOpen = false;
  persist();
  render();
  say('Selected ' + id);
}
function edit(id) {
  if (id != null) select(id);
  else if (!draft(null)) {
    const startMs = Math.min(Math.floor(audio.currentTime * 1000), session.recording.durationMs - 1);
    view.drafts.push({id:null, changes:{label:'', startMs, endMs:Math.min(startMs + 1000, session.recording.durationMs), note:''}});
  }
  view.adding = id == null;
  view.editorOpen = true;
  persist();
  renderEditor();
  fields.label.focus();
}
function updateDraft() {
  const id = editing(), base = region(id);
  const changes = {};
  for (const [k, el] of Object.entries(fields)) {
    if (!base || el.value !== String(base[k])) changes[k] = el.value;
  }
  view.drafts = view.drafts.filter(d => d.id !== id);
  if (Object.keys(changes).length) view.drafts.push({id, changes});
  clearError();
  markDrafts();
  persist();
}
function finishEditor(discard) {
  if (discard) view.drafts = view.drafts.filter(d => d.id !== editing());
  view.adding = view.editorOpen = false;
  persist();
  renderEditor();
  markDrafts();
  if (!compact.matches) fields.label.focus();
}
function applyChange(change, forward) {
  const { id, type, before, after } = change;
  const rows = session.regions;
  const i = rows.findIndex(r => r.id === id);
  if (type === 'edit') rows[i] = clone(forward ? after : before);
  else if ((type === 'add') === forward) rows.splice(change.index ?? rows.length, 0, clone(type === 'add' ? after : before));
  else rows.splice(i, 1);
  view.selectedId = region(id)?.id ?? rows[Math.min(i, rows.length - 1)]?.id ?? null;
  view.adding = view.editorOpen = false;
  if (preview) stopPreview();
  persist();
  render();
}
function commit(change) {
  session.history.push(change);
  view.redo = [];
  applyChange(change, true);
  say((change.type === 'delete' ? 'Deleted ' : 'Saved ') + change.id);
}
function undo(redo = false) {
  const stack = redo ? view.redo : session.history;
  const change = stack.pop();
  if (!change) return;
  (redo ? session.history : view.redo).push(change);
  applyChange(change, redo);
  say((redo ? 'Redid ' : 'Undid ') + change.type + ' ' + change.id);
}
function commitEdit(before, after) {
  if (Object.keys(fields).every(k => before[k] === after[k])) return false;
  commit({ type:'edit', id:before.id, before:clone(before), after:clone(after) });
  return true;
}
$('#form').addEventListener('input', updateDraft);
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const startMs = fields.startMs.valueAsNumber, endMs = fields.endMs.valueAsNumber;
  const label = fields.label.value.trim(), note = fields.note.value;
  if (!label || !validRange(startMs, endMs)) {
    const bad = !label ? fields.label : !Number.isInteger(startMs) || startMs < 0 || startMs >= endMs ? fields.startMs : fields.endMs;
    $('#error').textContent = !label ? 'Enter a label.' : 'Use whole milliseconds from 0 to 20000. Start must be before end.';
    bad.setAttribute('aria-invalid', 'true');
    bad.focus();
    return;
  }
  const id = editing(), before = region(id);
  const values = {label,startMs,endMs,note};
  view.drafts = view.drafts.filter(d => d.id !== id);
  if (before) {
    if (!commitEdit(before, {...before, ...values})) finishEditor(false);
  } else {
    let n = 1, next;
    do { next = 'R' + String(n++).padStart(2,'0'); } while (region(next) || draft(next));
    commit({type:'add', id:next, after:{id:next, ...values, tags:[]}});
  }
});
$('#delete').onclick = () => {
  const r = selected();
  if (r) commit({type:'delete', id:r.id, index:session.regions.indexOf(r), before:clone(r)});
  if (!selected()) $('#add').focus();
};
$('#close').onclick = () => finishEditor(false);
$('#cancel').onclick = () => finishEditor(true);
editor.oncancel = e => { e.preventDefault(); finishEditor(false); };
$('#add').onclick = () => edit(null);
$('#edit').onclick = () => edit(view.selectedId);
$('#seek').onclick = () => seek(selected().startMs);
$('#undo').onclick = () => undo();
$('#redo').onclick = () => undo(true);
$('#find').oninput = e => {
  view.query = e.target.value;
  persist();
  renderList();
};
$('#regions').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const id = b.closest('article').dataset.id;
  if (b.matches('.row-edit')) return edit(id);
  select(id);
  if (b.matches('.row-seek')) seek(region(id).startMs);
  if (e.detail && $('.deck').getBoundingClientRect().top < 0) $('.deck').scrollIntoView({block:'nearest'});
};
compact.onchange = () => { if (session) renderEditor(); };
document.addEventListener('keydown', e => {
  if (e.isComposing || e.target.matches('input,textarea') || editor.matches(':modal')) return;
  if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    undo(e.shiftKey);
  }
});

// The supplied envelope uses one peak per 20 ms. Each drawn bar takes the
// largest peak in its slice, so transients survive on a narrow screen.
function paint(transient) {
  if (!waveform || !session) return;
  const canvas = $('#peaks'), ctx = canvas.getContext('2d');
  const w = track.clientWidth, h = track.clientHeight, scale = devicePixelRatio;
  if (!w || !h) return;
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
  }
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,w,h);
  const peaks = waveform.peaks, step = w < 500 ? 2.6 : 3.4;
  const bars = Math.floor(w / step), r = transient || selected();
  const gain = h * .92 / Math.max(...peaks);
  for (let i = 0; i < bars; i++) {
    const x = Math.round(i * w / bars), end = Math.round((i + 1) * w / bars);
    const a = Math.floor(i * peaks.length / bars), b = Math.ceil((i + 1) * peaks.length / bars);
    const height = Math.max(2, Math.round(gain * Math.max(...peaks.slice(a,b))));
    const time = (i + .5) * waveform.durationMs / bars;
    ctx.fillStyle = r && time >= r.startMs && time < r.endMs ? '#def67a' : '#81caba';
    ctx.fillRect(x,Math.round((h - height) / 2),Math.max(1,end - 1 - x),height);
  }
}
// When two regions occupy the same interval the selected range remains in
// place. Lift the other badge above it, with a line back to its midpoint.
function arrangeMarkers() {
  if (!session || !selected()) return;
  const width = track.clientWidth;
  const toX = ms => width * ms / waveform.durationMs;
  const mid = r => toX((r.startMs + r.endMs) / 2);
  const center = [mid(selected())], top = [toX(selected().startMs)];
  for (const mark of track.querySelectorAll('.region:not(.active) .move')) {
    const r = region(mark.parentNode.dataset.id);
    const x = mid(r);
    mark.classList.remove('offset');
    mark.removeAttribute('style');
    if (center.every(t => Math.abs(t - x) >= 39)) {
      center.push(x);
      continue;
    }
    const candidates = [x, ...top.flatMap(t => [t - 45, t + 45])];
    const target = candidates.filter(n => n >= 1 && n <= width - 1 && top.every(t => Math.abs(t-n) >= 44))
      .sort((a,b) => Math.abs(a-x) - Math.abs(b-x))[0];
    if (target == null) continue;
    top.push(target);
    const shift = target - x;
    mark.classList.add('offset');
    mark.style.setProperty('--shift', shift + 'px');
    mark.style.setProperty('--distance', Math.abs(shift) + 'px');
    mark.style.setProperty('--lead', 'calc(50% - ' + Math.max(0, shift) + 'px)');
  }
}
new ResizeObserver(() => { arrangeMarkers(); paint(); }).observe(track);
function shifted(record, action, delta) {
  let {startMs, endMs} = record;
  if (action === 'move') {
    const movement = clamp(delta, -startMs, waveform.durationMs - endMs);
    startMs += movement;
    endMs += movement;
  } else if (action === 'start') startMs = Math.max(0, startMs + delta);
  else endMs = Math.min(waveform.durationMs, endMs + delta);
  return validRange(startMs,endMs) ? {...record, startMs, endMs} : record;
}
function dragValue(event) {
  const offset = event.clientX - drag.x;
  const delta = Math.abs(offset) < 2 ? 0 : Math.round(offset * waveform.durationMs / drag.width);
  return shifted(drag.before, drag.action, delta);
}
function showPosition(r) {
  position($('.region.active'), r);
  paint(r);
  showTimes(r);
}
track.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || drag) return;
  const band = e.target.closest('.region');
  if (!band) return;
  const id = band.dataset.id;
  const action = e.target.closest('[data-action]')?.dataset.action || 'move';
  // Capture belongs to the track, which outlives every redraw and selection.
  track.setPointerCapture(e.pointerId);
  select(id);
  drag = { pointer:e.pointerId, x:e.clientX, width:track.getBoundingClientRect().width, before:region(id), action };
  track.classList.add('dragging');
});
// Touch drags run entirely through pointer events. Suppress the browser's
// compatibility mouse gesture inside a draggable region.
track.addEventListener('touchstart', e => {
  if (e.target.closest('.region') && e.cancelable) e.preventDefault();
}, {passive:false});
track.addEventListener('pointermove', e => {
  if (drag?.pointer === e.pointerId) showPosition(dragValue(e));
});
function finishDrag(e, commitRelease) {
  if (!drag || e && drag.pointer !== e.pointerId) return;
  const {before,pointer} = drag;
  const after = commitRelease ? dragValue(e) : before;
  drag = null;
  track.classList.remove('dragging');
  if (track.hasPointerCapture(pointer)) track.releasePointerCapture(pointer);
  if (!commitEdit(before,after)) showPosition(before);
}
track.onpointerup = e => finishDrag(e,true);
track.onpointercancel = track.onlostpointercapture = e => finishDrag(e,false);
window.addEventListener('blur', () => finishDrag(null,false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') finishDrag(null,false); });
track.addEventListener('click', e => {
  const band = e.target.closest('.region');
  if (band && !e.detail) select(band.dataset.id);
});
track.addEventListener('pointerdown', e => {
  if (e.target === track && e.isPrimary && e.button === 0) {
    const bounds = track.getBoundingClientRect();
    seek(Math.round(waveform.durationMs * (e.clientX - bounds.left) / bounds.width));
  }
});
track.addEventListener('keydown', e => {
  const action = e.target.dataset.action;
  if (!action || drag || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const r = region(e.target.closest('.region').dataset.id);
  select(r.id);
  const step = e.shiftKey ? 100 : e.altKey ? 1 : 10;
  const next = shifted(r,action,e.key === 'ArrowLeft' ? -step : step);
  if (commitEdit(r,next)) say(r.id + ' ' + asRange(next) + ' milliseconds');
});

function showTransport() {
  const running = !audio.paused;
  const title = running ? 'Pause recording' : 'Play recording';
  $('#play').title = title;
  $('#play').setAttribute('aria-label',title);
  $('#play use').setAttribute('href', running ? '#i-pause' : '#i-play');
  $('#preview use').setAttribute('href', preview ? '#i-stop' : '#i-trim');
  $('#preview span').textContent = preview ? 'Stop preview' : 'Preview' + (selected() ? ' ' + view.selectedId : '');
}
function updateClock() {
  if (!session) return;
  const ms = Math.round(audio.currentTime * 1000);
  if (preview && ms >= preview.endMs) {
    const end = preview.endMs;
    stopPreview();
    audio.currentTime = end / 1000;
  }
  const now = Math.round(audio.currentTime * 1000);
  $('#cursor').style.left = percent(now);
  $('#scrub').value = now;
  const time = '00:' + (now / 1000).toFixed(3).padStart(6,'0');
  $('#time').textContent = time;
  $('#scrub').setAttribute('aria-valuetext', time);
}
function tick() {
  updateClock();
  if (!audio.paused) animation = requestAnimationFrame(tick);
}
function stopPreview() {
  preview = null;
  audio.pause();
  showTransport();
}
function seek(ms) {
  if (preview) stopPreview();
  audio.currentTime = ms / 1000;
  updateClock();
}
async function play() {
  try { await audio.play(); }
  catch (err) {
    if (err.name !== 'AbortError') {
      stopPreview();
      problem('Playback failed. Check recording.wav and try Play again.');
    }
  }
}
audio.onplay = () => {
  showTransport();
  cancelAnimationFrame(animation);
  tick();
};
audio.onpause = () => {
  cancelAnimationFrame(animation);
  updateClock();
  showTransport();
};
audio.ontimeupdate = updateClock;
$('#scrub').oninput = e => seek(Number(e.target.value));
$('#rewind').onclick = () => seek(0);
$('#play').onclick = () => {
  if (!audio.paused) stopPreview();
  else {
    preview = null;
    play();
  }
};
$('#preview').onclick = () => {
  if (preview) return stopPreview();
  const r = selected();
  if (!r) return;
  seek(r.startMs);
  preview = r;
  showTransport();
  play();
};

// Downloads always use all committed records. Session files also carry the
// navigation state, unfinished fields and the same reversible operations.
function download(name, contents, mime) {
  const a = node('a'), u = URL.createObjectURL(new Blob([contents], {type:mime}));
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
function closeMenu() {
  if ($('#menu').getAttribute('aria-expanded') === 'true') {
    $('#menu').setAttribute('aria-expanded','false');
    if ($('#actions').contains(document.activeElement)) $('#menu').focus();
  }
}
$('#menu').onclick = e => e.currentTarget.setAttribute('aria-expanded', e.currentTarget.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!e.target.closest('#menu')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
document.addEventListener('focusin', e => { if (!e.target.closest('#files')) closeMenu(); });
$('#save').onclick = () => download('field-notes.json',JSON.stringify(snapshot(),null,2) + '\n','application/json');
$('#csv').onclick = () => {
  const keys = ['id','label','startMs','endMs','note'];
  const quote = value => '"' + String(value).replaceAll('"','""') + '"';
  const rows = session.regions.map(r => keys.map(k => quote(r[k])).join(','));
  download('field-notes.csv',[keys.join(','), ...rows].join('\r\n') + '\r\n','text/csv;charset=utf-8');
};
$('#open').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const value = JSON.parse(await file.text());
    stopPreview();
    loadSession(value);
    seek(0);
    persist();
    say('Opened ' + file.name);
  } catch (err) {
    problem(err instanceof SyntaxError ? 'Invalid JSON. Choose a Field Notes session.' : err.message);
  }
  e.target.value = '';
};
(async () => {
  waveform = await (await fetch('waveform.json')).json();
  for (let s = 0; s <= 20; s++) {
    const t = node('i');
    t.style.left = 5 * s + '%';
    if (s % 2 === 0 || s % 5 === 0) t.append(node('span',s + 's'));
    $('#ticks').append(t);
  }
  const saved = localStorage.getItem(key);
  loadSession(saved ? JSON.parse(saved) : await (await fetch('session.json')).json());
})();
