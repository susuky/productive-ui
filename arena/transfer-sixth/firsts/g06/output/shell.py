from pathlib import Path
src=Path('input/product/index.html').read_text()
example=src.split('<pre id="editor">')[1].split('</pre>')[0]
deps=Path("input/dependencies.dot").read_text()
Path('site/original.html').write_text(src)
engine=src[src.index('<label id="engine"'):src.index('<label id="raw"')].replace("Engine:","<span>Engine</span>").replace("Format:","<span>Format</span>").replace('<select>','<select aria-label="Engine">',1).replace('<select>','<select aria-label="Format">')
scripts=src[src.index('<script src="ace/ace.js"'):src.index('<script src="main.js"')]
html="""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<title>GraphvizOnline · Graph review</title>
<link rel="stylesheet" href="review.css">
</head>
<body>
<header id="top">
 <button id="menu" title="File and examples" aria-label="File and examples" aria-haspopup="dialog">
  <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M6 14 14 5 23 14 14 23Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="14" r="4.2"/><circle cx="14" cy="5" r="4.2"/><circle cx="23" cy="14" r="4.2"/><circle cx="14" cy="23" r="4.2"/></svg>
  <strong>Graphviz<span>Online</span></strong><i data-icon="down"></i>
 </button>
 <nav id="views" aria-label="Workspace view">
  <button data-view="dot"><i data-icon="code"></i>DOT</button>
  <button data-view="split"><i data-icon="split"></i>Split</button>
  <button data-view="diagram" id="toggle-btn"><i data-icon="graph"></i>Diagram</button>
 </nav>
 <div id="actions">
  <button id="open" title="Open review" aria-label="Open review"><i data-icon="open"></i><span>Open</span></button>
  <button id="save" title="Save review file" aria-label="Save review"><i data-icon="save"></i><span>Save review</span></button>
  <button id="share" aria-label="Share" title="Share review" class="primary" aria-haspopup="dialog"><i data-icon="share"></i><span>Share</span></button>
 </div>
</header>
<main>
<section id="editor-pane" aria-label="DOT source">
 <div id="editor-tools">
  <b><i data-icon="code"></i><span id="filename">dependencies.dot</span></b>
  <button id="undo" title="Undo (Ctrl+Z)" aria-label="Undo"><i data-icon="undo"></i></button>
  <button id="redo" title="Redo" aria-label="Redo"><i data-icon="redo"></i></button>
  <button id="find" title="Find (Ctrl+F)" aria-label="Find"><i data-icon="search"></i></button>
  <button id="settings" title="Editor settings" aria-label="Editor settings"><i data-icon="settings"></i></button>
 </div>
 <pre id="editor">"""+deps+"""</pre>
</section>
<div id="splitter" role="separator" aria-label="Resize editor" aria-orientation="vertical" tabindex="0" aria-valuemin="20" aria-valuemax="75" aria-valuenow="37"></div>
<section id="review-pane" aria-label="Graph">
 <div id="options">
  """+engine+"""
  <label id="raw"><input type="checkbox"> <span>Raw<span> output</span></span></label>
  <a id="download" aria-label="Download" title="Download output"><i data-icon="download"></i><span>Download</span></a>
 </div>
 <div id="workspace">
  <div id="review"></div>
  <div id="error" role="alert" hidden><span></span><button id="fix">Edit DOT</button></div>
  <div id="canvas-tools">
   <span id="count"></span>
   <div id="zoom">
    <button aria-label="Zoom out" title="Zoom out" id="zoom-out"><i data-icon="minus"></i></button>
    <button aria-label="Fit graph" title="Fit graph" id="fit"><i data-icon="fit"></i></button>
    <button aria-label="Zoom in" title="Zoom in" id="zoom-in"><i data-icon="plus"></i></button>
   </div>
  </div>
 </div>
 <section id="inspector" aria-label="Node review" hidden>
  <div id="identity">
   <label id="picker">
    <i data-icon="node"></i>
    <strong id="name"></strong><code id="identity-id"></code><i data-icon="down"></i>
    <select id="nodes" aria-label="Selected node"></select>
   </label>
   <div class="arrows">
    <button id="prev" title="Previous node" aria-label="Previous node"><i data-icon="left"></i></button>
    <button id="next" title="Next node" aria-label="Next node"><i data-icon="right"></i></button>
   </div>
  </div>
  <div id="connections">
   <div id="incoming"><h2><i data-icon="in"></i><span>Incoming</span><b></b></h2><div></div></div>
   <div id="outgoing"><h2><i data-icon="out"></i><span>Outgoing</span><b></b></h2><div></div></div>
  </div>
  <div id="annotation">
   <div><label for="note"><i data-icon="note"></i>Node note</label><small id="saved" role="status"></small></div>
   <textarea id="note" rows="3" placeholder="Add a note…" dir="auto"></textarea>
  </div>
 </section>
</section>
</main>
<dialog id="files" aria-labelledby="files-title">
 <form method="dialog"><h2 id="files-title">GraphvizOnline</h2><button aria-label="Close"><i data-icon="close"></i></button></form>
 <button id="file-open"><i data-icon="open"></i>Open review file</button>
 <button id="file-save"><i data-icon="save"></i>Save review file</button>
 <hr>
 <h3>Examples</h3>
 <button data-source="dependencies"><i data-icon="graph"></i>Dependencies</button>
 <button data-source="original"><i data-icon="graph"></i>Original example</button>
 <hr>
 <a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" rel="noopener">GraphvizOnline on GitHub <i data-icon="out"></i></a>
</dialog>
<dialog id="sharing" aria-labelledby="share-title">
 <form method="dialog"><h2 id="share-title">Share review</h2><button aria-label="Close"><i data-icon="close"></i></button></form>
 <p id="summary"></p>
 <label for="shareurl">Review link</label>
 <input type="url" id="shareurl" readonly>
 <footer><button id="save-copy"><i data-icon="save"></i>Save file</button><button id="copy" class="primary"><i data-icon="link"></i>Copy link</button></footer>
 <p role="status" id="copied"></p>
</dialog>
<input type="file" accept=".json,.dot,.gv" id="load" hidden>
<div role="status" id="status"></div>
<template id="dependencies">"""+deps+"""</template>
<template id="original">"""+example+"""</template>
"""+scripts+"""
<script src="ace/ext-searchbox.js"></script>
<script src="ace/ext-settings_menu.js"></script>
<script src="review.js"></script>
</body>
</html>
"""
Path('site/index.html').write_text(html)
