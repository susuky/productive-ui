from pathlib import Path
p=Path('site/index.html')
s=p.read_text()
s=s.replace('      <div class="live" id="liveCue" aria-live="polite" aria-atomic="true"></div>','''      <div id="callContent">
        <div class="live" id="liveCue" aria-live="polite" aria-atomic="true"></div>
        <div class="following" id="following"></div>
      </div>''')
s=s.replace('      <div class="following" id="following"></div>\n    </section>', '    </section>')
s=s.replace('GO<kbd','GO<span id="goCue" class="phone"></span><kbd')
p.write_text(s)
p=Path('site/desk.js')
s=p.read_text().replace("  $('go').disabled = !current;", """  $('go').disabled = !current;
  $('goCue').textContent = current ? cueName(current) : '';
  $('go').setAttribute('aria-label', current ? 'GO ' + cueName(current) : 'GO');
  $('following').scrollTop = 0;""")
s=s.replace("    line.append(label(cue), detail, editButton(cue));","""    const identity = element('div', 'previewIdentity');
    identity.append(label(cue), element('span', 'id phone', cue.id));
    line.append(identity, detail, editButton(cue));""")
s=s.replace("$('caller').scrollTop = 0", "$('callContent').scrollTop = 0")
s=s.replace("""  returnTo = live ? 'liveCue' : document.activeElement.closest('#following') ? 'following' : 'rows';""", """  returnTo = live ? 'liveCue' : document.activeElement.closest('#following') ? 'following' : 'rows';""")
s=s.replace("() => openEditor(cue, live)", "() => openEditor(cue, b)")
s=s.replace("function openEditor(cue, live)", "function openEditor(cue, opener)").replace("  returnTo = live ? 'liveCue' : document.activeElement.closest('#following') ? 'following' : 'rows';","  returnTo = opener.closest('#liveCue, #following, #rows').id;")
s=s.replace("  } else if (returnTo === 'rows') $('query').focus();", """  } else if (returnTo === 'rows') $('query').focus();
  else $('go').focus({preventScroll:true});""")
p.write_text(s)
p=Path('site/desk.css')
s=p.read_text().replace('#caller { background:', '#callContent { display: contents; }\n#following { order: 1; }\n#caller { background:')
s=s.replace('  #caller { overflow-y: auto; }','''  #callContent { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: auto; }
  .controls { flex: none; background: #12171d; border-top: 1px solid var(--rim); }
  #goCue { padding-left: 10px; border-left: 1px solid #439b78; font-size: 18px; letter-spacing: 0; }
  #goCue:empty { display: none !important; }
  .previewIdentity { display: grid; gap: 3px; }
  .previewIdentity .id { font-size: 12px; }
  .preview .edit { justify-self: end; }
  .previewText { min-width: 0; }
  .live { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 7px 10px;
    grid-template-rows: auto auto auto; align-items: center; align-content: start; }
  .liveTop, .current { display: contents; }
  .liveTop .place { grid-column: 2; grid-row: 1; }
  .liveTop h2 { grid-area: 1 / 1; }
  .current .cueName { grid-area: 2 / 1 / 3 / 3; }
  .current .currentMeta { grid-area: 1 / 3; display: flex; align-items: center; justify-content: end;
    flex-wrap: wrap; gap: 3px 9px; padding: 0; border: none; max-width: 40vw; }
  .currentMeta .already { font-weight: 600; }
  .liveTop .edit { grid-area: 2 / 3; min-height: 44px; }
  .details, .end { grid-column: 1 / -1; }
  .details { margin-top: 8px; }
  .live .cueName, .preview .cueName, .currentMeta .id, .previewIdentity .id,
  #undo small, #goCue { white-space: normal; overflow-wrap: anywhere; }
  .controls button { padding-inline: 8px; height: auto; }
  #undo small { line-height: 1.15; }''')
s=s.replace('  .live { flex: 1 0 auto; padding: 11px var(--pad) 8px;', '  .live { flex: 1 0 auto; padding: 16px var(--pad) 12px;')
s=s.replace('  .details dt, .following h3 { font-size: 11px; }', '  .details dt, .following h3 { font-size: 12px; }')
s=s.replace('padding: 10px var(--pad) 18px; gap: 10px;', 'padding: 12px var(--pad) max(14px, env(safe-area-inset-bottom)); gap: 10px;')
s=s.replace('  .controls button { min-height: 60px; height: clamp(60px, 10vh, 78px); }','  .controls button { min-height: clamp(60px, 10vh, 78px); }')
s=s.replace('  .preview .cueName { font-size: 15px; }','  .preview .cueName { font-size: 15px; }')
s=s.replace('  .preview { grid-template-columns: 69px minmax(0,1fr) 44px; }','''  .preview { grid-template-columns: 72px minmax(0,1fr) 44px; }
  #goCue { font-size: 15px; padding-left: 8px; }
  #go { gap: 7px; font-size: 26px; }
  #go svg { width: 21px; }
  .current .cueName { font-size: 36px; }
  .live { column-gap: 7px; }''')
s=s.replace('  .live { padding-block: 6px 0; }','  .live { padding-block: 9px 6px; row-gap: 5px; }')
s=s.replace('  .details { gap: 2px; }','  .details { gap: 2px; margin: 0; }')
s=s.replace('  .controls { padding-block: 8px 12px; }','  .controls { padding: 7px 12px max(9px, env(safe-area-inset-bottom)); }')
s=s.replace('  .controls button { height: 55px; min-height: 55px; }','  .controls button { min-height: 56px; }')
s=s.replace('  .following { padding-block: 10px 6px; min-height: 102px; }\n  .preview + .preview { display: none; }','  .following { padding-block: 8px 1px; min-height: 0; }')
s=s.replace('  .preview { padding-block: 5px; }','  .preview { padding-block: 4px; }')
p.write_text(s)
