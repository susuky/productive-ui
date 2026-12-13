from pathlib import Path
s=Path('input/app.js').read_text()
s=s.replace('const historyStack = [];','const historyStack = [], redoStack = [];\nlet picks = new Map(), savedProject;')
s=s[:s.index('function render')]+Path('output/logic.js').read_text()+s[s.index('function download'):]
s=s.replace("  $('#left').onclick","""  savedProject = JSON.stringify(project);
  window.addEventListener('resize',keepSelectionVisible);
  for (const arrow of form.querySelectorAll('[data-axis]')) {
    arrow.onclick = ()=>nudge(arrow.dataset.axis,Number(arrow.dataset.step));
  }
  $('#redo').onclick = redo;
  $('#left').onclick""")
s=s.replace("record(snapshot());\n      restore({project:next});","record(snapshot(),'import');\n      restore({project:next});")
s=s.replace("notify('Project imported');","notify('Imported '+project.name+' · '+project.pages.length+' sheets');")
s=s.replace("count + (count === 1 ? ' flagged' : ' flagged')","count + ' flagged'")
Path('site/app.js').write_text(s)

