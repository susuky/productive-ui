from pathlib import Path
import re,json
root=Path('site')
original=(root/'original.html').read_text()
sample=(Path('input')/'dependencies.dot').read_text()
attrs=lambda s:re.search('<label id="'+s+'".*?</label>',original,re.S)[0].replace('Engine:','<span>Engine</span>').replace('Format:', '<span>Format</span>').replace('<select>', '<select aria-label="'+s.capitalize()+'">')
scripts=original[original.index('  <script src="ace/ace.js"'):original.index('  <script src="main.js"')]
html='''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Graphviz Online</title>
<link rel="icon" href="mark.svg">
<link rel="stylesheet" href="review.css">
</head><body>
<header id="options">
  <div class="group" id="brand">
    <button id="open" aria-label="Open graph or review" title="Open graph or review" aria-expanded="false"><img src="mark.svg" alt="" width="28" height="28"><strong>Graphviz<span>Online</span></strong><i data-i="down"></i></button>
    <div class="popup" id="sources" hidden>
      <button id="upload"><i data-i="open"></i>Open review or DOT…</button>
      <input hidden type="file" id="file" accept=".json,.dot,.gv,.txt">
      <hr><b>Examples</b>
      <button id="dependencies">Dependency review</button>
      <button id="example">Original Graphviz example</button>
      <hr><a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" rel="noopener">GraphvizOnline on GitHub <i data-i="external"></i></a>
    </div>
  </div>
  <nav aria-label="Workspace">
    <button id="diagram" data-view="diagram"><i data-i="graph"></i>Diagram</button>
    <button id="split" data-view="split"><i data-i="split"></i>Split</button>
    <button id="dot" data-view="dot"><i data-i="code"></i>DOT</button>
  </nav>
  <div id="tools">
    '''+attrs('engine')+'''
    <div class="group" id="exports">
      <button id="export" aria-label="Export graph" title="Export graph" aria-expanded="false"><i data-i="download"></i><span>Export</span><i data-i="down"></i></button>
      <div id="formats" class="popup" hidden>
        '''+attrs('format')+attrs('raw')+'''
        <a id="download" class="primary" download><i data-i="download"></i> Download</a>
      </div>
    </div>
    <button class="primary" id="share"><i data-i="share"></i>Share</button>
  </div>
</header>
<main>
  <section id="editor-pane" aria-label="DOT editor">
    <div id="editbar">
      <strong>DOT<span> source</span></strong>
      <button id="undo" title="Undo" aria-label="Undo"><i data-i="undo"></i></button>
      <button id="redo" title="Redo" aria-label="Redo"><i data-i="redo"></i></button>
      <button id="find" title="Find in DOT" aria-label="Find in DOT"><i data-i="search"></i></button>
      <button id="settings" title="Editor settings" aria-label="Editor settings"><i data-i="settings"></i></button>
    </div>
    <pre id="editor">'''+sample+'''</pre>
    <div id="edit-error" role="alert" hidden></div>
  </section>
  <div id="splitter" role="separator" aria-label="DOT panel width" aria-orientation="vertical" tabindex="0" aria-valuenow="38"></div>
  <section id="review-pane" aria-label="Diagram">
    <div id="canvas">
      <div id="graphbar">
        <strong id="graphname"></strong><span id="counts"></span>
        <button id="restore" hidden><i data-i="graph"></i>View diagram</button>
        <div id="zoom">
          <button id="minus" title="Zoom out" aria-label="Zoom out"><i data-i="minus"></i></button>
          <button id="fit" title="Fit diagram" aria-label="Fit diagram"><i data-i="fit"></i></button>
          <button id="plus" title="Zoom in" aria-label="Zoom in"><i data-i="plus"></i></button>
        </div>
      </div>
      <div id="review"><div id="error" role="alert"></div></div>
    </div>
    <section id="panel" aria-label="Node review">
      <div class="current">
        <div class="chooser">
          <h1 id="node-name"></h1><code id="node-id"></code><i data-i="down"></i>
          <select id="nodes" aria-label="Select node"></select>
        </div>
        <div class="step">
          <button id="prev" aria-label="Previous node" title="Previous node"><i data-i="left"></i></button>
          <button id="next" aria-label="Next node" title="Next node"><i data-i="right"></i></button>
        </div>
        <button id="locate" aria-label="Show node in DOT" title="Show node in DOT"><i data-i="code"></i><span>Show in DOT</span></button>
      </div>
      <div class="details">
        <div class="routes">
          <section class="in" aria-labelledby="from"><h2 id="from"><i data-i="in"></i>Incoming <span id="in-count"></span></h2><div id="incoming"></div></section>
          <section class="out" aria-labelledby="to"><h2 id="to"><i data-i="out"></i>Outgoing <span id="out-count"></span></h2><div id="outgoing"></div></section>
        </div>
        <div class="memo">
          <div><label for="note"><i data-i="note"></i>Note</label><span id="saved" role="status"></span></div>
          <textarea id="note" rows="3" placeholder="Add a note for this node…"></textarea>
        </div>
      </div>
    </section>
  </section>
</main>
<dialog id="sharing" aria-labelledby="share-title">
  <form method="dialog"><h2 id="share-title">Share review</h2><button aria-label="Close"><i data-i="close"></i></button></form>
  <p id="summary"></p>
  <label for="shareurl">Review link</label>
  <div class="copy"><input id="shareurl" readonly><button id="copy" class="primary">Copy link</button></div>
  <p id="copied" role="status"></p>
  <button id="save"><i data-i="download"></i>Save review file</button>
  <button id="load"><i data-i="open"></i>Open review…</button>
</dialog>
<dialog id="warning" aria-labelledby="warning-title"><form method="dialog"><h2 id="warning-title">Open review</h2><button aria-label="Close"><i data-i="close"></i></button></form><p id="problem"></p><form method="dialog"><button>Cancel</button><button id="proceed" value="yes" class="primary">Open</button></form></dialog>
<template id="example-dot">'''+re.search(r'<pre id="editor">(.*?)</pre>',original,re.S)[1]+'''</template>
'''+scripts+'''
<script src="ace/ext-settings_menu.js"></script>
<script src="review.js"></script>
</body></html>'''
(root/'index.html').write_text(html)
