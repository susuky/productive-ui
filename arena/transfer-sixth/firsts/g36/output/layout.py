from pathlib import Path
from html import escape
original=Path("input/product/index.html").read_text()
def extract(a,b):return original.split(a,1)[1].split(b,1)[0]
icons={
'graph':'M4 5h5v5H4z M15 14h5v5h-5z M15 3h5v5h-5z M9 7h3v10h3 M12 5h3',
'code':'m7 7-5 5 5 5m10-10 5 5-5 5M14 4 10 20',
'split':'M3 4h18v16H3zM11 4v16',
'export':'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
'share':'M9 15l6-6M7.5 10.5l-2 2a4.24 4.24 0 0 0 6 6l2-2M10.5 7.5l2-2a4.24 4.24 0 0 1 6 6l-2 2',
'drop':'m6 9 6 6 6-6',
'undo':'M4 5v6h6M4 11l3-3a7.5 7.5 0 1 1 1 10',
'search':'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
'settings':'M4 6h8m4 0h4M4 12h3m4 0h9M4 18h10m4 0h2M12 4v4M7 10v4m7 2v4',
'plus':'M5 12h14M12 5v14','minus':'M5 12h14',
'fit':'M4 9V4h5M15 4h5v5m0 6v5h-5M9 20H4v-5',
'close':'M6 6l12 12M6 18 18 6',
'in':'M3 12h16m-6-6 6 6-6 6M21 4v16',
'out':'M6 12h15m-6-6 6 6-6 6M3 4v16',
'file':'M3 6h7l2 2h9v12H3z',
'more':'M5 6h14M5 12h14M5 18h14',
'note':'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h4',
'copy':'M9 8h11v13H9zM15 5V3H4v13h2',
}
def icon(name):
 return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'
def btn(id,name,label):
 return f'<button type="button" id="{id}" title="{label}" aria-label="{label}">{icon(name)}</button>'
def select(id):
 return f'<select aria-label="{id.title()}">'+extract('<label id="'+id+'">','</label>').split('<select>')[1]
scripts=original[original.index('  <script src="ace/ace.js"'):].replace('  <script src="main.js"', '  <script src="review.js"></script>\n  <script src="main.js"')
html=f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">
  <title>Graphviz Online · Graph review</title>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="review.css">
</head>
<body>
  <header id="options">
    <button id="file-menu" popovertarget="files" aria-label="File and examples" title="File and examples">
      <span class="brand">{icon('graph')}Graphviz<span>Online</span>{icon('drop')}</span>
      <span class="mobile">{icon('more')}</span>
    </button>
    <nav id="editor-toggle" aria-label="Workspace view">
      <button id="toggle-btn" aria-label="Diagram">{icon('graph')}Diagram</button>
      <button id="both">{icon('split')}Split</button>
      <button id="source">{icon('code')}DOT</button>
    </nav>
    <label id="engine"><span>Engine</span>{select("engine")}</label>
    <button id="export-menu" popovertarget="exports" aria-label="Export and format" title="Export and format">
      {icon('export')}<span>Export <b id="ext">SVG</b></span>{icon('drop')}
    </button>
    <button id="share" class="primary" aria-label="Share review" title="Share review">{icon('share')}<span>Share</span></button>
  </header>
  <div popover id="files">
    <button id="open-file">{icon('file')}Open review</button>
    <button id="save-file">{icon('export')}Save review file</button>
    <p>Examples</p>
    <button id="dependencies">{icon('graph')}Dependencies</button>
    <button id="original">{icon('graph')}Original example</button>
    <a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" rel="noopener">GraphvizOnline on GitHub</a>
  </div>
  <input hidden type="file" id="upload" accept=".json,.dot,.gv,text/*,application/json">
  <div popover id="exports">
    <label id="format">Format {select('format')}</label>
    <label id="raw" class="disabled"><input type="checkbox" disabled> Show raw output</label>
    <a id="download" download>{icon('export')} Download</a>
  </div>
  <div id="editor-pane">
    <div class="editbar">
      <strong>{icon('code')} DOT</strong>
      {btn("undo","undo","Undo")}
      {btn("find","search","Find")}
      {btn("preferences","settings","Editor settings")}
    </div>
    <pre id="editor">{escape(Path("input/dependencies.dot").read_text())}</pre>
    <output id="syntax" hidden></output>
  </div>
  <div id="splitter" role="separator" aria-label="Resize DOT editor" aria-orientation="vertical" tabindex="0"></div>
  <main id="review-pane">
    <section id="canvas" aria-label="Diagram">
      <div id="review"><div id="error" role="alert"></div></div>
      <div id="zoom">
        {btn("zoom-out","minus","Zoom out")}{btn("zoom-fit","fit","Fit graph")}{btn("zoom-in","plus","Zoom in")}
      </div>
      <button hidden id="return">View diagram</button>
    </section>
    <section id="inspector" aria-label="Node review">
      <div class="inspector-head">
        <label for="pick">{icon('graph')}Node</label>
        <select id="pick" aria-label="Selected node"></select>
        <span id="note-count"></span>
        <button id="collapse" aria-expanded="true" aria-controls="details" aria-label="Collapse review" title="Collapse review">{icon("drop")}</button>
      </div>
      <div id="details">
        <section class="connections">
          <div>
            <h2>{icon('in')} Incoming <span id="incount"></span></h2>
            <div id="incoming"></div>
          </div>
          <div>
            <h2>{icon('out')} Outgoing <span id="outcount"></span></h2>
            <div id="outgoing"></div>
          </div>
        </section>
        <div id="annotation">
          <label for="note">{icon("note")} Node note<span id="saved" role="status"></span></label>
          <textarea id="note" rows="4" placeholder="Write a note for this node…"></textarea>
        </div>
      </div>
    </section>
  </main>
  <dialog id="sharing" aria-labelledby="share-title">
    <div class="dialog-head"><h2 id="share-title">Share review</h2>{btn('dismiss','close','Close')}</div>
    <p>Anyone with the link can open a copy of this graph, its notes, layout engine and selected node.</p>
    <label for="shareurl">Review link</label>
    <div class="copy-row"><input type="url" readonly id="shareurl"><button id="copy" class="primary">{icon('copy')} Copy</button></div>
    <button id="save-review">{icon('export')} Save review file</button>
  </dialog>
  <div id="status" role="status"></div>
  <template id="sample">{escape(extract('<pre id="editor">','</pre>'))}</template>
{scripts}'''
Path('site/index.html').write_text(html)
