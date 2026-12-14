from pathlib import Path
p=Path('site/index.html')
s=p.read_text().replace('<strong>DOT source</strong>','<strong>DOT source</strong><button id="locate" hidden></button>')
s=s.replace('<div class="brand">','<button class="brand" id="about" aria-label="About GraphvizOnline">').replace('Online</span></span></div>', 'Online</span></span></button>')
s=s.replace('<div id="status" role="status"></div>', '''<dialog id="about-dialog">
  <div class="bar"><h1>GraphvizOnline</h1><button class="square close" aria-label="Close"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button></div>
  <p>Original project by Dreampuf</p>
  <code id="github-link">https://github.com/dreampuf/GraphvizOnline</code>
  <p><a href="LICENSE" download>BSD 3-Clause license</a> · <a href="upstream/UPSTREAM.md" download>Third-party notices</a></p>
</dialog>
<div id="status" role="status"></div>''')
p.write_text(s)
p=Path('site/main.js')
s=p.read_text()
s=s[:s.index('(function adjustGithub')] + s[s.index('(function (document) {'):]
s=s.replace("  const toggleBtn = document.getElementById('toggle-btn');\n","")
s=s.replace('    worker = null,\n','').replace('    showError = null,\n','')
s=s.replace('updateState, renderGraph, show_error,','updateState, renderGraph,')
s=s.replace('show_status, copyToClipboard, panZoom:', 'show_status, panZoom:')
s=s[:s.index('  function copyToClipboard')] + s[s.index('  const vizReady'):]
s=s.replace('review.bind(graph, source);','review.bind(graph);')
s=s.replace('    if (panZoom) {','    if (panZoom) {')
s=s.replace('  if (metadata) review.restore(metadata);', '''  if (metadata) {
    try {
      review.restore(metadata);
    } catch {
      show_status('The review data in this link is unreadable.', 4500);
    }
  }''')
s=s.replace("return (gutterPad + row).slice(-gutterChars);","return (gutterPad + (row + 1)).slice(-gutterChars);")
s=s.replace("    errorEl.appendChild(document.createTextNode(message));","    errorEl.appendChild(document.createTextNode(message + (reviewer.childElementCount ? ' · Showing previous output' : '')));")
s=s.replace("    const { width, height } = panZoom.getSizes();", "    const { width, height } = panZoom.getSizes();")
p.write_text(s)
p=Path('site/review.js')
s=p.read_text().replace('renderGraph, show_status, copyToClipboard, panZoom','renderGraph, show_status, panZoom')
s=s.replace("  const $ = id => document.getElementById(id);", """  const ui = new Map([...document.querySelectorAll('[id]')].map(el => [el.id, el]));
  const $ = id => ui.get(id);""")
s=s.replace("    if (show) editor.resize(true);","    if (show) editor.resize(true);")
s=s.replace("    $('selected').textContent = current?.label || 'Select a node';", """    $('selected').textContent = current?.label || 'Select a node';
    $('locate').hidden = !current;
    $('locate').textContent = selected || '""';
    $('locate').title = 'Find ' + selected + ' in DOT';""")
s=s.replace("    $('toggle-btn').onclick = () =>", """    $('about').onclick = () => $('about-dialog').showModal();
    $('locate').onclick = () => {
      editor.focus();
      editor.find(selected || '""', {caseSensitive:true, wrap:true, regExp:false, wholeWord:false});
    };
    $('review').addEventListener('click', e => {
      if (e.target.closest('a')?.hasAttribute('href') || e.target.closest('a')?.hasAttribute('xlink:href')) e.preventDefault();
    });
    $('toggle-btn').onclick = () =>""")
s=s.replace("      if (e.key === 'Escape' && root.classList.contains('menu-open')) {","""      if (e.key === 'Escape' && !e.defaultPrevented && e.target.matches('.ace_text-input')) {
        if (compact.matches) $('diagram-btn').focus();
        else (nodes.get(selected)?.el || $('choose')).focus();
      }
      if (e.key === 'Escape' && root.classList.contains('menu-open')) {""")
s=s.replace("    if (!nodes.has(selected)) selected = nodes.keys().next().value ?? null;", """    if (!nodes.has(selected)) selected = nodes.keys().next().value ?? null;""")
s=s.replace("    $('note-status').textContent = notes.has(selected) ? 'In review' : '';","    $('note-status').textContent = notes.has(selected) ? 'Added to review' : '';")
s=s.replace("    $('review').classList.toggle('diagram', screen);","    $('review').classList.toggle('diagram', screen);")
s=s.replace('        if (e.target === dialog && !dialog.matches(\':hover\')) dialog.close();',"""        const bounds = dialog.getBoundingClientRect();
        if (e.target === dialog && (e.clientX < bounds.left || e.clientX > bounds.right ||
            e.clientY < bounds.top || e.clientY > bounds.bottom)) dialog.close();""")
p.write_text(s)
p=Path('site/style.css')
s=p.read_text().replace('#ace_settingsmenu .ace_closeButton', 'body .ace_closeButton')
s=s.replace('width:30px;height:30px;top:-4px;right:0;', 'width:34px;height:34px;top:4px;right:8px;cursor:pointer;')
s=s.replace('#ace_settingsmenu {max-width:100vw; font-size:13px}', '#ace_settingsmenu {max-width:100vw; font-size:13px; padding-top:44px}')
s+="""
.brand {padding:0}
.brand:hover {background:transparent}
#github-link {user-select:all}
#editor-pane .bar {gap:8px}
#editor-pane .bar strong {white-space:nowrap}
#locate {background:#2b4659;color:#b9f4e2;display:block;overflow:hidden;text-overflow:ellipsis;min-width:0;font:13px ui-monospace,monospace;min-height:30px}
#locate:hover {background:#39576c}
#editor.ace-twilight .ace_variable, #editor.ace-twilight .ace_support {color:#adc7ec}
@media(max-width:1050px) {
  #editor-pane .bar:has(#locate:not([hidden])) strong {display:none}
}
@media(max-width:780px) {
  #locate {min-height:36px}
  #editor .ace_search_form {max-width:calc(100% - 20px)}
}
"""
p.write_text(s)
p=Path('output/test.cjs')
s=p.read_text().replace("  if(phone)await hit('[data-command=showSettingsMenu]');", """  await p.waitForFunction(()=>document.activeElement.classList.contains('ace_text-input'));
  if(phone)await hit('[data-command=showSettingsMenu]');""")
p.write_text(s)
