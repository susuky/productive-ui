from pathlib import Path
from html import escape
from re import sub
p=Path('site/index.html')
s=Path('input/product/index.html').read_text().replace('lang="utf-8"','lang="en"').replace('<title>', '''<meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">
  <link rel="icon" href="data:,">
  <title>''')
s=s.replace('</head>', '  <link rel="stylesheet" href="workspace.css">\n</head>')
dot=escape(Path('input/exhibit.dot').read_text())
s=s[:s.index('<body>')] + '''<body>
  <header id="options">
    <div class="brand"><svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 7 21 14 7 21V7Z"/><circle cx="7" cy="7" r="4" fill="white"/><circle cx="7" cy="21" r="4" fill="white"/><circle cx="21" cy="14" r="4" fill="currentColor"/></svg>Graphviz <span>Online</span></div>
    <div id="editor-toggle"><button id="toggle-btn" title="Toggle DOT editor" aria-label="Toggle DOT editor"><svg viewBox="0 0 24 24"><path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 3l-4 18"/></svg><span>Editor</span></button></div>
    ''' + s[s.index('<label id="engine">'):s.index('      <label>\n        <a href="#"')].replace('Engine:', '<span>Engine</span>').replace('Format:', '<span>Format</span>').replace('Show raw output','Raw').replace('<select>', '<select aria-label="Engine">',1).replace('<select>', '<select aria-label="Format">',1) + '''
    <a id="download" title="Download graph" aria-label="Download graph"><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg><span>Download</span></a>
    <button id="share" class="primary"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8 11 7-5M8 13l7 5"/></svg>Share</button>
    <a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" aria-label="Graphviz Online on GitHub"></a>
  </header>
  <div id="editor-pane">
    <div class="editor-bar"><strong id="filename">exhibit.dot</strong><span id="state">Rendering…</span><button id="closeCode">Graph →</button></div>
    <pre id="editor">''' + dot + '''</pre>
    <div id="sourceError" role="alert" hidden></div>
  </div>
  <div id="splitter"></div>
  <main id="review-pane">
    <section id="canvas">
      <div id="chartHead"><span id="count"></span><div id="zoom">
        <button id="minus" aria-label="Zoom out">−</button><button id="fit" title="Fit graph" aria-label="Fit graph"><svg viewBox="0 0 24 24"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button><button id="plus" aria-label="Zoom in">+</button>
      </div></div>
      <div id="review"><div id="error" role="alert"></div></div>
    </section>
    <section id="inspector" aria-label="Graph notes">
      <nav><button id="nodes">Nodes</button><button id="notes">Notes <small id="noteCount">0</small></button>
        <input id="search" type="search" aria-label="Find by label, ID or note" placeholder="Find by label or ID">
        <button id="back" title="Previous node" aria-label="Previous node" hidden>←</button>
        <button id="close" title="Clear selection" aria-label="Clear selection" hidden>×</button>
      </nav>
      <div id="list"></div>
      <div id="detail" hidden>
        <div class="heading"><div id="identity"></div><select id="depth" aria-label="Trace distance"><option value="1">Direct</option><option value="2">2 hops</option><option value="all">All paths</option></select></div>
        <div id="parts"><section id="connections"></section><section id="annotation">
          <div><label for="note">Node note</label><span id="saved" role="status"></span><button id="deleteNote" hidden>Delete</button></div>
          <textarea id="note" placeholder="Add a note…" rows="3"></textarea>
        </section></div>
      </div>
    </section>
  </main>
  <dialog id="transfer"><form method="dialog"><strong>Share graph</strong><button aria-label="Close">×</button></form>
    <p id="summary"></p>
    <div class="pair"><input id="shareurl" aria-label="Share URL" readonly><button id="copy" class="primary">Copy link</button></div>
    <div class="pair"><button id="export">Export workspace</button><button id="import">Import workspace</button><input id="file" type="file" accept=".json,application/json" hidden></div>
    <div class="pair plain"><button id="dotLink">Copy DOT-only link</button><button id="dotFile">Download DOT</button></div>
    <output id="sharing" role="status"></output>
  </dialog>
  <div id="status" role="status"></div>
  ''' + s[s.index('<script src="ace/'):]
s=s.replace('<script src="main.js"','<script src="notes.js"></script>\n  <script src="main.js"')
p.write_text(s)
