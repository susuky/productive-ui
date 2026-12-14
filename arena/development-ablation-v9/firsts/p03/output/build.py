from pathlib import Path
def change(file,edits):
    f=Path('site',file)
    s=f.read_text()
    for a,b in edits:
        assert a in s, a
        s=s.replace(a,b)
    f.write_text(s)
change('index.html',[
('aria-controls="sheet caller">Cue sheet','aria-controls="sheet caller"><span id="modeTitle">Cue sheet</span><span id="modeNext"></span>'),
('aria-label="GO" aria-keyshortcuts','aria-label="GO" aria-describedby="goTarget" aria-keyshortcuts'),
('</svg>GO<kbd','</svg>GO<span id="goTarget" class="phone"></span><kbd'),
('<button id="sheetUndo" class="phone" disabled><svg><use href="#undoIcon"/></svg>Undo</button>','<button id="sheetUndo" class="phone" disabled><span><svg><use href="#undoIcon"/></svg>Undo</span><small id="sheetWhat"></small></button>'),
('<div id="fileStatus"></div>', '<div id="fileStatus"></div>\n    <button id="retry" hidden>Retry save</button>'),
('id="rows" aria-label','id="rows" role="region" aria-label')
])
change('desk.js',[
('let show, editing, returnTo, called;', 'let show, editing, returnTo, called;\nlet sheetTarget;'),
('() => openEditor(cue, live)', '() => openEditor(cue, live, b)'),
('function openEditor(cue, live)', 'function openEditor(cue, live, source)'),
("document.activeElement.closest('#following')", "source.closest('#following')"),
("  $('go').disabled = !current;", """  $('go').disabled = !current;
  $('goTarget').textContent = current ? cueName(current) : '';
  $('modeNext').textContent = current ? 'Next ' + cueName(current) : 'End of sheet';"""),
("  $('sheetUndo').title", "  $('sheetWhat').textContent = what;\n  $('sheetUndo').title"),
("    line.append(label(cue), detail, editButton(cue));", """    const key = element('div', 'previewKey');
    key.append(label(cue), element('span', 'phone previewScene', 'Scene ' + cue.scene));
    line.append(key, detail, editButton(cue));"""),
("  $('switch').textContent", "  $('modeTitle').textContent"),
("  if (small.matches && mode === 'call') $('caller').scrollTop = 0;\n  if (small.matches && mode === 'sheet') revealNext();", """  if (small.matches && mode === 'sheet' && sheetTarget !== show.nextCueId) {
    revealNext();
    sheetTarget = show.nextCueId;
  }"""),
("    status.classList.remove('failed');", """    status.classList.remove('failed');
    $('retry').hidden = true;"""),
("    status.classList.add('failed');", """    status.classList.add('failed');
    $('retry').hidden = false;"""),
("  changeMode('call');\n  revealNext();", "  changeMode('call');\n  $('caller').scrollTop = 0;\n  revealNext();"),
("  changeMode('call');\n  refresh();", """  sheetTarget = undefined;
  changeMode('call');
  $('caller').scrollTop = 0;
  refresh();"""),
("$('filesButton').onclick", "$('retry').onclick = save;\n$('filesButton').onclick"),
("    btn.scrollIntoView({block:'nearest'});", """    (btn.closest('.cueRow, .preview') || btn).scrollIntoView({block:'nearest'});"""),
("  } else if (returnTo === 'rows') $('query').focus();", """  } else if (returnTo === 'rows') $('query').focus();
  else {
    $('caller').scrollTop = 0;
    $('go').focus({preventScroll:true});
  }"""),
("  const row = $('rows').querySelector('[aria-current]');", """  const row = $('rows').querySelector('[aria-current]');""")
])
