'use strict';

const key = 'field-notes:v1';
const viewKey = 'field-notes:view:v1';
const $ = s => document.querySelector(s);
const clone = x => JSON.parse(JSON.stringify(x));
const audio = $('#recording');
const timeline = $('#timeline');
const clips = $('#clips');
const canvas = $('#waveform');
const narrow = matchMedia('(max-width: 890px)');
const endOfTape = 20000;
let session, peaks, pcm, selected, adding = false;
let drafts = new Map();
let gesture = null, previewEnd = null, animation = 0, statusTimer;
const find = id => session.regions.find(r => r.id === id);
const current = () => find(selected);
const stamp = ms => '00:' + (ms / 1000).toFixed(3).padStart(6, '0');
const range = r => stamp(r.startMs).slice(3) + ' – ' + stamp(r.endMs).slice(3) + ' s';
const pct = ms => 100 * ms / endOfTape + '%';
const valid = r => Number.isInteger(r.startMs) && Number.isInteger(r.endMs) &&
  r.startMs >= 0 && r.startMs < r.endMs && r.endMs <= endOfTape;
const clamp = (x, min, max) => Math.max(min, Math.min(x, max));

function say(text) {
  $('#status').textContent = text;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { $('#status').textContent = ''; }, 2600);
}
function persist() {
  localStorage.setItem(key, JSON.stringify(session));
}
function saveView() {
  localStorage.setItem(viewKey, JSON.stringify({
    sessionId: session.sessionId, selected, adding,
    editing: $('#panels').classList.contains('editing'),
    query: $('#find').value, drafts: [...drafts]
  }));
}
function rowNode(tag, text, cls) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#i-' + name);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}
function button(cls, name, symbol) {
  const b = rowNode('button', '', cls);
  b.type = 'button';
  b.setAttribute('aria-label', name);
  b.title = name;
  if (symbol) b.append(icon(symbol));
  return b;
}

