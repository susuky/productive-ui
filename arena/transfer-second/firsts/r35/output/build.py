from pathlib import Path
import html
original=Path('input/product/index.html').read_text()
def options(k):
    return original.split('id="'+k+'"')[1].split('<select>')[1].split('</select>')[0]
def icon(d):
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'
markup='''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, interactive-widget=resizes-content">
<title>Graphviz Online · Graph notes</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header>
<a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" aria-label="Graphviz Online on GitHub" title="Graphviz Online on GitHub"><svg viewBox="0 0 34 32" aria-hidden="true"><path d="M8 8 26 16 8 24V8" stroke="#68dfc6" stroke-width="2.3" fill="none"/><circle cx="8" cy="7" r="5.2" fill="#68dfc6"/><circle cx="26" cy="16" r="5.2" fill="#effffa"/><circle cx="8" cy="25" r="5.2" fill="#68dfc6"/></svg>Graphviz<span>Online</span></a>
<button id="toggle-btn" title="Toggle DOT editor" aria-controls="editor-pane">'''+icon('M8 6 2 12l6 6M16 6l6 6-6 6M14 3l-4 18')+'''<span>Editor</span></button>
<div class="spacer"></div>
<input id="file" type="file" accept=".json,.gv,.dot,application/json,text/plain" hidden>
<button id="import" title="Open DOT or graph notes file" aria-label="Open DOT or graph notes file">'''+icon('M3 18V5h7l2 3h9v3M3 19l3-8h16l-3 8H3Z')+'''<span>Open</span></button>
<a id="download" download aria-label="Download output" title="Download output">'''+icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')+'''<span>Download</span></a>
<button id="share">'''+icon('M9 8l5-5 5 5M14 3v13M8 8H4v13h16V11')+'''Share</button>
</header>
<main>
<section id="editor-pane" aria-label="DOT source">
<div class="sourcebar">'''+icon('M14 2H5v20h14V7zM14 2v6h5M9 13h6M9 17h4')+'''<strong id="filename">exhibit.dot</strong><div class="spacer"></div><button id="download-dot" title="Download DOT" aria-label="Download DOT">'''+icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')+'''</button></div>
<pre id="editor">'''+html.escape(Path('input/exhibit.dot').read_text())+'''</pre>
<div class="foot"><span id="cursor"></span><span class="spacer"></span>DOT</div>
</section>
<div id="splitter" role="separator" aria-orientation="vertical" aria-label="Editor width" tabindex="0"></div>
<section id="review-pane" aria-label="Graph preview">
<div id="options">
<label id="engine"><span>Engine</span><select aria-label="Engine">'''+options('engine')+'''</select></label>
<label id="format"><span>Format</span><select aria-label="Format">'''+options('format')+'''</select></label>
<label id="raw" title="Show raw output"><input type="checkbox">Raw<span> output</span></label>
<div class="spacer"></div>
<span id="summary"></span>
</div>
<div id="stage">
<div id="review"></div>
<div id="zoom">
<button id="minus" title="Zoom out" aria-label="Zoom out">−</button>
<button id="fit" title="Fit graph" aria-label="Fit graph">'''+icon('M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5')+'''</button>
<button id="plus" title="Zoom in" aria-label="Zoom in">+</button>
</div>
<button id="locate" title="Center selected node" aria-label="Center selected node">'''+icon('M12 2v4M12 18v4M2 12h4M18 12h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0')+'''</button>
<div id="error" role="alert" hidden></div>
</div>
<section id="inspector" aria-label="Selected node">
<div class="nodebar">
<button id="back" aria-label="Back to previous node" title="Back to previous node">'''+icon('M20 12H4m7-7-7 7 7 7')+'''</button>
<label class="picker">
<strong id="picked"></strong><code id="id"></code>'''+icon('M6 9l6 6 6-6')+'''
<select aria-label="Select node by label or DOT ID" id="nodes"></select></label>
<div class="spacer"></div>
<div class="range" role="group" aria-label="Trace distance"><button id="direct">Direct</button><button id="paths">All paths</button></div>
</div>
<div class="details">
<section class="links upstream"><button id="incoming" title="Highlight incoming paths">'''+icon('M3 4h5l5 8h8m-5-5 5 5-5 5M3 20h5l5-8')+'''<span>Incoming</span><b></b></button><div id="from"></div></section>
<section class="links downstream"><button id="outgoing" title="Highlight outgoing paths">'''+icon('M3 12h6l6-7h6m-4-4 4 4-4 4M9 12l6 7h6m-4-4 4 4-4 4')+'''<span>Outgoing</span><b></b></button><div id="to"></div></section>
<section id="notes">
<div class="notehead"><label for="note">'''+icon('M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h4')+'''Node note</label><span class="spacer"></span><small id="saved" role="status"></small><button id="undo" aria-label="Undo note edit" title="Undo note edit">'''+icon('M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2')+'''</button><button id="redo" aria-label="Redo note edit" title="Redo note edit">'''+icon('M15 4l6 6-6 6M21 10H10a7 7 0 0 0-7 7v2')+'''</button></div>
<textarea id="note" rows="3" spellcheck="true"></textarea>
</section>
</div>
</section>
</section>
</main>
<dialog id="handoff" aria-labelledby="share-title">
<form method="dialog"><h2 id="share-title">Share graph</h2><button aria-label="Close" title="Close">×</button></form>
<p id="shareinfo"></p>
<label for="shareurl">Link with DOT, notes and current view</label>
<div class="copyrow"><input readonly id="shareurl"><button id="copy">Copy link</button></div>
<div id="transfer"><button id="bundle">Download graph notes (.json)</button><button id="load">Open file</button></div>
</dialog>
<div id="status" role="status" hidden></div>
'''+original[original.index('  <script src="ace/ace.js"'):]
Path('site/index.html').write_text(markup)
