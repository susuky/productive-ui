from pathlib import Path
source=Path("input/product")
site=Path("site")
src=(source/'index.html').read_text()
def snippet(a,b):return src[src.index(a):src.index(b,src.index(a))]
index='''<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">
  <title>Graphviz Online · Graph notes</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="style.css">
</head>
<body>
<header id="options">
 <a id="github-link" title="Graphviz Online on GitHub" href="https://github.com/dreampuf/GraphvizOnline" target="_blank">
 <svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 28 28"><path d="M7 9V19M7 16C7 11 20 16 20 9"/><circle cx="7" cy="6" r="3"/><circle cx="7" cy="22" r="3"/><circle cx="20" cy="6" r="3"/></svg>Graphviz</a>
 <button id="toggle-btn" title="Toggle DOT editor" aria-controls="editor-pane"><svg viewBox="0 0 24 24"><path d="M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16"/></svg><span>Editor</span></button>
''' + snippet('<label id="engine">','      <label id="raw"').replace("Engine:",'<span>Engine</span>').replace("Format:",'<span>Format</span>').replace('<select>','<select aria-label="Engine">',1).replace('<select>','<select aria-label="Format">') + '''
 <label id="raw" class="disabled" title="Show raw output"><input type="checkbox" aria-label="Show raw output" disabled> Raw<span>&nbsp;output</span></label>
 <div class="gap"></div>
 <a id="download" aria-label="Download output" title="Download output"><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg><span>Download</span></a>
 <button id="open-file" aria-label="Open workspace or DOT" title="Open workspace or DOT"><svg viewBox="0 0 24 24"><path d="M3 18V5h6l2 3h9v3M3 19l3-8h16l-3 8z"/></svg><span>Open</span></button>
 <button id="share" class="primary" aria-label="Share" title="Share or export workspace"><svg viewBox="0 0 24 24"><path d="M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2"/></svg><span>Share</span></button>
</header>
<main>
 <section id="editor-pane" aria-label="DOT source">
  <div class="filename"><b id="filename">exhibit.dot</b><span id="status" role="status"></span>
   <button id="save-dot" title="Save DOT file">Save DOT</button>
  </div>
  <pre id="editor">''' + Path('input/exhibit.dot').read_text() + '''</pre>
 </section>
 <div id="splitter" role="separator" aria-label="Resize editor" aria-orientation="vertical"></div>
 <section id="review-pane" aria-label="Graph">
  <div id="canvas">
   <div id="review"><div role="alert" id="error"></div></div>
   <div id="view-tools">
    <button id="minus" aria-label="Zoom out">−</button><button id="fit" title="Fit graph">Fit</button><button id="plus" aria-label="Zoom in">+</button>
   </div>
  </div>
  <section id="inspector" aria-label="Node inspector">
   <div id="browse">
    <div class="bar">
     <button id="nodes-tab" aria-pressed="true">Nodes <span id="total"></span></button>
     <button id="notes-tab" aria-pressed="false">Notes <span id="noted"></span></button>
     <input id="search" type="search" aria-label="Find a node by label or ID" placeholder="Find by name or ID">
    </div>
    <div id="results"></div>
   </div>
   <div id="selection" hidden>
    <div class="bar">
     <button id="back" aria-label="All nodes" title="All nodes"><svg viewBox="0 0 24 24"><path d="M11 5l-7 7 7 7M4 12h16"/></svg></button>
     <h2 id="current"></h2>
     <select id="depth" aria-label="Trace depth"><option value="1">Direct</option><option value="2">2 hops</option><option value="all">All paths</option></select>
     <button id="clear" aria-label="Clear selection" title="Clear selection">×</button>
    </div>
    <div class="details">
     <section class="relations">
      <div class="bar"><button id="incoming" aria-pressed="true">Incoming</button><button id="outgoing" aria-pressed="true">Outgoing</button><button id="both" aria-pressed="true">Both</button></div>
      <div id="neighbors"></div>
     </section>
     <section id="journal">
      <form id="compose"><label for="note">Notes <span id="note-count"></span></label><button id="cancel" type="button" hidden>Cancel</button><button type="submit" class="primary" disabled>Save note</button>
       <textarea rows="2" id="note" placeholder="Add a note…"></textarea></form>
      <div id="notes"></div>
     </section>
    </div>
   </div>
  </section>
 </section>
</main>
<dialog id="sharing">
 <div class="bar"><h2>Share graph</h2><button aria-label="Close" onclick="this.closest('dialog').close()">×</button></div>
 <label><input type="checkbox" id="include-notes" checked> Include notes and reading position</label>
 <div class="row"><input id="shareurl" aria-label="Share link" readonly><button class="primary" id="copy">Copy link</button></div>
 <hr>
 <strong>Workspace file</strong>
 <p>Move the DOT, notes and view to another device. Use Open to load the file.</p>
 <button id="export">Export workspace (.json)</button>
</dialog>
<dialog id="importing">
 <div class="bar"><h2>Open workspace</h2><button aria-label="Close" onclick="this.closest('dialog').close()">×</button></div>
 <p>Choose a workspace (.json) or a DOT file.</p>
 <input type="file" id="file" accept=".json,.dot,.gv,.txt">
 <p role="alert" id="problem"></p>
 <button class="primary" id="import" disabled>Open file</button>
</dialog>
<div id="toast" role="status"></div>
''' + src[src.index('  <script src="ace/'):]
(site/'index.html').write_text(index.replace('  <script src="main.js"', '  <script src="notes.js"></script>\n  <script src="main.js"'))