// The list and the waveform share IDs, including when a text filter is active.
function renderRows() {
  const q = $('#find').value.trim().toLocaleLowerCase();
  const host = $('#regions');
  host.replaceChildren();
  for (const r of session.regions) {
    if (q && ![r.id, r.label, r.note, ...r.tags].join(' ').toLocaleLowerCase().includes(q)) continue;
    const card = rowNode('article', '', r.id === selected ? 'is-active' : '');
    card.dataset.id = r.id;
    card.setAttribute('aria-label', r.id + ' ' + r.label);
    card.toggleAttribute('data-draft', drafts.has(r.id));

    const pick = button('pick', 'Select ' + r.id + ' · ' + r.label + ' · ' + range(r) + ' · ' + r.note);
    pick.setAttribute('aria-pressed', r.id === selected);
    const copy = rowNode('span');
    copy.append(rowNode('strong', r.label), rowNode('small', r.note));
    const time = rowNode('span', range(r), 'time');
    time.title = r.startMs + '–' + r.endMs + ' ms';
    pick.append(rowNode('span', r.id, 'badge'), copy, time);
    pick.onclick = () => select(r.id, { reveal: true });

    const actions = rowNode('div', '', 'actions');
    for (const [label, action] of [
      ['Seek', () => { select(r.id, { reveal: true }); seek(r.startMs); }],
      ['Edit', () => edit(r.id)],
      ['Delete', () => remove(r.id)]
    ]) {
      const name = label.toLowerCase();
      const btn = button(name, label + ' ' + r.id, name);
      btn.title = label;
      btn.onclick = action;
      actions.append(btn);
    }
    card.append(pick, actions);
    host.append(card);
  }
  $('#count').textContent = q ? host.childElementCount + '/' + session.regions.length : session.regions.length;
  if (!host.childElementCount) {
    host.append(rowNode('p', q ? 'No matching regions.' : 'No regions yet.', 'empty'));
  }
}
function select(id, { reveal = false } = {}) {
  if (previewEnd !== null && id !== selected) stopPreview();
  selected = id;
  adding = false;
  render();
  if (reveal && narrow.matches && timeline.getBoundingClientRect().top < 0) {
    $('.deck').scrollIntoView({ block: 'start' });
  }
}
function edit(id) {
  if (id === null) {
    adding = true;
    if (!drafts.has(null)) {
      const start = Math.min(Math.floor(audio.currentTime * 1000), endOfTape - 1);
      drafts.set(null, { label: '', start: String(start), end: String(Math.min(endOfTape, start + 1000)), note: '' });
    }
  } else {
    if (id !== selected) stopPreview();
    selected = id;
    adding = false;
  }
  $('#panels').classList.add('editing');
  render();
  if (narrow.matches) $('#editor').scrollIntoView({ block: 'nearest' });
  $('#label').focus({ preventScroll: true });
}
function showList() {
  $('#panels').classList.remove('editing');
  adding = false;
  render();
  if (narrow.matches) {
    const focus = $('.is-active .edit') || $('#add');
    focus.focus({ preventScroll: true });
    focus.scrollIntoView({ block: 'nearest' });
  }
}
function baseFields() {
  const r = current();
  return !adding && r ? { label: r.label, start: String(r.startMs), end: String(r.endMs), note: r.note } : {};
}
function draftMark() {
  const dirty = drafts.has(adding ? null : selected);
  $('#dirty').textContent = dirty ? 'Draft' : '';
  if (!adding) $('.is-active')?.toggleAttribute('data-draft', dirty);
  $('#add').classList.toggle('has-draft', drafts.has(null));
}
function renderEditor() {
  const r = current();
  if (!r && !adding) {
    adding = true;
    if (!drafts.has(null)) drafts.set(null, { label: '', start: '0', end: '1000', note: '' });
  }
  $('#edit-title').textContent = adding ? 'Add region' : 'Edit region';
  $('#edit-id').textContent = adding ? '' : r.id;
  $('#tags').textContent = adding ? '' : r.tags.map(t => '#' + t).join(' ');
  const fields = { ...baseFields(), ...drafts.get(adding ? null : selected) };
  for (const [id, value] of Object.entries(fields)) $('#' + id).value = value;
  $('#error').textContent = '';
  draftMark();
}
$('#form').addEventListener('input', e => {
  const id = adding ? null : selected;
  const draft = drafts.get(id) || {};
  const name = e.target.id;
  if (e.target.value === baseFields()[name]) delete draft[name];
  else draft[name] = e.target.value;
  if (Object.keys(draft).length) drafts.set(id, draft);
  else drafts.delete(id);
  $('#error').textContent = '';
  draftMark();
  saveView();
});

function commitEdit(region) {
  const index = session.regions.findIndex(r => r.id === region.id);
  const before = session.regions[index];
  if (!valid(region) || !before) return false;
  if (['label', 'note', 'startMs', 'endMs'].every(k => region[k] === before[k])) return false;
  session.regions[index] = region;
  session.history.push({ type: 'edit', id: region.id, before: clone(before), after: clone(region) });
  persist();
  return true;
}
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const data = {
    label: $('#label').value.trim(), startMs: $('#start').valueAsNumber,
    endMs: $('#end').valueAsNumber, note: $('#note').value
  };
  if (!data.label || !valid(data)) {
    $('#error').textContent = !data.label ? 'Enter a label.' : 'Use whole milliseconds from 0 to 20000. Start must be before end.';
    return;
  }
  stopPreview();
  if (adding) {
    let n = 1;
    while (find('R' + String(n).padStart(2, '0'))) n++;
    const id = 'R' + String(n).padStart(2, '0');
    const after = { id, ...data, tags: [] };
    session.regions.push(after);
    session.history.push({ type: 'add', id, after: clone(after) });
    drafts.delete(null);
    selected = id;
    persist();
  } else {
    commitEdit({ ...current(), ...data });
    drafts.delete(selected);
  }
  showList();
  say('Saved ' + selected);
});
function remove(id) {
  stopPreview();
  const index = session.regions.findIndex(r => r.id === id);
  const before = clone(session.regions[index]);
  session.regions.splice(index, 1);
  session.history.push({ type: 'delete', id, index, before });
  drafts.delete(id);
  if (selected === id) selected = (session.regions[index] || session.regions.at(-1))?.id || null;
  persist();
  render();
  say('Deleted ' + id);
  ($('.is-active .pick') || $('#add')).focus({ preventScroll: true });
}
function undo() {
  const change = session.history.pop();
  if (!change) return;
  stopPreview();
  const { type, id, before, index } = change;
  if (type === 'edit') {
    const i = session.regions.findIndex(r => r.id === id);
    if (i >= 0) session.regions[i] = clone(before);
  } else if (type === 'delete') {
    session.regions.splice(index, 0, clone(before));
  } else if (type === 'add') {
    session.regions = session.regions.filter(r => r.id !== id);
    drafts.delete(id);
  }
  if (!current()) selected = session.regions[0]?.id || null;
  if (type === 'delete' && session.regions.length === 1) adding = false;
  persist();
  render();
  say('Undid ' + type + ' ' + id);
}
$('#cancel').onclick = () => { drafts.delete(adding ? null : selected); showList(); };
$('#back').onclick = showList;
$('#add').onclick = () => edit(null);
$('#undo').onclick = undo;
$('#find').oninput = () => { renderRows(); saveView(); };

