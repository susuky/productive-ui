from pathlib import Path
from html import escape
import re
def icon(path, extra=''):
 return '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/>'+extra+'</svg>'
def tool(name,id,path,text=''):
 return '<button title="'+name+'" aria-label="'+name+'" id="'+id+'">'+icon(path)+text+'</button>'
h=Path('input/product/index.html').read_text()
original=h.split('<pre id="editor">')[1].split('</pre>')[0]
sample=Path('input/dependencies.dot').read_text()
settings=h[h.index('<label id="engine"'):h.index('<label>\n        <a href')]
settings=settings.replace('Engine:', 'Engine').replace('Format:', 'Format').replace('Show raw output','Raw SVG').replace('<select>','<select aria-label="Engine">',1).replace('<select>','<select aria-label="Format">')
head=h.split('<body>')[0].replace('lang="utf-8"', 'lang="en"').replace('<title>', '<meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">\n  <link rel="icon" href="mark.svg">\n  <title>').replace('</head>', '  <link rel="stylesheet" href="workspace.css">\n</head>')
js=h[h.index('<script src="ace/ace.js"'):].replace('<script src="main.js"', '<script src="ace/ext-settings_menu.js"></script>\n  <script src="review.js"></script>\n  <script src="main.js"')
logo='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none"><rect width="36" height="36" rx="10" fill="#5547d9"/><path d="M8 18L18 8L28 18L18 28L8 18M18 8V28" stroke="#e7e6ff" stroke-width="2"/><g fill="white"><circle cx="18" cy="8" r="3.8"/><circle cx="18" cy="28" r="3.8"/><circle cx="8" cy="18" r="3.8"/></g><circle cx="28" cy="18" r="4" fill="#83f4db"/></svg>'''
Path('site/mark.svg').write_text(logo)
body=f'''<body>
<header id="top">
  <div class="brand"><img src="mark.svg" width="32" height="32" alt=""><span>Graphviz<b>Online</b></span></div>
  <nav aria-label="Workspace" id="views">
    <button id="diagram-btn" data-view="diagram">{icon('M8 6h8v5H8zM3 15h7v5H3zM14 15h7v5h-7zM12 11v2H6v2m6-2h6v2')}Diagram</button>
    <button id="toggle-btn" data-view="split">{icon('M3 4h18v16H3zM11 4v16')}Split</button>
    <button id="dot-btn" data-view="dot">{icon('M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16')}DOT</button>
  </nav>
  <div class="space"></div>
  <div id="options">{settings}
    <a href="#" id="download">{icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}Download</a>
  </div>
  <button id="share" class="primary" title="Save or share review">{icon('M12 15V3M7 8l5-5 5 5M5 12H3v9h18v-9h-2')}Share</button>
  <button id="tools" aria-expanded="false" aria-controls="menu" title="Graph options, downloads and examples" aria-label="More options">{icon('M5 12h.1M12 12h.1M19 12h.1','<path stroke-width="3.8" d="M5 12h.1M12 12h.1M19 12h.1"/>')}</button>
  <div id="menu" hidden>
    <div id="small-options"></div>
    <button id="open-review">Open review file…</button>
    <button id="save-review">Save review file</button>
    <hr>
    <a id="dependency-example">Dependency example</a>
    <a id="original-example">Original example</a>
    <hr>
    <a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" rel="noopener">GraphvizOnline on GitHub ↗</a>
  </div>
</header>
<main>
  <section id="editor-pane" aria-label="DOT editor">
    <div id="editor-tools">
      <strong>{icon('M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16')}DOT</strong>
      <div class="space"></div>
      {tool('Undo','undo','M4 11h10a6 6 0 1 1 0 12h-3M9 6l-5 5 5 5')}
      {tool('Redo','redo','M20 11H10a6 6 0 1 0 0 12h3M15 6l5 5-5 5')}
      {tool('Find','find','M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0M15 15l6 6')}
      {tool('Editor settings','settings','M3 6h4m4 0h10M3 18h10m4 0h4M3 12h10m4 0h4M7 4h4v4H7zM13 10h4v4h-4zM13 16h4v4h-4z')}
    </div>
    <pre id="editor">{escape(sample)}</pre>
    <div id="editor-error" role="alert" hidden></div>
  </section>
  <div id="splitter" role="separator" aria-orientation="vertical" aria-label="Resize editor" tabindex="0"></div>
  <section id="review-pane" aria-label="Graph review">
    <div id="review">
      <div id="error" role="alert"></div>
      <div id="canvas-tools" hidden>
        <span id="graph-name"></span><span id="stats"></span>
        <div class="space"></div>
        <div id="zoom">
          {tool('Zoom out','zoom-out','M5 12h14')}
          <button id="fit" title="Fit graph to view">{icon('M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5')}Fit</button>
          {tool('Zoom in','zoom-in','M5 12h14M12 5v14')}
        </div>
      </div>
    </div>
    <aside id="inspector" aria-label="Node review" hidden>
      <div class="node-bar">
        <label id="pick" title="Select a node">
          <strong id="selected-label"></strong><code id="selected-id"></code>
          {icon('M6 9l6 6 6-6')}<select aria-label="Select node" id="node-list"></select>
        </label>
        <div class="space"></div>
        {tool('Previous node','prev','M15 6l-6 6 6 6')}
        {tool('Next node','next','M9 6l6 6-6 6')}
      </div>
      <section class="direction incoming"><h2>{icon('M4 5l14 14M8 19h10V9')}Incoming <span id="in-count"></span></h2><div id="in-list"></div></section>
      <section class="direction outgoing"><h2>{icon('M4 19L18 5M8 5h10v10')}Outgoing <span id="out-count"></span></h2><div id="out-list"></div></section>
      <section id="writing">
        <h2><label for="note">{icon('M15 5l4 4M4 16l13-13 4 4-13 13-5 1zM13 21h8')}Note</label><span id="saved" role="status"></span></h2>
        <textarea rows="3" id="note" placeholder="Add a note for this node…" dir="auto"></textarea>
      </section>
    </aside>
  </section>
</main>
<div id="status" aria-live="polite"></div>
<dialog id="transfer" aria-labelledby="transfer-title">
  <form method="dialog"><button aria-label="Close" title="Close">{icon('M6 6l12 12M6 18 18 6')}</button></form>
  <h1 id="transfer-title">Save or share review</h1>
  <p id="summary"></p>
  <label for="shareurl">Review link</label>
  <div class="copy-row"><input type="text" id="shareurl" readonly><button class="primary" id="copy" autofocus>Copy link</button></div>
  <p>Open this link on another device to continue. Copy a new link after edits.</p>
  <hr>
  <div class="files"><button id="download-review">Save review file</button><button id="import">Open review file</button></div>
  <p id="transfer-msg" role="status"></p>
</dialog>
<input type="file" accept=".json,application/json" id="file" hidden>
<template id="original">{escape(original)}</template>
  {js}'''
Path('site/index.html').write_text(head+body)
