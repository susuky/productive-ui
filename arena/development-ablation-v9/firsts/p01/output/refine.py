from pathlib import Path
p=Path('site/desk.js')
s=p.read_text().replace("live ? 'Edit / move' : ''","live ? 'Edit or move' : ''")
s=s.replace("  $('go').setAttribute('aria-label', current ? 'GO ' + cueName(current) : 'GO');\n","")
s=s.replace('      jump.dataset.choose = cue.id;',"""      jump.setAttribute('aria-label', 'Set next · ' + cueName(cue));
      jump.dataset.choose = cue.id;""")
s=s.replace("  $('sheetUndo').title = $('undo').title;", """  $('sheetUndo').title = $('undo').title;
  $('sheetUndo').setAttribute('aria-label', last ? $('undo').title : 'Undo');""")
p.write_text(s)
p=Path('site/index.html')
s=p.read_text().replace('disabled aria-label="GO" aria-keyshortcuts','disabled aria-keyshortcuts').replace('>GO<span id="goCue"', '>GO <span id="goCue"').replace('<kbd class="desktop">G', '<kbd class="desktop" aria-hidden="true">G')
p.write_text(s)
p=Path('site/desk.css')
s=p.read_text().replace('body { height: 100vh;', 'body { container: desk / inline-size; height: 100vh;')
s=s.replace('  .liveTop { gap: 11px; }\n','').replace('  .current { margin-block: 9px 19px; gap: 15px; }\n','').replace('  .liveTop { gap: 8px; }\n  .liveTop button { font-size: 13px;', '  .liveTop button { font-size: 13px;')
s=s.replace('  .current .cueName { font-size: 39px; }\n  .current { gap: 12px; }\n','').replace('  .current { margin-block: 4px 10px; }\n','')
s=s.replace('  .currentMeta { padding-left: 14px; gap: 3px; font-size: 14px; }','  .currentMeta { font-size: 14px; }')
s=s.replace('  .currentMeta { padding-left: 10px; font-size: 13px; }','  .currentMeta { font-size: 13px; }')
s=s.replace('  .setNext, .nextTag { min-height: 42px;', '  .setNext, .nextTag { min-height: 44px;')
s=s.replace('  .search button { width: 33px; }','  .search button { width: 44px; }')
s=s.replace('  #query { padding-right: 31px; }', '  #query:placeholder-shown { padding-right: 8px; }')
s=s.replace('  .rowScene { font-size: 13px; }','  .rowScene { font-size: 13px; overflow-wrap:anywhere; }')
s=s.replace('  .preview .cueName { font-size: 15px; }','  .preview .cueName { font-size: 15px; }')
s=s.replace('  #saveStatus { display: none; }', '''  #saveStatus { display: none; }
  .bar:has(.failed) #revision { display: none; }
  .bar:has(.failed) .production { align-self: flex-start; margin-top: 3px; }
  #saveStatus.failed { display: flex; position: absolute; margin: 26px 0 0; }
  .bar:has(.failed) .logo { display: none; }''')
p.write_text(s)