// Draw supplied 20 ms peaks behind the individual PCM samples.
function drawWave(active = current()) {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const dpr = window.devicePixelRatio;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const mid = height / 2, stride = width > 600 ? 3 : 2;
  const half = (height - 12) / 2;
  ctx.fillStyle = '#86b1c51e';
  for (let j = 1; j < 20; ++j) ctx.fillRect(Math.round(j * width / 20), 0, 1, height);
  ctx.fillStyle = '#628194';
  ctx.fillRect(0, Math.floor(mid), width, 1);
  for (let x = 0; x < width; x += stride) {
    const t = (x + stride / 2) / width;
    const on = active && t * endOfTape >= active.startMs && t * endOfTape < active.endMs;
    const peak = peaks[Math.min(peaks.length - 1, Math.floor(t * peaks.length))];
    const sample = Math.abs(pcm[Math.min(pcm.length - 1, Math.floor(t * pcm.length))]) / 32768;
    const envelope = Math.max(1, Math.round(half * peak / .59));
    ctx.fillStyle = on ? '#298577' : '#385c70';
    ctx.fillRect(x, mid - envelope, stride - 1, envelope * 2);
    const level = Math.max(1, Math.round(half * sample / .59));
    ctx.fillStyle = on ? '#72ffcf' : '#a5cada';
    ctx.fillRect(x, mid - level, stride - 1, 2 * level);
  }
}
function positionClip(node, r) {
  node.style.left = pct(r.startMs);
  node.style.width = pct(r.endMs - r.startMs);
  const bounds = timeline.getBoundingClientRect();
  node.classList.toggle('tiny', (r.endMs - r.startMs) * bounds.width / endOfTape < 32);
  if (narrow.matches) {
    // Place two separate touch targets even at the ends of the recording.
    for (const [side, ms] of [['left', r.startMs], ['right', r.endMs]]) {
      const x = bounds.left + ms * bounds.width / endOfTape;
      const edge = clamp(x, 45, document.documentElement.clientWidth - 45);
      node.style.setProperty('--' + side + '-offset', (edge - x) + 'px');
    }
  }
}
function drawClips() {
  const ticks = timeline.clientWidth > 580 ? 10 : 4;
  $('#scale').replaceChildren();
  for (let n = 0; n <= ticks; ++n) {
    const mark = rowNode('span', '0:' + String(20 * n / ticks).padStart(2, '0'));
    mark.style.left = n * 100 / ticks + '%';
    $('#scale').append(mark);
  }
  clips.replaceChildren();
  for (const r of session.regions) {
    const active = r.id === selected;
    const clip = rowNode('div', '', active ? 'clip selected' : 'clip');
    clip.dataset.region = r.id;
    positionClip(clip, r);
    const body = button('body', (active ? 'Move ' : 'Select ') + r.id + ' · ' + r.label + ' · ' + range(r) + ' · ' + r.note, 'move');
    body.dataset.part = 'move';
    body.setAttribute('aria-pressed', active);
    body.append(rowNode('span', r.id));
    body.title = active ? 'Move ' + r.id + ' · Drag or use ← → (Shift for 100 ms)' : body.title;
    clip.append(body);
    if (active) {
      for (const part of ['start', 'end']) {
        const b = button('handle ' + (part === 'start' ? 'left' : 'right'), 'Adjust ' + part + ' of ' + r.id);
        b.dataset.part = part;
        b.setAttribute('role', 'slider');
        b.setAttribute('aria-valuemin', part === 'start' ? 0 : r.startMs + 1);
        b.setAttribute('aria-valuemax', part === 'end' ? endOfTape : r.endMs - 1);
        b.setAttribute('aria-valuenow', r[part + 'Ms']);
        b.setAttribute('aria-valuetext', r[part + 'Ms'] + ' ms');
        b.title += ' · Drag or use ← → (Shift for 100 ms)';
        clip.append(b);
      }
    }
    clips.append(clip);
  }
  drawWave();
}
function render() {
  const focus = document.activeElement;
  const row = focus?.closest('article')?.dataset.id;
  const region = focus?.closest('.clip')?.dataset.region;
  $('#session-title').textContent = session.title;
  $('#session-id').textContent = session.sessionId;
  const m = session.recording;
  $('#summary').textContent = [m.file, m.sampleRate / 1000 + ' kHz', m.channels === 1 ? 'Mono' : m.channels + ' channels'].join('   ·   ');
  $('#undo').disabled = !session.history.length;
  $('#span').textContent = current() ? range(current()) : '';
  renderRows();
  renderEditor();
  drawClips();
  syncPlayback();
  saveView();
  if (row) {
    const target = Array.from($('#regions').children).find(n => n.dataset.id === row);
    target?.querySelector('.' + focus.className)?.focus({ preventScroll: true });
  } else if (region) {
    const target = Array.from(clips.children).find(n => n.dataset.region === region);
    target?.querySelector('[data-part="' + focus.dataset.part + '"]')?.focus({ preventScroll: true });
  }
}

