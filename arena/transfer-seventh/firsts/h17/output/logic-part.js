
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
  render();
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
