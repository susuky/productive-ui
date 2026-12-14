from pathlib import Path
f=Path('site/app.js')
s=f.read_text().replace("grip: 'M9 6v12 M15 6v12',","grip: 'M8 5v1m0 5v1m0 5v1m7-13v1m0 5v1m0 5v1',")
s=s.replace("  showPlayback();\n}\nfunction updateHandles", """  placeMarkers();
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
function updateHandles""")
s=s.replace("handle.querySelector('span').textContent = ms + ' ms';","handle.querySelector('span').textContent = (part === 'start' ? 'Start ' : 'End ') + ms + ' ms';")
s=s.replace("  drawPeaks();\n}","  drawPeaks();\n  placeMarkers();\n}")
s=s.replace("  control.focus({preventScroll:true});","  if (e.pointerType === 'touch') document.activeElement.blur();\n  else control.focus({preventScroll:true});")
s=s.replace("  if (!target) {\n    seek(point(e));", """  if (!target) {
    const relative = point(e);
    const hit = session.regions.find(r => r.startMs <= relative && relative <= r.endMs);
    if (hit) {
      const box = wave.getBoundingClientRect();
      if (e.clientY > box.top+40 && e.clientY < box.bottom-40) {
        select(hit.id);
        return;
      }
    }
    seek(relative);""")
s=s.replace("function commit(message) {", "function commit(message, quiet = false) {").replace("  say(message);\n}","  say(message, quiet);\n}")
s=s.replace("function say(text) {\n  $('#status').textContent", "function say(text, quiet = false) {\n  $('#status').classList.toggle('sr', quiet);\n  $('#status').textContent")
s=s.replace("commit(r.id + ' · ' + span(next));","commit(r.id + ' · ' + span(next), true);")
f.write_text(s)
f=Path('site/style.css')
s=f.read_text().replace('--half: 50px','--half: 72px').replace('--half: 45px','--half: 64px')
s=s.replace('min-height: 68px','min-height: 64px').replace("padding: 25px 0 18px","padding: 22px 0 16px")
s=s.replace('.marker span { border-radius',""".marker.offset::before {
  position: absolute; content: ''; z-index: -1; border-top: 2px solid #b8d9e8;
  left: calc(50% + min(0px,var(--shift))); width: max(var(--shift),calc(-1 * var(--shift)));
}
.marker span { border-radius""")
s=s.replace('#status:not(:empty)', '#status:not(.sr):not(:empty)')
f.write_text(s)