// An entire pointer gesture creates at most one undo step. All movement uses
// the original endpoints, so sub-pixel changes never accumulate rounding.
function shifted(before, part, delta) {
  let { startMs, endMs } = before;
  if (part === 'move') {
    const amount = clamp(delta, -startMs, endOfTape - endMs);
    startMs += amount;
    endMs += amount;
  } else if (part === 'start') startMs += delta;
  else endMs += delta;
  return { ...before, startMs, endMs };
}
function liveRange(r, clip) {
  positionClip(clip, r);
  $('#span').textContent = range(r);
  if (selected === r.id) {
    const draft = drafts.get(selected) || {};
    if (!adding && !('start' in draft)) $('#start').value = r.startMs;
    if (!adding && !('end' in draft)) $('#end').value = r.endMs;
    const time = $('.is-active .time');
    if (time) time.textContent = range(r);
  }
  if (narrow.matches) {
    $('#now').textContent = stamp(r.startMs);
    $('#duration').textContent = stamp(r.endMs);
  }
  drawWave(r);
}
function updateGesture(e) {
  const g = gesture;
  if (!g || g.pointerId !== e.pointerId) return;
  if (g.part === 'seek') {
    seek(clamp(Math.round((e.clientX - g.left) * endOfTape / g.width), 0, endOfTape));
    return;
  }
  const dx = e.clientX - g.x;
  if (!g.dragged && Math.abs(dx) < 3) return;
  g.dragged = true;
  const proposed = shifted(g.before, g.part, Math.round(dx * endOfTape / g.width));
  g.invalid = !valid(proposed);
  g.after = g.invalid ? g.before : proposed;
  g.clip.classList.toggle('invalid', g.invalid);
  liveRange(g.after, g.clip);
}
function finishGesture(e, cancelled) {
  const g = gesture;
  if (!g || (e && g.pointerId !== e.pointerId)) return;
  if (e && !cancelled) updateGesture(e);
  gesture = null;
  timeline.classList.remove('dragging');
  if (timeline.hasPointerCapture(g.pointerId)) timeline.releasePointerCapture(g.pointerId);
  if (g.part === 'seek') return;
  if (!cancelled) {
    if (g.invalid) say('Range unchanged. Keep start before end, within 0–20 s.');
    else if (g.dragged) commitEdit(g.after);
    if (selected !== g.before.id) adding = false;
    selected = g.before.id;
  }
  $('#duration').textContent = stamp(endOfTape);
  // Keep the original touch target attached until its touchend has fired.
  if (e?.pointerType === 'touch') requestAnimationFrame(render);
  else render();
}
timeline.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || gesture || !session) return;
  const btn = e.target.closest('button');
  const clip = btn?.closest('.clip');
  const rect = timeline.getBoundingClientRect();
  stopPreview();
  gesture = {
    pointerId: e.pointerId, x: e.clientX, left: rect.left, width: rect.width,
    part: btn?.dataset.part || 'seek', clip, before: clip && find(clip.dataset.region)
  };
  timeline.setPointerCapture(e.pointerId);
  if (clip) timeline.classList.add('dragging');
  else updateGesture(e);
});
timeline.addEventListener('pointermove', updateGesture);
timeline.addEventListener('touchmove', e => { if (gesture?.clip && e.cancelable) e.preventDefault(); }, { passive: false });
timeline.addEventListener('pointerup', e => finishGesture(e, false));
timeline.addEventListener('pointercancel', e => finishGesture(e, true));
timeline.addEventListener('lostpointercapture', e => finishGesture(e, true));
clips.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (e.detail === 0 && b) select(b.closest('.clip').dataset.region);
});
clips.addEventListener('keydown', e => {
  const b = e.target.closest('button');
  if (!b || gesture || !['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
  e.preventDefault();
  const r = find(b.closest('.clip').dataset.region);
  const sign = ['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : -1;
  if (selected !== r.id) return select(r.id);
  stopPreview();
  const after = shifted(r, b.dataset.part, sign * (e.shiftKey ? 100 : 1));
  if (commitEdit(after)) render();
  else if (!valid(after)) say('Range unchanged. Keep start before end, within 0–20 s.');
});
$('#scale').addEventListener('keydown', e => {
  const delta = e.shiftKey ? 1000 : 100;
  const now = Math.round(audio.currentTime * 1000);
  const positions = { ArrowLeft: now - delta, ArrowRight: now + delta, Home: 0, End: endOfTape };
  if (e.key in positions) {
    e.preventDefault();
    seek(clamp(positions[e.key], 0, endOfTape));
  }
});

// Full playback and bounded preview use the same media element and clock.
function updateClock() {
  const time = Math.round(audio.currentTime * 1000);
  if (!gesture?.dragged) $('#now').textContent = stamp(time);
  $('#playhead').style.left = pct(time);
  $('#scale').setAttribute('aria-valuenow', time);
  $('#scale').setAttribute('aria-valuetext', stamp(time));
}
function syncPlayback() {
  const playing = !audio.paused, previewing = previewEnd !== null;
  const label = playing ? 'Pause recording' : 'Play recording';
  $('#play').replaceChildren(icon(playing ? 'pause' : 'play'));
  $('#play').setAttribute('aria-label', label);
  $('#play').title = label + ' (Space)';
  $('#preview').disabled = !current();
  $('#preview').setAttribute('aria-pressed', previewing);
  $('#preview').replaceChildren(icon(previewing ? 'stop' : 'listen'),
    rowNode('span', (previewing ? 'Stop' : 'Preview') + (selected ? ' ' + selected : '')));
  updateClock();
}
function stopPreview(end = false) {
  if (previewEnd === null) return;
  const stop = previewEnd;
  previewEnd = null;
  audio.pause();
  if (end) audio.currentTime = stop / 1000;
  syncPlayback();
}
function playbackFrame() {
  cancelAnimationFrame(animation);
  if (previewEnd !== null && audio.currentTime * 1000 >= previewEnd) stopPreview(true);
  updateClock();
  if (!audio.paused) animation = requestAnimationFrame(playbackFrame);
}
function play() {
  audio.play().catch(error => {
    if (error.name !== 'AbortError') { stopPreview(); say(error.message); }
  });
  syncPlayback();
}
function togglePlayback() {
  if (previewEnd !== null) stopPreview();
  else if (audio.paused) {
    if (audio.currentTime >= endOfTape / 1000) audio.currentTime = 0;
    play();
  } else audio.pause();
}
function seek(ms) {
  stopPreview();
  audio.currentTime = ms / 1000;
  updateClock();
}
$('#play').onclick = togglePlayback;
$('#rewind').onclick = () => seek(0);
$('#preview').onclick = () => {
  if (previewEnd !== null) return stopPreview();
  const r = current();
  if (!r) return;
  audio.currentTime = r.startMs / 1000;
  previewEnd = r.endMs;
  play();
};
audio.onplay = () => { syncPlayback(); playbackFrame(); };
audio.onpause = () => { cancelAnimationFrame(animation); syncPlayback(); };
audio.onended = () => { stopPreview(true); syncPlayback(); };
audio.ontimeupdate = playbackFrame;
audio.onseeked = updateClock;
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea')) return;
  if (e.key === 'Escape' && gesture) { finishGesture(null, true); return; }
  if (e.key === 'Escape' && $('#panels').classList.contains('editing')) showList();
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !gesture) {
    e.preventDefault();
    undo();
  }
  if (e.code === 'Space' && !e.target.closest('button') && !e.repeat) {
    e.preventDefault();
    togglePlayback();
  }
});

