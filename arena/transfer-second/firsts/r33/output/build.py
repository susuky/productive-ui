from pathlib import Path
import html
src=Path('input/product')
site=Path('site')
read=lambda name:(src/name).read_text()
doc=read('index.html')
def between(s,a,b):
 return s[s.index(a):s.index(b,s.index(a))]
icons={
 'editor':'M3 4h18v16H3z M10 4v16M6 8h1m-1 4h1',
 'open':'M2 19V5h7l3 3h9v3M2 19l3-8h17l-3 8z',
 'share':'M9 12h6M9 7H7a5 5 0 0 0 0 10h2m6 0h2a5 5 0 0 0 0-10h-2',
 'download':'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 'notes':'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8m-8 4h5',
 'close':'M6 6l12 12M6 18 18 6','back':'M15 5l-7 7 7 7','next':'M9 5l7 7-7 7',
 'focus':'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M3 12h4m10 0h4M12 3v4m0 10v4M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 'fit':'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 9h6v6H9z',
 'out':'M5 12h14m-6-6 6 6-6 6', 'in':'M19 12H5m6-6-6 6 6 6',
 'trash':'M4 6h16m-14 0 1 15h10l1-15M10 3h4M10 9v8m4-8v8',
 'minus':'M5 12h14','plus':'M5 12h14m-7-7v14',
 'undo':'M3 5v7h7m-7 0 4-4a8 8 0 1 1 0 11',
}
def icon(key):
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>'
doc=doc[:doc.index('<body>')].replace('lang="utf-8"','lang="en"').replace('<title>', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>')+'''
<body>
<header>
 <div id="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 16 17 6l10 10-10 10z" fill="none" stroke="#108778" stroke-width="3"/><circle cx="6" cy="16" r="5"/><circle cx="17" cy="6" r="5"/><circle cx="17" cy="26" r="5"/><circle cx="26" cy="16" r="5" fill="#12a292"/></svg>Graphviz<span>Online</span></div>
 <button id="toggle-btn" title="Show or hide DOT editor" aria-label="Toggle editor" aria-controls="editor-pane">@editor Editor</button>
 <div id="options">
 '''+between(doc,'<label id="engine">','<label id="raw"').replace('Engine:', '<span>Engine</span>').replace('Format:', '<span>Format</span>').replace('<select>','<select aria-label="Engine">',1).replace('<select>','<select aria-label="Format">',1)+'''
 <label id="raw" title="Show raw SVG output"><input type="checkbox" aria-label="Show raw output">Raw</label>
 <button id="open" title="Open DOT or a workspace" aria-label="Open file">@open<span>Open</span></button>
 <input id="upload" type="file" accept=".dot,.gv,.json,.txt" hidden>
 <a href="#" id="download" title="Download graph" aria-label="Download graph">@download<span>Download</span></a>
 <button id="share" class="primary">@share Share</button>
 <a id="github-link" title="Graphviz Online on GitHub" aria-label="GitHub" href="https://github.com/dreampuf/GraphvizOnline"></a>
 </div>
</header>
<main>
 <section id="editor-pane" aria-label="DOT editor">
  <div class="file"><strong>‹/›</strong><span id="filename">exhibit.dot</span><span id="status" role="status"></span></div>
  <pre id="editor">'''+html.escape(Path('input/exhibit.dot').read_text())+'''</pre>
 </section>
 <div id="splitter" title="Drag to resize · Double-click to reset"></div>
 <section id="review-pane" aria-label="Graph">
  <div id="canvas">
   <div id="review"><div id="error" role="alert"></div></div>
   <div id="zoom">
    <button id="focus" title="Center selected node" aria-label="Center selected node">@focus</button><button id="minus" title="Zoom out" aria-label="Zoom out">@minus</button><button id="fit" title="Fit graph" aria-label="Fit graph">@fit</button><button id="plus" title="Zoom in" aria-label="Zoom in">@plus</button>
   </div>
  </div>
  <div id="inspector">
   <div id="tools">
    <button id="back" title="Previous node" aria-label="Previous node">@back</button>
    <button id="next" title="Next node" aria-label="Next node">@next</button>
    <select id="node" aria-label="Select node"></select>
    <label id="depth"><input type="checkbox" id="all">All steps</label>
    <button id="notes" title="Browse all notes">@notes Notes <span id="count">0</span></button>
    <button id="clear" aria-label="Clear selection" title="Clear selection (Esc)">@close</button>
   </div>
   <div id="details">
    <section id="incoming"><button class="direction" aria-pressed="false" title="Highlight incoming connections">@in Incoming <span></span></button><div class="paths"></div></section>
    <section id="outgoing"><button class="direction" aria-pressed="false" title="Highlight outgoing connections">@out Outgoing <span></span></button><div class="paths"></div></section>
    <section id="memo">
     <div><label for="note">Note</label><code id="node-id"></code><span id="saved" role="status"></span><button id="delete" aria-label="Delete note" title="Delete note">@trash</button></div>
     <textarea id="note" placeholder="Add a note…" aria-label="Node note"></textarea>
    </section>
   </div>
  </div>
 </section>
</main>
<dialog id="notebook" aria-labelledby="notes-title">
 <div class="line"><h2 id="notes-title">All notes</h2><button class="close" aria-label="Close notes">@close</button></div>
 <div id="note-list"></div>
</dialog>
<dialog id="handoff" aria-labelledby="share-title">
 <div class="line"><h2 id="share-title">Share workspace</h2><button class="close" aria-label="Close share">@close</button></div>
 <p id="summary"></p>
 <label><input id="include" type="checkbox" checked>Include notes and reading position</label>
 <div class="line"><input aria-label="Share URL" id="shareurl" readonly><button id="copy" class="primary">@share Copy link</button></div>
 <div class="line export"><a id="bundle" download="workspace.json">@download Workspace (.json)</a><a id="dot" download="graph.dot">@download DOT file</a></div>
 <small>Open the JSON file with @open Open on another device.</small>
</dialog>
<dialog id="importer" aria-labelledby="import-title">
 <div class="line"><h2 id="import-title">Open file</h2><button class="close" aria-label="Close import">@close</button></div>
 <p id="preview"></p>
 <div class="line"><button class="close">Cancel</button><button class="primary" id="accept">Open workspace</button></div>
</dialog>
'''+doc[doc.index('  <script src="ace/'):]
for key in icons:doc=doc.replace('@'+key,icon(key))
(site/'index.html').write_text(doc)
css=between(read('style.css'),'#github-link {','#status {')
(site/'style.css').write_text(css+Path('output/layout.css').read_text())
js=read('main.js')
head=js[:js.index("  toggleBtn.addEventListener")].replace('resizeSVG({ throttle: 100 })','editor.resize()').replace('resizeSVG();','editor.resize();')
state=between(js,'  //http://stackoverflow','  function show_status').split('  // if the editor')[0]
image=between(js,'  function svgXmlToImage','  function copyShareURL')
touch=between(js,'        customEventsHandler: {','      });\n    } else if (formatEl.value == "png")')
gutter=between(js,'  (function initEditorStableWidth','  formatEl.addEventListener')
startup=between(js,'  Object.assign(GraphvizOnline,','  if (params.has(\'raw\'))')
gutter=gutter.replace('gutterPad + row','gutterPad + (row+1)')
app=Path('output/app.js').read_text()
(site/'main.js').write_text(head+state+image+gutter+app.replace('/*TOUCH*/',touch).replace('/*STARTUP*/',startup))

p=site/'main.js'
p.write_text(p.read_text().replace("engineEl.options.indexOf(engine)", "[...engineEl.options].findIndex(o=>o.value===engine)").replace("formatEl.options.indexOf(format)", "[...formatEl.options].findIndex(o=>o.value===format)"))
