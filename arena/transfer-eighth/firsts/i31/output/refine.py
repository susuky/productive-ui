from pathlib import Path
def change(file,revisions):
    f=Path('site',file)
    src=f.read_text()
    for old,new in revisions:
        if old not in src: raise ValueError(old)
        src=src.replace(old,new)
    f.write_text(src)
change('index.html',[
 ('  <span id="tallyMobile"></span>','  <span id="tallyMobile"></span><button id="sheetUndo" disabled><i data-icon="undo"></i>Undo</button>'),
 ('<h2>On deck</h2>','<div class="deckHeading"><h2>On deck</h2><span id="lastCall"></span></div>'),
 ('<label for="position">Position</label>','<label for="position">Move to</label>'),
 ('<div class="sequence">','<div class="sequence">')
])
change('desk.js',[
 ('$("undo").disabled = history.length===0;', '''$("sheetUndo").disabled = $("undo").disabled = history.length===0;
  const recent = history.at(-1);
  $("lastCall").textContent = recent?.type==="call" ? `Called ${label(cues[positionOf(recent.id)])}` : "";'''),
 ('<span class="num">${called?', '<div class="rowIdentity"><span class="num">${called?'),
 ('<span class="line">${esc(cue.trigger)}</span><span class="what">${esc(cue.action)}</span>\n      <span class="scene">${esc(cue.scene)}</span>', '<span class="scene">${esc(cue.scene)}</span></div>\n      <div class="rowDetails"><span class="line">${esc(cue.trigger)}</span><span class="what">${esc(cue.action)}</span></div>'),
 ('$("undo").onclick=undo;', '$("sheetUndo").onclick=$("undo").onclick=undo;'),
 ('  if(small.matches && page==="sheet") return;', '  if(small.matches && page==="sheet" && !(event.ctrlKey || event.metaKey)) return;'),
 ('  const button = $("rows").querySelector(`[data-edit="${slot}"]`);\n  if(button && page==="sheet") button.focus({preventScroll:true});', '''  const button = document.querySelector(`[data-edit="${slot}"]`);
  if(button && !small.matches && button.matches(".editTop,.preview")) button.focus({preventScroll:true});
  else if(page==="sheet" || !small.matches) $("rows").querySelector(`[data-edit="${slot}"]`)?.focus({preventScroll:true});''')
])