function download(name, data, type) {
  const a = document.createElement('a');
  const u = URL.createObjectURL(new Blob([data], { type }));
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
$('#save').onclick = () => download('field-notes.json', JSON.stringify(session, null, 2) + '\n', 'application/json');
$('#csv').onclick = () => {
  const columns = ['id', 'label', 'startMs', 'endMs', 'note'];
  const quote = value => typeof value === 'number' ? value : '"' + value.replaceAll('"', '""') + '"';
  const lines = session.regions.map(r => columns.map(k => quote(r[k])).join(','));
  download('field-notes.csv', [columns.join(','), ...lines].join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
};
$('#open').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const next = JSON.parse(await file.text());
    if (next.recording?.durationMs !== endOfTape || !Array.isArray(next.regions) ||
        !Array.isArray(next.history) || !next.regions.every(r => valid(r) && r.id && r.label &&
        typeof r.note === 'string' && Array.isArray(r.tags)) ||
        new Set(next.regions.map(r => r.id)).size !== next.regions.length) {
      throw new Error('Open a valid 20-second Field Notes session.');
    }
    audio.pause();
    seek(0);
    session = next;
    persist();
    restore({});
    say('Opened ' + file.name);
  } catch (error) { say(error.message); }
  e.target.value = '';
};
function restore(view) {
  drafts = new Map(view.drafts);
  const recent = session.history.at(-1)?.id;
  selected = find(view.selected)?.id || find(recent)?.id || session.regions[0]?.id || null;
  adding = !!view.adding;
  $('#find').value = view.query || '';
  $('#panels').classList.toggle('editing', !!view.editing);
  render();
}
(async () => {
  const saved = localStorage.getItem(key);
  const [data, waveform, wav] = await Promise.all([
    saved ? JSON.parse(saved) : fetch('session.json').then(r => r.json()),
    fetch('waveform.json').then(r => r.json()),
    fetch('recording.wav').then(r => r.arrayBuffer())
  ]);
  session = data;
  peaks = waveform.peaks;
  pcm = new Int16Array(wav, 44);
  const view = JSON.parse(localStorage.getItem(viewKey) || '{}');
  restore(view.sessionId === session.sessionId ? view : {});
  new ResizeObserver(() => { if (!gesture) drawClips(); }).observe(timeline);
})();
