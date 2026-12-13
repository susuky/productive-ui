from pathlib import Path
import re,html
old=Path('input/product/index.html').read_text()
extract=lambda tag: re.search('<'+tag+'.*?</'+tag.split(' ')[0]+'>',old,re.S).group(0)
scripts=old[old.index('  <script'):].replace('  <script src="main.js"', '  <script src="graph-review.js"></script>\n  <script src="main.js"')
original=extract('pre id="editor"').replace('pre id="editor"', 'template id="original"').replace('</pre>','</template>')
engine=extract('label id="engine"').replace('Engine:', '<span>Engine</span>').replace('<select>', '<select aria-label="Layout engine">')
fmt=extract('label id="format"').replace('Format:', '<span>Format</span>').replace('<select>', '<select aria-label="Output format">')
example=html.escape(Path('input/dependencies.dot').read_text())
page='''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
  <title>GraphvizOnline · Graph review</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="top">
    <button id="file-btn" title="File and examples" aria-label="File and examples" popovertarget="files">
      <svg class="logo" aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none">
        <path d="M6 16H10Q13 16 13 13V9Q13 6 16 6H23M6 16H10Q13 16 13 19V23Q13 26 16 26H23" stroke="currentColor" stroke-width="2.5"/>
        <rect x="1" y="11.5" width="9" height="9" rx="2.75" fill="#B5A8FF"/>
        <rect x="21" y="1.5" width="9" height="9" rx="2.75" fill="#69E3C4"/>
        <rect x="21" y="21.5" width="9" height="9" rx="2.75" fill="#8AB7FF"/>
      </svg>
      <span>Graphviz<span>Online</span></span><i data-icon="down"></i>
    </button>
    <nav id="editor-toggle" aria-label="Workspace">
      <button data-view="diagram" id="toggle-btn" aria-pressed="false"><i data-icon="diagram"></i>Diagram</button>
      <button data-view="split" aria-pressed="true"><i data-icon="split"></i>Split</button>
      <button data-view="dot" aria-pressed="false"><i data-icon="code"></i>DOT</button>
    </nav>
    <div class="actions">
      <button id="save" title="Save review" aria-label="Save review"><i data-icon="save"></i><span>Save review</span></button>
      <button id="share" aria-label="Share" title="Share review"><i data-icon="share"></i><span>Share</span></button>
    </div>
  </header>
  <section id="files" popover aria-label="Files">
    <button id="open"><i data-icon="folder"></i>Open review…</button>
    <button id="save-file"><i data-icon="save"></i>Save review</button>
    <h2>Examples</h2>
    <button id="example">Dependencies</button>
    <button id="legacy">Original Graphviz example</button>
    <hr>
    <a href="https://github.com/dreampuf/GraphvizOnline" target="_blank" id="github-link" rel="noopener">GraphvizOnline on GitHub <i data-icon="external"></i></a>
  </section>
  <input type="file" hidden id="import" accept=".json,.dot,.gv,application/json,text/plain">
  <main>
    <section id="editor-pane" aria-label="DOT editor">
      <div class="editor-tools">
        <span id="filename">dependencies.dot</span>
        <button id="undo" aria-label="Undo DOT edit" title="Undo DOT edit (Ctrl+Z)"><i data-icon="undo"></i></button>
        <button id="redo" aria-label="Redo DOT edit" title="Redo DOT edit (Ctrl+Shift+Z)"><i data-icon="redo"></i></button>
        <button id="find" aria-label="Find in DOT" title="Find (Ctrl+F)"><i data-icon="search"></i></button>
        <button id="settings" aria-label="Editor settings" title="Editor settings (Ctrl+,)"><i data-icon="settings"></i></button>
      </div>
      <pre id="editor">'''+example+'''</pre>
      <div class="editor-foot"><span id="code-status" role="status"></span><span id="cursor"></span></div>
    </section>
    <div id="splitter" role="separator" aria-label="Editor width" tabindex="0" aria-orientation="vertical" aria-valuemin="20" aria-valuemax="75" aria-valuenow="37"></div>
    <section id="review-pane" aria-label="Graph">
      <div id="options">
        '''+engine+fmt+'''
        <label id="raw" class="disabled" title="Show raw SVG output">
          <input type="checkbox" disabled aria-label="Show raw output"> Raw<span> output</span>
        </label>
        <a id="download" title="Download graph" aria-label="Download graph"><i data-icon="download"></i><span>Download</span></a>
      </div>
      <div id="board">
        <div id="review"></div>
        <div id="error" role="alert" hidden></div>
        <button id="return" hidden>View diagram</button>
        <div id="canvas-controls">
          <span id="stats"></span>
          <div class="zoom">
            <button id="minus" aria-label="Zoom out" title="Zoom out"><i data-icon="minus"></i></button>
            <button id="fit" aria-label="Fit diagram" title="Fit diagram"><i data-icon="fit"></i></button>
            <button id="plus" aria-label="Zoom in" title="Zoom in"><i data-icon="plus"></i></button>
          </div>
        </div>
      </div>
      <section id="inspector" aria-label="Node review" hidden>
        <div class="selected">
          <i data-icon="node"></i>
          <button id="choose" aria-label="Choose node" popovertarget="chooser">
            <strong id="label"></strong><code id="identity"></code><i data-icon="down"></i>
          </button>
          <button id="fold" aria-expanded="true" title="Collapse review" aria-label="Collapse review"><i data-icon="down"></i></button>
        </div>
        <div id="chooser" popover aria-label="Nodes"></div>
        <div class="details">
          <section class="incoming">
            <h2><i data-icon="in"></i><span id="in-title">Incoming</span> <span id="in-count"></span></h2>
            <div id="in-list" class="neighbors"></div>
          </section>
          <section class="outgoing">
            <h2><i data-icon="out"></i>Outgoing <span id="out-count"></span></h2>
            <div id="out-list" class="neighbors"></div>
          </section>
          <section class="memo">
            <h2><i data-icon="note"></i><label for="note">Note</label><span id="note-status" role="status"></span></h2>
            <textarea id="note" dir="auto" rows="3" placeholder="Add a note…"></textarea>
          </section>
        </div>
      </section>
    </section>
  </main>
  <dialog id="share-dialog" aria-labelledby="share-title">
    <form method="dialog"><h2 id="share-title">Share review</h2><button aria-label="Close"><i data-icon="close"></i></button></form>
    <p id="summary"></p>
    <label for="shareurl">Review link</label>
    <input id="shareurl" readonly>
    <div class="share-actions"><button id="save-copy"><i data-icon="save"></i>Save file</button><button id="copy">Copy link</button></div>
  </dialog>
  <div id="status" role="status"></div>
  '''+original+'\n'+scripts
Path('site/index.html').write_text(page)
