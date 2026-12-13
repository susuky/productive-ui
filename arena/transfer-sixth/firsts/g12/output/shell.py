from pathlib import Path
from html import escape
root = Path('site')
s = (root/'upstream-index.html').read_text()
def section(a,b):
 return s[s.index(a):s.index(b,s.index(a))]
example=section('<pre id="editor">','</pre>').split('>',1)[1]
engine=section('<label id="engine">','<label id="format">').replace('Engine:', '<span>Engine</span>').replace('<select>', '<select aria-label="Layout engine">')
format=section('<label id="format">','<label id="raw"').replace('Format:', 'Format').replace('<select>', '<select aria-label="Output format">')
dot=escape(Path('input/dependencies.dot').read_text())
scripts=section('<script src="ace/ace.js"', '<script src="main.js"')
(root/'index.html').write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<title>Graphviz Online · Graph review</title>
<link rel="stylesheet" href="review.css">
</head>
<body>
<header id="options" aria-label="Graph tools">
  <h1><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 8h4q6 0 6 8t6 8h4M6 24h4q6 0 6-8t6-8h4" fill="none" stroke="currentColor" stroke-width="2.5"/><g fill="currentColor"><circle cx="6" cy="8" r="4"/><circle cx="6" cy="24" r="4"/><circle cx="26" cy="8" r="4"/><circle cx="26" cy="24" r="4"/></g><circle cx="16" cy="16" r="4" fill="white" stroke="currentColor" stroke-width="2"/></svg>Graphviz<span>Online</span></h1>
  <div id="views">
    <button id="diagram-mode" aria-pressed="true">Diagram</button>
    <button id="toggle-btn" aria-pressed="true"><i data-icon="code"></i>DOT</button>
  </div>
  {engine}
  <div id="tools">
    <button id="open"><i data-icon="open"></i>Open<span class="mobile-only"> review</span></button>
    {format}
    <label id="raw" class="disabled"><input type="checkbox" disabled> Show raw output</label>
    <a id="download" download><i data-icon="download"></i>Download</a>
    <button id="share"><i data-icon="share"></i>Share</button>
    <a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" rel="noopener" class="mobile-only">GitHub</a>
  </div>
  <button id="save" class="primary" aria-label="Save review" title="Save review file"><i data-icon="save"></i>Save<span class="desktop-only"> review</span></button>
  <button id="more" aria-label="More tools" title="More tools" aria-controls="tools" aria-expanded="false"><i data-icon="more"></i></button>
</header>
<main>
  <section id="editor-pane" aria-label="DOT source">
    <div class="codebar">
      <strong><i data-icon="code"></i>DOT source</strong>
      <button id="undo" aria-label="Undo DOT edit" title="Undo DOT edit"><i data-icon="undo"></i></button>
      <button id="redo" aria-label="Redo DOT edit" title="Redo DOT edit"><i data-icon="redo"></i></button>
      <button id="search" aria-label="Find in DOT" title="Find in DOT"><i data-icon="find"></i></button>
      <button id="settings" aria-label="Editor settings" title="Editor settings"><i data-icon="settings"></i></button>
    </div>
    <pre id="editor">{dot}</pre>
    <div id="code-error" role="alert" hidden></div>
    <div id="codefoot"><span id="cursor"></span><span id="lines"></span><a href="https://github.com/dreampuf/GraphvizOnline" target="_blank" rel="noopener">GitHub ↗</a></div>
  </section>
  <div id="splitter" role="separator" tabindex="0" aria-label="DOT pane width" aria-valuemin="10" aria-valuemax="90" aria-valuenow="38" aria-orientation="vertical"></div>
  <section id="review-pane" aria-label="Graph review">
    <div class="graphbar">
      <strong><i data-icon="graph"></i><span id="graph-name">Diagram</span></strong>
      <span id="stats"></span>
      <button id="return" hidden>View diagram</button>
    </div>
    <div id="review"><div id="error" role="alert"></div></div>
    <div id="zoom">
      <button id="out" aria-label="Zoom out" title="Zoom out"><i data-icon="minus"></i></button>
      <button id="fit" aria-label="Fit graph" title="Fit graph"><i data-icon="fit"></i></button>
      <button id="in" aria-label="Zoom in" title="Zoom in"><i data-icon="plus"></i></button>
    </div>
    <section id="inspector" aria-label="Node review" hidden>
      <div class="relations">
        <div class="select-row">
          <label id="selection">
            <i data-icon="node"></i>
            <span id="identity"></span>
            <i data-icon="down"></i>
            <select id="nodes" aria-label="Select node"></select>
          </label>
          <span id="note-count"></span>
        </div>
        <div id="connections">
          <section id="incoming"><h2>Incoming <span></span></h2><div></div></section>
          <section id="outgoing"><h2>Outgoing <span></span></h2><div></div></section>
        </div>
      </div>
      <div id="writing">
        <div><label for="note"><i data-icon="note"></i>Note</label><span id="saved" role="status"></span></div>
        <textarea id="note" rows="3" placeholder="Write a note for this node…"></textarea>
      </div>
    </section>
  </section>
</main>
<dialog id="open-dialog" aria-labelledby="open-heading">
  <button class="close" aria-label="Close"><i data-icon="close"></i></button>
  <h2 id="open-heading">Open a review</h2>
  <label for="file">Review (.json) or Graphviz (.dot, .gv)</label>
  <input type="file" id="file" accept=".json,.dot,.gv,.txt,application/json,text/plain">
  <p id="open-error" role="alert"></p>
  <h3>Examples</h3>
  <button id="dependencies"><i data-icon="graph"></i>Dependencies</button>
  <button id="original"><i data-icon="graph"></i>Original Graphviz example</button>
</dialog>
<dialog id="share-dialog" aria-labelledby="share-heading">
  <button class="close" aria-label="Close"><i data-icon="close"></i></button>
  <h2 id="share-heading">Share</h2>
  <label for="review-url">Review link</label>
  <p id="snapshot"></p>
  <div class="copy-line"><input id="review-url" type="text" readonly><button data-copy="review-url" aria-label="Copy review link" class="primary">Copy</button></div>
  <label for="shareurl">Graph only</label>
  <div class="copy-line"><input id="shareurl" type="text" readonly><button data-copy="shareurl" aria-label="Copy graph link">Copy</button></div>
  <p id="copy-status" role="status"></p>
</dialog>
<div id="status" role="status"></div>
<template id="original-dot">{example}</template>
{scripts}
<script src="ace/ext-settings_menu.js"></script>
<script src="ace/ext-searchbox.js"></script>
<script src="review.js"></script>
<script src="editor.js"></script>
</body>
</html>
''')
