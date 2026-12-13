from pathlib import Path
import re
src=Path('input/product')
dest=Path('site')
old=(src/'index.html').read_text()
example=old.split('<pre id="editor">')[1].split('</pre>')[0]
deps=Path('input/dependencies.dot').read_text()
icons={
'menu':'M3 5h18M3 12h18M3 19h18',
'open':'M3 18V5h6l3 3h8v3M3 19h16l3-8H6Z',
'save':'M4 3h12l4 4v14H4z M8 3v6h8V3M8 21v-8h8v8',
'share':'M9 8H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2v-9a2 2 0 00-2-2h-4 M12 15V2m-4 4 4-4 4 4',
'diagram':'M9 3h6v5H9z M3 16h6v5H3z M15 16h6v5h-6z M12 8v4 M6 16v-4h12v4',
'split':'M3 4h18v16H3zM11 4v16',
'dot':'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
'undo':'m9 5-6 6 6 6M3 11h11c5 0 7 3 7 8',
'redo':'m15 5 6 6-6 6m6-6H10c-5 0-7 3-7 8',
'find':'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
'settings':'M3 5h3m4 0h11M3 12h10m4 0h4M3 19h4m4 0h10 M6 3h4v4H6zM13 10h4v4h-4zM7 17h4v4H7z',
'download':'M12 3v12m-5-5 5 5 5-5M3 14v6h18v-6',
'zoom-in':'M5 12h14M12 5v14','zoom-out':'M5 12h14',
'fit':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
'close':'m5 5 14 14m0-14L5 19',
'in':'M3 4v6a4 4 0 004 4h13m-5-5 5 5-5 5',
'out':'M3 19v-6a4 4 0 014-4h13m-5-5 5 5-5 5',
'note':'M4 3h16v12l-6 6H4z M14 21v-6h6M8 7h8M8 11h5',
'up':'m6 15 6-6 6 6','down':'m6 9 6 6 6-6'}
def ico(name):
 return f'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="{icons[name]}"/></svg>'
def button(id,title,icon=None,caption='',extra=''):
 return f'<button id="{id}" title="{title}" aria-label="{title}" {extra}>{ico(icon or id)}{caption}</button>'
views=''.join(button(id,label,icon,label,f'data-view="{icon}"') for id,label,icon in [('toggle-btn','Diagram','diagram'),('split','Split','split'),('dot','DOT','dot')])
labels=old.split('<div id="options">')[1].split('<label>')[0].replace('Engine:', '<span>Engine</span>').replace('Format:', '<span>Format</span>').replace(' Show raw output',' <span>Raw</span>').replace('<select>', '<select aria-label="Engine">',1).replace('<select>', '<select aria-label="Format">').replace('type="checkbox"','aria-label="Show raw output" type="checkbox"')
scripts=old[old.index('  <script src="ace/ace.js"'):].replace('<script src="main.js"', '<script src="review.js"></script>\n  <script src="main.js"')
page=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<title>Graphviz Online · Graph review</title>
<link rel="icon" href="brand.svg">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="review.css">
</head>
<body>
<header id="top">
 <button id="menu" aria-label="File menu and examples" title="File menu and examples" popovertarget="files"><img src="brand.svg" alt="" width="30" height="30"><strong>Graphviz<span>Online</span></strong>{ico('down')}</button>
 <nav id="editor-toggle" aria-label="Workspace view">{views}</nav>
 <span class="spacer"></span>
 {button('open','Open review',caption='<span>Open</span>')}
 {button('save','Save review',caption='<span>Save review</span>')}
 {button('share','Share',caption='Share')}
</header>
<div id="files" popover>
 <button id="import">{ico('open')}Open review file</button>
 <button id="save-as">{ico('save')}Save review file</button>
 <h2>Examples</h2>
 <button id="deps">Dependencies</button>
 <button id="original">Original Graphviz example</button>
 <a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" rel="noopener" target="_blank">GraphvizOnline on GitHub</a>
</div>
<input type="file" id="file" accept="application/json,.json" hidden>
<dialog id="sharebox" aria-labelledby="share-title">
 <form method="dialog"><h2 id="share-title">Share review</h2>{button('close','Close')}</form>
 <p id="shared"></p>
 <div class="line"><input id="shareurl" readonly aria-label="Review link"><button id="copy">Copy link</button></div>
 <p id="copied" role="status"></p>
</dialog>
<main>
<section id="editor-pane" aria-label="DOT editor">
 <div id="tools">
 <button id="examples" popovertarget="files" title="File menu and examples">{ico('dot')}<span id="document-name">dependencies.dot</span>{ico('down')}</button>
 <span class="spacer"></span>
 {button('undo','Undo')}{button('redo','Redo')}{button('find','Search')}{button('settings','Editor settings')}
 </div>
 <pre id="editor">{deps}</pre>
 <div id="syntax" role="alert" hidden></div>
</section>
<div id="splitter" role="separator" aria-label="Editor width" aria-orientation="vertical" tabindex="0"></div>
<section id="review-pane" aria-label="Graph review">
 <div id="options">
 {labels}
 <span class="spacer"></span>
 <a id="download" aria-label="Download graph" title="Download graph">{ico('download')}<span>Download</span></a>
 </div>
 <div id="canvas">
 <div id="review"><div id="error" role="alert"></div></div>
 <div id="zoom">{button('zoom-out','Zoom out')}{button('fit','Fit graph')}{button('zoom-in','Zoom in')}</div>
 </div>
 <aside id="inspect" aria-label="Node review" hidden>
  <div class="line" id="heading">
   <div id="picker">
    <div class="line" id="identity"><b id="name"></b><code id="key"></code>{ico('down')}</div>
    <select id="nodes" aria-label="Selected node"></select>
   </div>
   <span class="spacer"></span>
   <span id="count"></span>
   <button id="fold" aria-label="Collapse review" aria-expanded="true">{ico('down')}</button>
  </div>
  <div id="details">
   <div id="adjacent">
    <section id="incoming"><h3>{ico('in')}Incoming <span></span></h3><div></div></section>
    <section id="outgoing"><h3>{ico('out')}Outgoing <span></span></h3><div></div></section>
   </div>
   <div id="notes">
    <label for="note">{ico('note')}Node note <span id="save-state" role="status"></span></label>
    <textarea rows="3" id="note" placeholder="Add a note…" spellcheck="true"></textarea>
   </div>
  </div>
 </aside>
</section>
</main>
<div id="status" role="status"></div>
<template id="original-dot">{example}</template><template id="dependency-dot">{deps}</template>
{scripts}'''
(dest/'index.html').write_text(page)
(dest/'brand.svg').write_text('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect width="36" height="36" rx="9" fill="#4135b9"/><path d="m10 18 15-9m-15 9 15 9" stroke="#fff" stroke-width="2.4"/><circle cx="10" cy="18" r="4.5" fill="#fff"/><circle cx="25" cy="9" r="4" fill="#69f4ca"/><circle cx="25" cy="27" r="4" fill="#ffd399"/></svg>''')
