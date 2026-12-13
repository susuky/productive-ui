from pathlib import Path
from html import escape
base=Path("input/product/index.html").read_text()
scripts=base[base.index('  <script src="ace/ace.js"'):]
engines=base[base.index('<select>'):base.index('</label>',base.index('<select>'))].strip()
formats=base[base.index('<select>',base.index('id="format"')):base.index('</label>',base.index('id="format"'))].strip()
Path('site/index.html').write_text("""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Graphviz Online · Graph notes</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header id="options">
  <a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" title="Graphviz Online on GitHub" target="_blank" rel="noopener">
    <svg width="31" height="31" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#116755"/><path d="M9 10 23 16 9 22Z" fill="none" stroke="#94f4c5" stroke-width="2"/>
      <g fill="#fff"><circle cx="9" cy="10" r="3.5"/><circle cx="9" cy="22" r="3.5"/><circle cx="23" cy="16" r="3.5"/></g>
    </svg><span>Graphviz <b>Online</b></span>
  </a>
  <button id="toggle-btn" data-icon="code" title="Toggle DOT editor" aria-controls="editor-pane">DOT</button>
  <label id="engine"><span>Engine</span>"""+engines.replace('<select>','<select aria-label="Engine">')+"""</label>
  <label id="format"><span>Format</span>"""+formats.replace('<select>','<select aria-label="Format">')+"""</label>
  <label id="raw" title="Show raw SVG output"><input type="checkbox" aria-label="Show raw output">Raw</label>
  <span class="push"></span>
  <button id="import" title="Open workspace or DOT" aria-label="Open workspace or DOT" data-icon="folder"><span>Open</span></button>
  <input type="file" id="file" hidden accept=".json,.dot,.gv,text/plain,application/json">
  <a id="download" aria-label="Download graph" title="Download rendered graph" data-icon="download"><span>Download</span></a>
  <button id="share" class="primary" data-icon="share">Share</button>
</header>
<main>
  <aside id="editor-pane" aria-label="DOT source">
    <div class="heading"><span data-icon="file" id="filename">exhibit.dot</span><span class="push"></span>
      <button id="source" data-icon="download" title="Download DOT" aria-label="Download DOT"></button>
      <button id="hide-code" data-icon="collapse" title="Hide editor" aria-label="Hide editor"></button></div>
    <pre id="editor">"""+escape(Path('input/exhibit.dot').read_text())+"""</pre>
    <div id="editor-foot"><span id="render-status">Loading…</span><span class="push"></span><span id="caret"></span></div>
  </aside>
  <div id="splitter" role="separator" aria-label="Resize editor" aria-orientation="vertical"></div>
  <section id="review-pane" aria-label="Graph workspace">
    <div id="workspace-bar">
      <strong id="title">exhibit</strong><span id="count"></span>
      <span class="push"></span>
      <label class="search" data-icon="search"><input id="find" type="search" placeholder="Find a node" autocomplete="off" aria-label="Find a node by label or DOT ID"></label>
      <button id="notes" data-icon="note" aria-pressed="false" aria-label="Notes">Notes <span id="note-count">0</span></button>
    </div>
    <div id="stage">
      <div id="review"></div>
      <div id="error" role="alert" hidden></div>
      <div id="zoom">
        <button id="minus" title="Zoom out" aria-label="Zoom out" data-icon="minus"></button>
        <button id="fit" title="Fit graph" aria-label="Fit graph">100%</button>
        <button id="plus" title="Zoom in" aria-label="Zoom in" data-icon="plus"></button>
        <button id="focus-node" data-icon="target" title="Center on selected node" aria-label="Center on selected node" hidden></button>
      </div>
    </div>
    <section id="inspector" aria-label="Graph details">
      <div id="directory">
        <div class="row"><h2 id="dir-title">Nodes</h2><span id="dir-count"></span><span class="push"></span>
          <button id="return-node" hidden data-icon="back">Selection</button>
          <button id="all-nodes" hidden>All nodes</button></div>
        <div id="items"></div>
      </div>
      <div id="detail" hidden>
        <div class="row" id="node-heading">
          <button id="back" title="Previous node" aria-label="Previous node" data-icon="back"></button>
          <button id="forward" title="Next node" aria-label="Next node" data-icon="forward"></button>
          <h2 id="node-label"></h2><code id="node-id"></code><span id="cluster"></span>
          <span class="push"></span><button id="clear" aria-label="Clear selection" title="Clear selection" data-icon="close"></button>
        </div>
        <div id="details-body">
          <div id="trace">
            <div class="row">
              <div id="mode" role="group" aria-label="Trace direction">
                <button data-mode="both">Both</button><button data-mode="in">Upstream</button><button data-mode="out">Downstream</button>
              </div>
              <label class="push"><select id="depth" aria-label="Trace depth"><option value="1">Direct</option><option value="2">2 hops</option><option value="3">3 hops</option><option value="all">All hops</option></select></label>
            </div>
            <div id="relationships"></div>
          </div>
          <div id="annotation">
            <div class="row"><label data-icon="note" for="note">Node note</label><small id="saved" aria-live="polite"></small>
              <span class="push"></span><button id="delete" aria-label="Delete note" title="Delete note" data-icon="trash"></button></div>
            <textarea id="note" placeholder="Write a note…" aria-label="Node note"></textarea>
            <div class="row" id="note-actions"><button id="undo" hidden>Undo delete</button><span class="push"></span><button id="save" class="primary">Save note</button></div>
          </div>
        </div>
      </div>
    </section>
  </section>
</main>
<div id="status" role="status" hidden></div>
<dialog id="sharing">
  <div class="row"><h2>Share graph</h2><span class="push"></span><button data-icon="close" id="close" aria-label="Close share dialog"></button></div>
  <div class="choices"><label><input type="radio" name="share-type" value="workspace" checked>Workspace</label><label><input type="radio" name="share-type" value="dot">Graph only</label></div>
  <p id="share-info"></p>
  <div class="row"><input id="shareurl" aria-label="Share URL" readonly><button id="copy" class="primary" data-icon="copy">Copy link</button></div>
  <hr>
  <button id="export" data-icon="download">Download workspace (.json)</button>
  <button id="load" data-icon="folder">Open workspace</button>
</dialog>
"""+scripts)
