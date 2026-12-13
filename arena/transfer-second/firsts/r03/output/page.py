from pathlib import Path
p=Path('input/product/index.html').read_text()
dot=Path('input/exhibit.dot').read_text()
top=p[:p.index('<body>')].replace('lang="utf-8"','lang="en"').replace('<title>','<meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">\n  <title>')
engine=p[p.index('<label id="engine"'):p.index('<label>\n        <a')].replace('Engine:', '<span>Engine</span>').replace('Format:', '<span>Format</span>').replace('Show raw output','Raw').replace('<select>','<select aria-label="Engine">',1).replace('<select>','<select aria-label="Format">').replace('type="checkbox"', 'type="checkbox" aria-label="Show raw output"')
tail=p[p.index('  <script'):]
body='''<body>
<header id="options">
  <a id="github-link" title="Graphviz Online on GitHub" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" rel="noopener">
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 16 23 6v20L7 16Z" stroke="#315df2" stroke-width="2.5"/><circle cx="7" cy="16" r="5.5" fill="#203b91"/><circle cx="23" cy="6" r="5.5" fill="#315df2"/><circle cx="23" cy="26" r="5.5" fill="#0a9889"/></svg>
    <span>Graphviz <b>Online</b></span>
  </a>
  <button id="toggle-btn" data-icon="code" title="Toggle DOT editor">DOT</button>
  <button id="settings" data-icon="sliders" title="Layout and output" aria-expanded="false" aria-controls="settingsPane"></button>
  <div id="settingsPane">'''+engine+'''</div>
  <div class="spacer"></div>
  <a title="Download rendered graph" id="download" data-icon="download"><span>Download</span></a>
  <button id="workspace" data-icon="folder" title="Open or export workspace"><span>Workspace</span></button>
  <button id="share" data-icon="share" class="primary">Share</button>
</header>
<main>
  <section id="editor-pane" aria-label="DOT source">
    <div class="filebar"><i data-icon="file"></i><b id="filename">exhibit.dot</b><span class="spacer"></span><button title="Hide editor" id="hideEditor" data-icon="collapse"></button></div>
    <pre id="editor">'''+dot+'''</pre>
    <div id="editorfoot"><span id="status" role="status"></span><span class="spacer"></span><span id="cursor"></span></div>
  </section>
  <div id="splitter" role="separator" aria-label="Resize editor" tabindex="0" aria-orientation="vertical" aria-valuenow="33" aria-valuemin="10" aria-valuemax="90"></div>
  <section id="review-pane" aria-label="Graph">
    <div id="canvas">
      <div class="tools">
        <button id="find" data-icon="search" title="Find a node by name or ID">Find node <kbd>/</kbd></button>
        <button id="notes" data-icon="note">Notes <b id="count">0</b></button>
      </div>
      <div id="review"></div>
      <div id="error" role="alert" hidden></div>
      <div class="canvasfoot">
        <span id="stats"></span>
        <div id="zoom" class="group">
          <button id="minus" title="Zoom out" data-icon="minus"></button>
          <button id="percent" title="Reset zoom">100%</button>
          <button id="plus" title="Zoom in" data-icon="plus"></button>
          <button id="fit" title="Fit graph" data-icon="fit"></button>
        </div>
      </div>
    </div>
    <section id="inspector" aria-label="Node details" hidden>
      <div class="nodebar">
        <div class="group">
          <button id="back" title="Previous node" data-icon="left"></button>
          <button id="forward" title="Next visited node" data-icon="right"></button>
        </div>
        <button id="locate" title="Center selected node"><i></i><strong id="label"></strong><code id="nodeId"></code><span id="cluster"></span></button>
        <button id="source" data-icon="code" title="Find ID in DOT"></button>
        <button id="close" data-icon="close" title="Close node details"></button>
      </div>
      <div id="details">
        <section id="links">
          <div class="heading"><b>Connections</b>
            <div id="depth" class="group"><button id="direct">Direct</button><button id="all">All steps</button></div>
          </div>
          <div class="columns">
            <div class="incoming"><button class="direction" id="incoming" data-icon="enter">Incoming <span></span></button><div id="before"></div></div>
            <div class="outgoing"><button class="direction" id="outgoing" data-icon="leave">Outgoing <span></span></button><div id="after"></div></div>
          </div>
        </section>
        <section id="memo">
          <div class="heading"><label for="note"><i data-icon="note"></i>Node note</label><button id="retry" hidden>Retry</button><small id="saved" role="status"></small><button id="undo" title="Undo note change" data-icon="undo"></button><button id="clear" title="Delete note" data-icon="trash"></button></div>
          <textarea id="note" placeholder="Write a note…" rows="4"></textarea>
        </section>
      </div>
    </section>
  </section>
</main>
<dialog id="picker" aria-labelledby="pickerTitle">
 <div class="title"><h2 id="pickerTitle">Find node</h2><button data-icon="close" title="Close" data-close></button></div>
 <input id="query" type="search" aria-label="Search nodes" placeholder="Search name, ID or group…" autocomplete="off">
 <div id="results"></div>
</dialog>
<dialog id="exchange" aria-labelledby="exchangeTitle">
 <div class="title"><h2 id="exchangeTitle">Workspace</h2><button data-icon="close" title="Close" data-close></button></div>
 <div id="files">
  <p>Take the DOT source, notes, selected node and view to another device.</p>
  <button id="export" class="primary" data-icon="download">Export workspace (.json)</button>
  <button id="import" data-icon="folder">Open workspace or DOT</button><input type="file" id="file" accept=".json,.dot,.gv" hidden>
  <button id="dot" data-icon="file">Download DOT source</button>
  <div id="confirm" hidden><p id="summary"></p><button id="replace" class="primary">Open and replace current workspace</button></div>
  <p id="fileError" role="alert" hidden></p>
 </div>
 <div id="sharing">
  <div class="group"><button id="whole">Workspace</button><button id="plain">Graph only</button></div>
  <p id="scope"></p>
  <input id="shareurl" aria-label="Share URL" readonly>
  <button id="copy" class="primary" data-icon="copy">Copy link</button>
  <button id="fileShare" data-icon="download">Export workspace file</button>
 </div>
</dialog>
''';Path('site/index.html').write_text(top+body+tail)
