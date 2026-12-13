from pathlib import Path
import re
source=Path('site/upstream/index.html').read_text()
orig=re.search(r'<pre.*?>(.*?)</pre>',source,re.S)[1]
engines=re.search(r'id="engine".*?<select>(.*?)</select>',source,re.S)[1]
formats=re.search(r'id="format".*?<select>(.*?)</select>',source,re.S)[1]
scripts=source[source.index('  <script src="ace/ace.js"'):]
scripts=scripts.replace('  <script src="main.js"', '''  <script src="ace/ext-searchbox.js"></script>
  <script src="ace/ext-settings_menu.js"></script>
  <script src="main.js"''')
body='''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
  <meta name="theme-color" content="#ffffff">
  <title>Graphviz Online · Graph review</title>
  <link rel="icon" href="logo.svg">
  <link rel="stylesheet" href="style.css">
</head>
<body data-view="diagram">
  <header id="options">
    <div class="brand"><img src="logo.svg" alt="" width="32" height="32"><span>Graphviz <b>Online</b></span></div>
    <nav id="editor-toggle" aria-label="View">
      <button data-view="diagram" aria-pressed="true" data-icon="diagram">Diagram</button>
      <button data-view="split" aria-pressed="false" data-icon="split">Split</button>
      <button data-view="dot" id="toggle-btn" aria-pressed="false" data-icon="code">DOT</button>
    </nav>
    <div class="actions">
      <button id="open" data-icon="folder" aria-label="Open review or DOT" title="Open review, DOT or example"><span>Open</span></button>
      <button class="outlined" id="save" data-icon="save" aria-label="Save review" title="Save review file"><span>Save review</span></button>
      <button class="primary" id="share" data-icon="share" aria-label="Share" title="Share review"><span>Share</span></button>
    </div>
  </header>
  <main>
    <div id="workspace">
      <section id="editor-pane" aria-label="DOT editor">
        <div class="editor-tools">
          <strong data-icon="code">DOT</strong>
          <button data-icon="undo" id="undo" title="Undo" aria-label="Undo"></button>
          <button data-icon="redo" id="redo" title="Redo" aria-label="Redo"></button>
          <button data-icon="find" id="search" title="Search DOT" aria-label="Search DOT"></button>
          <button data-icon="settings" id="settings" title="Editor settings" aria-label="Editor settings"></button>
        </div>
        <pre id="editor">__example__</pre>
        <div id="edit-status"><span id="syntax" role="status"></span><span id="position"></span></div>
      </section>
      <div id="splitter" role="separator" aria-orientation="vertical" aria-label="Resize editor" tabindex="0"></div>
      <section id="review-pane" aria-label="Graph output">
        <div class="tools">
          <div class="graph-label"><strong id="graph-name"></strong><small id="stats"></small></div>
          <div class="toolset">
            <label id="engine" data-icon="layout"><span>Engine</span><select aria-label="Engine">__engines__</select></label>
            <label id="format"><span>Format</span><select aria-label="Format">__formats__</select></label>
            <label id="raw" title="Show raw output"><input aria-label="Show raw output" type="checkbox"><span>Raw<span> SVG</span></span></label>
            <a id="download" aria-label="Download" title="Download output" data-icon="download"><span>Download</span></a>
          </div>
        </div>
        <div id="review"><div id="error" role="alert" hidden></div><div id="surface"></div></div>
        <div class="canvas-actions">
          <button data-icon="nodes" class="outlined" id="nodes">Nodes <span id="count"></span></button>
          <div id="zoom">
            <button id="out" data-icon="minus" aria-label="Zoom out" title="Zoom out"></button>
            <button id="scale" title="Reset zoom" aria-label="Reset zoom">100%</button>
            <button id="in" data-icon="plus" aria-label="Zoom in" title="Zoom in"></button>
            <button id="fit" data-icon="fit" aria-label="Fit graph" title="Fit graph"></button>
          </div>
          <button id="return" data-icon="diagram" class="outlined" hidden>Diagram</button>
        </div>
      </section>
    </div>
    <aside aria-label="Node review" id="inspector">
      <div class="panel-head">
        <span data-icon="focus">Node review</span>
        <button id="catalog" data-icon="list" title="Browse nodes and notes" aria-label="Browse nodes and notes"><span id="note-count"></span></button>
      </div>
      <div class="node-head">
        <div id="selected" aria-live="polite"><h1></h1><code></code></div>
        <button id="previous" data-icon="previous" title="Previous node" aria-label="Previous node"></button>
        <button id="next" data-icon="next" title="Next node" aria-label="Next node"></button>
        <button id="collapse" data-icon="down" title="Collapse review" aria-label="Collapse review" aria-expanded="true"></button>
      </div>
      <div class="detail">
        <div id="links">
          <section class="incoming">
            <h2 data-icon="incoming">Incoming <small></small></h2>
            <div></div>
          </section>
          <section class="outgoing">
            <h2 data-icon="outgoing">Outgoing <small></small></h2>
            <div></div>
          </section>
        </div>
        <div class="note-field">
          <div><label data-icon="note" for="note">Review note</label><small id="saved" role="status"></small></div>
          <textarea id="note" placeholder="Write a note about this node…" rows="4"></textarea>
        </div>
      </div>
    </aside>
  </main>
  <dialog id="open-panel" aria-labelledby="open-title">
    <div class="dialog-title"><h2 id="open-title">Open graph</h2><button data-close data-icon="x" aria-label="Close"></button></div>
    <button id="choose" class="outlined" data-icon="folder">Open review or DOT file</button>
    <input type="file" id="file" accept=".json,.dot,.gv,.txt,application/json,text/plain" hidden>
    <small id="file-error" role="alert"></small>
    <h3>Examples</h3>
    <button id="dependencies" class="example" data-icon="diagram">Dependencies <code>review</code></button>
    <button id="original" class="example" data-icon="split">Original Graphviz example <code>G</code></button>
    <a id="github-link" target="_blank" rel="noopener" href="https://github.com/dreampuf/GraphvizOnline" data-icon="external">Graphviz Online on GitHub</a>
  </dialog>
  <dialog id="share-panel" aria-labelledby="share-title">
    <div class="dialog-title"><h2 id="share-title">Share review</h2><button data-close data-icon="x" aria-label="Close"></button></div>
    <p>Anyone with this link can open a copy of the graph, notes, engine and selected node.</p>
    <label for="shareurl">Review link</label>
    <input id="shareurl" readonly type="text">
    <button class="primary" id="copy" data-icon="copy">Copy link</button>
  </dialog>
  <dialog id="node-panel" aria-labelledby="node-title">
    <div class="dialog-title"><h2 id="node-title">Nodes</h2><button data-close data-icon="x" aria-label="Close"></button></div>
    <div class="list-filters">
      <input type="search" id="filter" aria-label="Find nodes" placeholder="Find by label or ID">
      <button aria-pressed="false" id="noted" data-icon="note">Notes</button>
    </div>
    <div id="list"></div>
  </dialog>
  <div id="status" role="status"></div>
  <template id="original-example">__original__</template>
'''
Path('site/index.html').write_text(body.replace('__example__',Path('input/dependencies.dot').read_text()).replace('__original__',orig).replace('__formats__',formats).replace('__engines__',engines)+scripts)
