from pathlib import Path
import html
src=Path('input/product')
out=Path('site')
s=(src/'index.html').read_text().replace('lang="utf-8"','lang="en"').replace('<title>', '<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">\n  <title>').replace('href="style.css" />','href="style.css" />\n  <link rel="stylesheet" href="workspace.css">')
opts=s[s.index('<div id="options">'):s.index('<div id="review">')]
opts=opts[:opts.index('      <label>')].replace('Engine:','Engine').replace('Format:','Format').replace('Show raw output','Raw SVG')
top='''<body>
  <header>
    <div class="brand"><svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
      <path d="M6 7L21 13 6 22V7"/><g fill="white"><circle cx="6" cy="6" r="4"/><circle cx="6" cy="22" r="4"/><circle cx="21" cy="14" r="5" fill="currentColor"/></g></svg>Graphviz <span>Online</span></div>
    <div id="editor-toggle"><button id="toggle-btn" title="Toggle DOT editor" aria-controls="editor-pane"><i data-icon="code"></i>DOT</button></div>
    <button id="tools" aria-expanded="false"><i data-icon="settings"></i>Layout</button>
    '''+opts+'''
      <label><a href="#" id="download"><i data-icon="download"></i>Download</a></label>
      <div><a id="github-link" aria-label="Graphviz Online on GitHub" href="https://github.com/dreampuf/GraphvizOnline"></a></div>
    </div>
    <div class="file-actions"><button id="open-file"><i data-icon="folder"></i>Open</button>
      <input hidden id="import" type="file" accept=".json,.dot,.gv,text/plain,application/json">
      <button id="share" class="primary"><i data-icon="share"></i>Share</button>
    </div>
  </header>
  <main>
    <div id="editor-pane">
      <div class="source-head"><strong id="filename">exhibit.dot</strong><span id="location"></span></div>
      <pre id="editor">'''+html.escape(Path('input/exhibit.dot').read_text(),quote=False)+'''</pre>
    </div>
    <div id="splitter"></div>
    <div id="review-pane">
      <div class="bar">
        <button id="choose" aria-haspopup="dialog"><i data-icon="search"></i><span>Find node</span><kbd>/</kbd></button>
        <span id="stats"></span>
        <button id="notes-open"><i data-icon="note"></i>Notes <span id="note-count">0</span></button>
      </div>
      <div id="canvas">
        <div id="review"><div id="error" role="alert"></div></div>
        <div id="zoom"><button id="minus" aria-label="Zoom out">−</button><button id="fit" title="Fit graph" aria-label="Fit graph"><i data-icon="fit"></i></button><button id="plus" aria-label="Zoom in">+</button></div>
        <button id="to-svg" hidden>View interactive SVG</button>
      </div>
      <section id="inspector" aria-label="Node inspector">
        <div class="panel-head">
          <button id="back" aria-label="Previous node"><i data-icon="back"></i></button>
          <button id="forward" aria-label="Next node"><i data-icon="forward"></i></button>
          <div id="identity" aria-live="polite"></div>
          <button id="clear" aria-label="Clear selection" title="Clear selection (Escape)"><i data-icon="close"></i></button>
        </div>
        <div id="panel-body">
          <div id="relations">
            <div class="row">
              <div class="segmented" id="direction"><button data-direction="both">Both</button><button data-direction="up">Upstream</button><button data-direction="down">Downstream</button></div>
              <select id="depth" aria-label="Trace depth"><option value="direct">Direct</option><option value="all">All paths</option></select>
            </div>
            <div id="lists"></div>
          </div>
          <div id="writing">
            <div class="row"><label for="note">Node note</label><small id="saved" role="status"></small><button id="remove">Delete</button><button id="save">Save note</button></div>
            <textarea id="note" placeholder="Write a note for this node…" spellcheck="true"></textarea>
          </div>
        </div>
      </section>
    </div>
  </main>
  <div id="status" role="status"></div>
  <dialog id="picker">
    <div class="row"><h2 id="picker-heading">Find node</h2><button data-close aria-label="Close"><i data-icon="close"></i></button></div>
    <input id="query" type="search" placeholder="Search labels, DOT IDs or notes" aria-label="Search nodes and notes">
    <div id="matches"></div>
  </dialog>
  <dialog id="sharing">
    <div class="row"><h2>Share graph</h2><button data-close aria-label="Close"><i data-icon="close"></i></button></div>
    <div class="segmented" id="share-mode"><button data-mode="workspace" aria-pressed="true">With notes &amp; view</button><button data-mode="dot" aria-pressed="false">DOT only</button></div>
    <p id="summary"></p>
    <div class="row"><input id="shareurl" readonly aria-label="Share URL"><button id="copy" class="primary">Copy link</button></div>
    <button id="export"><i data-icon="download"></i><span>Download workspace (.json)</span></button>
    <button id="shorten" hidden>Get short URL via is.gd</button>
    <p id="notice" role="alert"></p>
  </dialog>
'''
s=s[:s.index('<body>')]+top+s[s.index('  <script src="ace/ace.js"'):]
s=s.replace('  <script src="main.js"', '  <script src="workspace.js"></script>\n  <script src="main.js"')
(out/'index.html').write_text(s)
s=(src/'main.js').read_text()
def splice(a,b,t):
 global s
 i=s.index(a); j=s.index(b,i)
 s=s[:i]+t+s[j:]
