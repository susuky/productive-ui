from pathlib import Path
import html
site=Path('site')
original=(site/'upstream/index.html').read_text()
example=original.split('<pre id="editor">')[1].split('</pre>')[0]
(site/'process.dot').write_text(example)
dependencies=(site/'dependencies.dot').read_text()
scripts=original[original.index('  <script src="ace'):].replace('<script src="main.js"', '<script src="review.js"></script>\n  <script src="main.js"')
options=original[original.index('      <label id="engine"'):original.index('      <label id="raw"')].replace("Engine:", "Engine").replace("Format:", "Format")
icons={
'logo':'M4 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM14 19v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2ZM7 9v6q0 3 3 3h4M10 6h4q3 0 3 3v6',
'diagram':'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4',
'split':'M3 4H21V20H3ZM11 4v16',
'code':'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
'undo':'M3 11h12a5 5 0 0 1 0 10H8M8 6l-5 5 5 5',
'redo':'M21 11H9a5 5 0 0 0 0 10h7M16 6l5 5-5 5',
'search':'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
'settings':'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm5 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
'more':'M4 11a1 1 0 1 0 .01 0M12 11a1 1 0 1 0 .01 0M20 11a1 1 0 1 0 .01 0',
'download':'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',
'open':'M2 8V5h8l2 3h8v3M2 8l2 12h15l3-9H6l-2 9',
'save':'M4 3h12l4 4v14H4ZM8 3v6h7V3M8 21v-7h8v7',
'share':'M12 15V3M7 8l5-5 5 5M6 11H4v10h16V11h-2',
'minus':'M5 12h14','plus':'M5 12h14M12 5v14','fit':'M9 4H4v5M15 4h5v5M4 15v5h5m6 0h5v-5',
'in':'M3 12h15m-5-5 5 5-5 5M21 4v16',
'out':'M3 4v16m3-8h15m-5-5 5 5-5 5',
'note':'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h3',
'down':'m6 9 6 6 6-6','close':'m6 6 12 12M6 18 18 6',
}
def icon(name):
    return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>'
def button(id,name,label):
    return f'<button id="{id}" class="square" title="{label}" aria-label="{label}">{icon(name)}</button>'
(site/'index.html').write_text(f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
  <title>Graphviz Online · Review</title>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="review.css">
</head>
<body>
  <header id="bar">
    <a id="brand" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" rel="noopener" title="GraphvizOnline on GitHub">
      <span id="mark">{icon('logo')}</span><span>Graphviz<span>Online</span></span>
    </a>
    <nav id="editor-toggle" aria-label="Workspace view">
      <button id="toggle-btn" data-view="diagram">{icon("diagram")}Diagram</button>
      <button id="split" data-view="split">{icon("split")}Split</button>
      <button id="dot" data-view="dot">{icon("code")}DOT</button>
    </nav>
    <div id="options">
      <label id="examples">Examples<select aria-label="Load example">
        <option value="current" disabled>Examples</option>
        <option value="dependencies">Dependencies</option>
        <option value="process">Original example</option>
      </select></label>
{options}
      <label id="raw"><input type="checkbox" disabled>Show raw output</label>
      <a href="#" id="download" aria-label="Download graph" title="Download graph">{icon('download')}<span>Download</span></a>
      <button id="open-review" title="Open review" aria-label="Open review">{icon('open')}<span>Open review</span></button>
      <button id="save-review">{icon('save')}Save review</button>
    </div>
    <button id="share">{icon('share')}Share</button>
    <button id="more" class="square" aria-label="More options" title="More options" aria-controls="options" aria-expanded="false">{icon('more')}</button>
    <input type="file" hidden id="review-file" accept=".json,application/json">
  </header>
  <div id="editor-pane">
    <div id="editor-tools">
      <strong>DOT source</strong>
      {button('undo','undo','Undo')}{button('redo','redo','Redo')}
      {button('search','search','Find in DOT')}{button('settings','settings','Editor settings')}
    </div>
    <pre id="editor">{html.escape(dependencies)}</pre>
  </div>
  <div id="splitter" role="separator" aria-label="Resize editor" tabindex="0" aria-orientation="vertical"></div>
  <main id="review-pane">
    <div id="review" aria-label="Graph output"><div id="error" role="alert"></div></div>
    <div id="map-tools">
      <span id="summary"></span>
      <div id="zoom">
        {button("zoom-out","minus","Zoom out")}
        {button("zoom-fit","fit","Fit graph")}
        {button("zoom-in","plus","Zoom in")}
      </div>
    </div>
    <section id="inspector" aria-label="Node review">
      <div id="node-bar">
        <label id="node-picker">
          <strong id="label">Select a node</strong><code id="node-id"></code>{icon('down')}
          <select id="node-select" aria-label="Review node"></select>
        </label>
        <span id="note-count"></span>
        {button('collapse','down','Collapse review')}
      </div>
      <div id="details">
        <div class="neighbors">
          <h2>{icon('in')}Incoming <span id="in-count"></span></h2>
          <div id="incoming"></div>
        </div>
        <div class="neighbors">
          <h2>{icon('out')}Outgoing <span id="out-count"></span></h2>
          <div id="outgoing"></div>
        </div>
        <label id="writing"><span>{icon('note')}Note</span>
          <textarea id="note" rows="3" placeholder="Write a note…" aria-label="Node note"></textarea>
        </label>
      </div>
    </section>
  </main>
  <dialog id="share-dialog" aria-labelledby="share-title">
    <form method="dialog">
      <h1 id="share-title">Share review</h1>{button('close-share','close','Close')}
    </form>
    <p id="share-details"></p>
    <div><input id="shareurl" aria-label="Review link" readonly><button id="copy-link">Copy link</button></div>
  </dialog>
  <div id="status" role="status"></div>
  <div id="notice" role="status"></div>
  <template id="original-example">{html.escape(example)}</template>
{scripts}''')

