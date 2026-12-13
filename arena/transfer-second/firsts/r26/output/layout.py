from pathlib import Path
import html
path=Path('site/index.html')
base=Path('input/product/index.html').read_text()
engine=base[base.index('<label id="engine">'):base.index('<label>\n        <a')].replace('Show raw output','<span>Raw</span>').replace('Engine:', '<span>Engine</span>').replace('Format:', '<span>Format</span>').replace('<input type="checkbox"','<input aria-label="Show raw output" type="checkbox"').replace('<select>', '<select aria-label="Engine">',1).replace('<select>', '<select aria-label="Format">')
original=html.escape(Path('input/exhibit.dot').read_text())
path.write_text(base[:base.index('<body>')].replace('utf-8">\n\n<head>','en">\n\n<head>').replace('<title>', '<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content"><title>') + f'''<body>
  <header id="options">
    <a href="https://github.com/dreampuf/GraphvizOnline" id="github-link" aria-label="Graphviz Online on GitHub"><svg width="25" height="25" viewBox="0 0 26 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 13L20 4V22L4 13" /><g fill="white"><circle cx="5" cy="13" r="4"/><circle cx="20" cy="5" r="4"/><circle cx="20" cy="21" r="4"/></g></svg><b>Graphviz Online</b></a>
    <button id="toggle-btn" aria-label="Toggle DOT editor" aria-pressed="true">&lt;/&gt; DOT</button>
    <div id="settings">{engine}<a id="download" href="#" download>Download</a></div>
    <button id="import">Open<span> project</span></button>
    <button id="share" class="primary">Share</button>
  </header>
  <main>
    <div id="editor-pane"><pre id="editor">{original}</pre></div>
    <div id="splitter" title="Drag to resize · Double-click to split evenly"></div>
    <section id="review-pane" aria-label="Graph preview">
      <div id="graphbar">
        <button id="back" aria-label="Previous node" title="Previous node">←</button>
        <select id="pick" aria-label="Select a node"></select>
        <select id="trace" aria-label="Trace connections"><option value="both">Both ways</option><option value="in">Upstream</option><option value="out">Downstream</option></select>
        <label id="range"><input id="deep" type="checkbox"> All hops</label>
      </div>
      <div id="canvas">
        <div id="review"></div><div id="error" role="alert" hidden></div>
        <div id="zoom"><button id="minus" aria-label="Zoom out">−</button><button id="fit" title="Fit graph">Fit</button><button id="plus" aria-label="Zoom in">+</button></div>
      </div>
      <section id="inspector" aria-label="Node details" hidden>
        <div class="links incoming"><h2>Incoming <span id="ni"></span></h2><div id="up"></div></div>
        <div id="identity">
          <div class="line"><h1 id="label"></h1><code id="nodeid"></code><button id="center" title="Center on node" aria-label="Center on node">◎</button><button id="close" aria-label="Clear selection">×</button></div>
          <textarea id="note" rows="3" placeholder="Add a note…"></textarea>
          <div class="line"><small id="saved" role="status"></small><button id="undo" hidden>Undo</button><button id="remove" hidden>Delete</button><button id="save" class="primary">Save note</button></div>
        </div>
        <div class="links outgoing"><h2>Outgoing <span id="no"></span></h2><div id="down"></div></div>
      </section>
    </section>
  </main>
  <dialog id="transfer" aria-labelledby="heading">
    <div class="line"><h2 id="heading">Share project</h2><button aria-label="Close" onclick="this.closest('dialog').close()">×</button></div>
    <div id="send">
      <p id="summary"></p>
      <div class="line"><input id="shareurl" aria-label="Project link" readonly><button id="copy" class="primary">Copy link</button></div>
      <p><a download="graphviz-project.json" id="export">Download project (.json)</a></p>
      <a id="dot" download="graph.dot">Download DOT only</a> · <a id="plainshare">DOT link</a>
    </div>
    <div id="receive">
      <p>Open a Graphviz project (.json) or DOT file. Use browser Back to return to this project.</p>
      <input type="file" id="file" aria-label="Choose project or DOT file" accept=".json,.dot,.gv,.txt">
    </div>
    <p id="notice" role="status"></p>
  </dialog>
''' + base[base.index('  <script src='):])