splice("  toggleBtn.addEventListener", "  //http://stackoverflow", """  function resizeSVG() {
    workspace.resize();
  }

""")
splice('  function copyShareURL','  function copyToClipboard','')
splice('  function renderGraph()', '  function updateOutput', """  const vizReady = Viz.instance();
  let renderVersion = 0;
  function renderGraph() {
    clearTimeout(lastHD);
    const version = ++renderVersion;
    reviewer.classList.add('working');
    reviewer.classList.remove('error');
    const source = editor.getValue();
    const engine = engineEl.value;
    const format = formatEl.value;
    vizReady.then(viz => {
      if(version !== renderVersion) return;
      const result = ['svg','png'].includes(format)
        ? viz.renderSVGElement(source, {engine})
        : viz.render(source, {engine,format});
      if (result.status && result.status !== 'success') throw result.errors?.[0] || result;
      const model = viz.render(source, {engine,format:'json0'});
      if (model.status !== 'success') throw model.errors?.[0] || model;
      workspace.detach();
      updateOutput(result,version);
      workspace.render(JSON.parse(model.output));
    }).catch(err=>{
      if(version === renderVersion) show_error(err);
    }).finally(()=>{
      if(version === renderVersion) reviewer.classList.remove('working');
    });
  }

""")
s=s.replace('function updateOutput(result)', 'function updateOutput(result, version)').replace('    updateState()','').replace('var a = reviewer.querySelector("a");','var a = reviewer.querySelector(":scope > a");')
s=s.replace('      svgPanZoom(result, {','      workspace.pan = svgPanZoom(result, {').replace('controlIconsEnabled: true,','controlIconsEnabled: false,\n        maxZoom: 50,\n        onUpdatedCTM: workspace.moved,')
s=s.replace("if (ev.type === 'panstart') {","if (ev.pointerType === 'mouse') return;\n              if (ev.type === 'panstart') {")
s=s.replace('if (err) {','if (version !== renderVersion) return;\n        if (err) {')
s=s.replace('      text.appendChild(document.createTextNode(result));', '''      downloadBtn.download = 'graphviz.'+formatEl.value;
      downloadBtn.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(result);
      text.appendChild(document.createTextNode(result));''')
s=s.replace('    console.trace();\n    console.error(e);\n    show_status("error", 500);','    workspace.failed();')
splice('  let renderGraphImmediately', '  (function initEditorStableWidth', '''  editor.setTheme("ace/theme/twilight");
  editor.getSession().setMode("ace/mode/dot");
  editor.setOptions({fontSize:14,showPrintMargin:false,scrollPastEnd:0.3});
  editor.renderer.setScrollMargin(12,12);
  editor.renderer.setPadding(12);
  const workspace = createWorkspace({editor,renderGraph,copyToClipboard,show_error,GraphvizOnline});
  editor.getSession().setValueAndRenderGraphImmediately = (value) => {
    editor.getSession().setValue(value);
    renderGraph();
  };
  editor.getSession().on("change", function () {
    ++renderVersion;
    clearTimeout(lastHD);
    reviewer.classList.add('working');
    workspace.editing();
    lastHD = setTimeout(renderGraph, 350);
  });

''')
s=s.replace('  share.addEventListener("click", copyShareURL);','')
s=s[:s.index("  if (params.has('raw'))")] + '''  document.documentElement.classList.add('ready');
  workspace.start(params);
})(document);
'''
(out/'main.js').write_text(s)
