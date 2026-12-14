from pathlib import Path
import html,re
source=Path("input/product/index.html").read_text()
def find(r):return re.search(r,source,re.S)[1]
icons={
'graph':'M5 5h14M5 5l7 14 7-14M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M15 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
'code':'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
'download':'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
'open':'M3 19V5h7l2 3h8v4M3 19l3-7h16l-3 7H3',
'save':'M4 3h12l5 5v13H3V3h1m3 0v6h9V3M7 21v-8h10v8',
'share':'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 1 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
'more':'M5 6h14M5 12h14M5 18h14',
'examples':'M4 3h12v14H4zM8 21h12V7',
'close':'M6 6l12 12M18 6 6 18',
'undo':'M4 11h10a6 6 0 0 1 6 6v2M9 6l-5 5 5 5',
'redo':'M20 11H10a6 6 0 0 0-6 6v2m11-13 5 5-5 5',
'find':'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
'settings':'M4 7h4m6 0h6M4 17h9m5 0h2M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
'fit':'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
'minus':'M5 12h14','plus':'M5 12h14M12 5v14',
'up':'m6 15 6-6 6 6', 'down':'m6 9 6 6 6-6',
'in':'M4 5v4a6 6 0 0 0 6 6h10m-5-5 5 5-5 5',
'out':'M4 19v-4a6 6 0 0 1 6-6h10m-5-5 5 5-5 5',
'note':'M5 3h14v12l-6 6H5zM13 21v-6h6M9 8h6M9 11h4',
'copy':'M8 8h12v13H8zM4 16V3h11',
'next':'m9 5 7 7-7 7'}
svg='<svg aria-hidden="true" style="position:absolute;width:0;height:0">'+''.join(f'<symbol id="i-{k}" viewBox="0 0 24 24"><path d="{v}"/></symbol>' for k,v in icons.items())+'</svg>'
page='''<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'">
<title>Graphviz Online · Graph review</title>
<link rel="stylesheet" href="style.css">
<link rel="icon" href="data:,">
</head>
<body>
@icons
<header id="top">
  <div class="brand">:graph: <span>Graphviz<span>Online</span></span></div>
  <div id="editor-toggle">
    <button id="diagram-btn">Diagram</button>
    <button id="toggle-btn">:code: DOT</button>
  </div>
  <div id="options">
    <button id="examples">:examples: Examples</button>
    <label id="engine">Engine @engine</label>
    <label id="format">Format @format</label>
    <label id="raw"><input type="checkbox"> <span>Show raw output</span></label>
    <a id="download" aria-disabled="true">:download: Download</a>
    <button id="open">:open: Open review</button>
    <button id="save">:save: Save review</button>
  </div>
  <button id="share" class="primary">:share: Share</button>
  <button id="menu" class="square" title="Graph options" aria-label="Graph options" aria-expanded="false" aria-controls="options">:more:</button>
</header>
<div id="error" role="alert" hidden></div>
<main>
  <section id="editor-pane" aria-label="DOT editor">
    <div class="bar">
      <strong>DOT source</strong>
      <div class="tools">
        <button data-command="undo" title="Undo" aria-label="Undo">:undo:</button>
        <button data-command="redo" title="Redo" aria-label="Redo">:redo:</button>
        <button data-command="find" title="Find" aria-label="Find">:find:</button>
        <button data-command="showSettingsMenu" title="Editor settings" aria-label="Editor settings">:settings:</button>
      </div>
    </div>
    <pre id="editor">@graph</pre>
  </section>
  <div id="splitter" role="separator" aria-orientation="vertical" aria-label="Resize DOT editor" tabindex="0"></div>
  <section id="review-pane" aria-label="Graph review">
    <div class="canvas">
      <div class="bar">
        <strong id="view-title">Diagram</strong><span id="counts"></span>
        <div class="tools" id="zoom">
          <button aria-label="Zoom out" title="Zoom out" id="minus">:minus:</button>
          <button aria-label="Zoom in" title="Zoom in" id="plus">:plus:</button>
          <button aria-label="Fit diagram" title="Fit diagram" id="fit">:fit:</button>
        </div>
        <button id="return" hidden>Show diagram</button>
      </div>
      <div id="review"></div>
    </div>
    <section id="inspector" aria-label="Selected node">
      <div class="bar" id="nodebar">
        <button id="choose" aria-haspopup="dialog"><span id="selected">Select a node</span><code id="node-id"></code>:down:</button>
        <button id="notes" title="View notes">:note: <span id="total">0 notes</span></button>
        <button id="collapse" aria-label="Hide details" aria-expanded="true" class="square">:down:</button>
      </div>
      <div id="details">
        <div id="connections">
          <section id="incoming"><h2>:in: <span>Incoming</span> <b></b></h2><div></div></section>
          <section id="outgoing"><h2>:out: <span>Outgoing</span> <b></b></h2><div></div></section>
        </div>
        <section id="annotation"><h2><label for="note">Node note</label><span id="note-status"></span></h2>
          <textarea id="note" placeholder="Write a note…" rows="4" disabled></textarea>
        </section>
      </div>
    </section>
  </section>
</main>
<input id="file" type="file" accept=".json,.dot,.gv,application/json,text/plain" hidden>
<dialog id="share-dialog">
  <div class="bar"><h1>Share graph</h1><button class="square close" aria-label="Close">:close:</button></div>
  <label class="check"><input type="checkbox" id="include" checked> Include notes and selected node</label>
  <div class="copyrow"><input id="shareurl" aria-label="Share URL" readonly><button id="copy" class="primary">:copy: Copy link</button></div>
  <p id="copy-message" role="status">Open the link on another device to continue.</p>
</dialog>
<dialog id="examples-dialog">
  <div class="bar"><h1>Examples</h1><button class="square close" aria-label="Close">:close:</button></div>
  <button class="item" id="dependencies">Dependencies :next:</button>
  <button class="item" id="original">Original GraphvizOnline example :next:</button>
  <p>Opening an example starts a new review. Use Back to return here.</p>
</dialog>
<dialog id="list">
  <div class="bar"><h1 id="list-title">Nodes</h1><button class="square close" aria-label="Close">:close:</button></div>
  <input type="search" id="filter" placeholder="Find by name or ID" aria-label="Find node">
  <div id="results"></div>
</dialog>
<template id="original-dot">@original</template>
<div id="status" role="status"></div>
@scripts
</body>
</html>'''
page=page.replace('@icons',svg).replace('@graph',html.escape(Path("input/dependencies.dot").read_text())).replace('@original',find('<pre id="editor">(.*?)</pre>')).replace('@engine',find('<label id="engine">.*?(<select>.*?</select>)')).replace('@format',find('<label id="format">.*?(<select>.*?</select>)')).replace('@scripts',find('(<script src="ace/ace.js".*?</script>.*)</body>').replace('<script src="main.js"', '<script src="review.js"></script>\n  <script src="main.js"'))
for name in icons:
    page=page.replace(':'+name+':',f'<svg class="icon" aria-hidden="true"><use href="#i-{name}"/></svg>')
Path("site/index.html").write_text(page)
