from pathlib import Path
import re
root=Path('site')
src=(root/'source/index.html').read_text()
graph=Path('input/dependencies.dot').read_text()
example=re.search(r'<pre id="editor">(.*?)</pre>',src,re.S)[1]
controls=re.search(r'<label id="engine">(.*?)<label>\s*<input type="button"',src,re.S)[1]
engine,formats=controls.split('<label id="format">')
engine=engine.replace('Engine:', '<span>Engine</span>').replace('<select>', '<select aria-label="Layout engine" title="Layout engine">')
formats=formats.replace('Format:', 'Format').replace('<select>', '<select aria-label="Format">').replace('Show raw output','Raw SVG').replace('target="_blank"', 'download')
head=src[:src.index('<body>')].replace('lang="utf-8"','lang="en"').replace('</head>', '''  <meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">
  <link rel="stylesheet" href="review.css">
  <link rel="icon" href="mark.svg">
</head>''')
scripts=src[src.index('  <script src="ace/ace.js"'):].replace('  <script src="main.js"', '  <script src="review.js"></script>\n  <script src="main.js"')
body='''<body>
  <header id="options">
    <a id="brand" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" rel="noopener" title="GraphvizOnline on GitHub"><img src="mark.svg" width="27" height="27" alt="">GraphvizOnline</a>
    <nav id="views" aria-label="Workspace">
      <button id="diagram" data-view="diagram">Diagram</button>
      <button id="split" data-view="split">Split</button>
      <button id="toggle-btn" data-view="dot">DOT</button>
    </nav>
    <label id="engine">''' + engine.strip() + '''
    <div id="desktop-exports">
      <div id="exports">
        <label id="format">''' + formats.strip() + '''
      </div>
    </div>
    <div class="actions">
      <button id="save" class="standard save-review"><svg viewBox="0 0 24 24"><path d="M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6"/></svg>Save review</button>
      <button id="share" class="primary">Share</button>
      <button id="more" class="icon" title="More options" aria-label="More options" aria-haspopup="dialog">
        <svg viewBox="0 0 24 24"><path stroke-width="3.5" d="M5 12h.1M12 12h.1M19 12h.1"/></svg>
      </button>
    </div>
  </header>
  <main id="workspace">
    <section id="editor-pane" aria-label="DOT editor">
      <div id="editor-tools">
        <span id="filename">review.dot</span>
        <button class="icon" id="undo" title="Undo" aria-label="Undo"><svg viewBox="0 0 24 24"><path d="m9 5-5 5 5 5M4 10h10a6 6 0 0 1 6 6v3"/></svg></button>
        <button class="icon" id="redo" title="Redo" aria-label="Redo"><svg viewBox="0 0 24 24"><path d="m15 5 5 5-5 5M20 10H10a6 6 0 0 0-6 6v3"/></svg></button>
        <button class="icon" id="search" title="Find in DOT" aria-label="Find in DOT"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg></button>
        <button class="icon" id="settings" title="Editor settings" aria-label="Editor settings"><svg viewBox="0 0 24 24"><path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="17" r="2.5"/></svg></button>
      </div>
      <pre id="editor">''' + graph + '''</pre>
      <div id="source-error" role="status" hidden></div>
    </section>
    <div id="splitter" role="separator" aria-label="Editor width" aria-orientation="vertical" tabindex="0" title="Drag to resize or double-click to reset"></div>
    <section id="review-pane" aria-label="Graph review">
      <div id="canvas">
        <div id="graph-tools">
          <span id="graph-stats"></span>
          <div id="zoom">
            <button class="icon" id="zoom-out" title="Zoom out" aria-label="Zoom out"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
            <button class="icon" id="fit" title="Fit graph" aria-label="Fit graph"><svg viewBox="0 0 24 24"><path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><rect x="8" y="9" width="8" height="6" rx="1"/></svg></button>
            <button class="icon" id="zoom-in" title="Zoom in" aria-label="Zoom in"><svg viewBox="0 0 24 24"><path d="M5 12h14m-7 7V5"/></svg></button>
          </div>
          <button id="return-graph" class="standard" hidden>Show diagram</button>
        </div>
        <div id="review">
          <div id="error" role="alert"></div>
        </div>
      </div>
      <section id="inspector" aria-label="Node review" hidden>
        <div class="node-head">
          <div class="node-choice">
            <strong id="node-title"></strong><code id="node-id"></code>
            <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
            <select id="node-list" aria-label="Selected node"></select>
          </div>
          <button id="fold" class="icon" aria-label="Collapse node review" title="Collapse node review" aria-expanded="true"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
        </div>
        <div class="connections" id="incoming">
          <h2>Incoming <span></span></h2><ul></ul>
        </div>
        <div class="connections" id="outgoing">
          <h2>Outgoing <span></span></h2><ul></ul>
        </div>
        <div id="notes">
          <div><label for="note">Node note</label><span id="note-status" aria-live="polite"></span></div>
          <textarea id="note" placeholder="Add a note…"></textarea>
        </div>
      </section>
    </section>
  </main>
  <div id="status" role="status"></div>
  <dialog id="share-dialog" aria-labelledby="share-title">
    <header><h2 id="share-title">Share review</h2><button class="icon close" aria-label="Close">×</button></header>
    <p>The link includes your DOT, notes, layout engine and selected node.</p>
    <label for="shareurl">Review link</label>
    <div class="copy"><input id="shareurl" type="url" readonly><button class="primary" id="copy">Copy link</button></div>
    <button class="standard save-review">Save review as JSON</button>
  </dialog>
  <dialog id="files" aria-labelledby="files-title">
    <header><h2 id="files-title">Graph &amp; review</h2><button class="icon close" aria-label="Close">×</button></header>
    <div class="file-commands">
      <button class="standard" id="open">Open review or DOT file</button>
      <input hidden type="file" id="file" accept=".json,.dot,.gv,.txt,application/json">
      <button class="standard save-review">Save review as JSON</button>
    </div>
    <p id="file-error" role="alert" hidden></p>
    <section id="mobile-exports"><h3>Output</h3></section>
    <h3>Examples</h3>
    <div class="file-commands">
      <button class="example" id="dependencies">Dependencies</button>
      <button class="example" id="original">Original Graphviz example</button>
    </div>
    <a href="https://github.com/dreampuf/GraphvizOnline" id="github-link" target="_blank" rel="noopener">GraphvizOnline on GitHub</a>
  </dialog>
  <template id="original-source">''' + example + '''</template>
''' 
(root/'index.html').write_text(head+body+scripts)
