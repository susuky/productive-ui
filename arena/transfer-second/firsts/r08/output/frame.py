from pathlib import Path
src=Path('input/product/index.html').read_text()
engine=src.split('<select>')[1].split('</select>')[0]
fmt=src.split('<select>')[2].split('</select>')[0]
scripts=src[src.index('<script src='):]
dot=Path('input/exhibit.dot').read_text()
Path('site/index.html').write_text(f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Graphviz Online</title>
<link rel="stylesheet" href="style.css"></head>
<body>
<header id="options">
<a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" title="Graphviz Online on GitHub" aria-label="Graphviz Online on GitHub" data-icon="graph">Graphviz<span>Online</span></a>
<button id="toggle-btn" aria-controls="editor-pane" title="Toggle DOT editor" aria-label="Toggle DOT editor" data-icon="code"><span>DOT</span></button>
<label id="engine"><span>Engine</span><select aria-label="Layout engine">{engine}</select></label>
<label id="format"><span>Format</span><select aria-label="Output format">{fmt}</select></label>
<label id="raw" title="Show raw output"><input type="checkbox" aria-label="Show raw output"><span>Raw</span></label>
<a id="download" title="Download output" aria-label="Download output" data-icon="download"><span>Download</span></a>
<button id="share" data-icon="share">Share</button>
</header>
<main>
<section id="editor-pane" aria-label="DOT source">
<div class="bar"><b data-icon="file" id="filename"></b><span id="status" role="status"></span></div>
<pre id="editor">{dot}</pre></section>
<div id="splitter" title="Drag to resize, double click to reset"></div>
<section id="review-pane" aria-label="Graph workspace">
<div id="canvas">
<div id="review"></div>
<div id="finderbar"><button id="find" data-icon="search">Find node <kbd>⌘ K</kbd></button><button id="notes" data-icon="note">Notes <b id="count">0</b></button></div>
<div id="error" role="alert" hidden></div>
<div id="viewtools"><small id="stats"></small><div id="zoom"><button id="minus" title="Zoom out" aria-label="Zoom out" data-icon="minus"></button><button id="fit" title="Fit graph" aria-label="Fit graph" data-icon="fit"></button><button id="plus" title="Zoom in" aria-label="Zoom in" data-icon="plus"></button></div></div>
</div>
<section id="inspector" aria-label="Selected node" hidden>
<div class="heading">
<button id="locate" data-icon="target" aria-label="Center selected node" title="Center selected node"></button>
<div id="identity"><strong id="name"></strong> <span id="group"></span> <code id="nodeid"></code></div>
<select id="depth" aria-label="Trace distance"><option value="all">All paths</option><option value="direct">Direct</option></select>
<button data-icon="x" id="clear" title="Clear selection" aria-label="Clear selection"></button>
</div>
<div class="detail">
<div class="routes upstream"><button id="up" data-icon="in"></button><div id="ins"></div></div>
<div class="routes downstream"><button id="down" data-icon="out"></button><div id="outs"></div></div>
<div class="memo"><div><label for="note" data-icon="note">Note</label><small id="saved" role="status"></small><button id="undo" hidden>Undo</button><button id="delete" data-icon="trash" aria-label="Delete note" title="Delete note"></button></div>
<textarea id="note" placeholder="Write a note…" rows="3"></textarea></div>
</div>
</section>
</section>
</main>
<dialog id="browse" aria-labelledby="browseTitle"><div class="heading"><h2 id="browseTitle">Find node</h2><button data-icon="x" aria-label="Close" class="close"></button></div>
<input type="search" id="query" aria-label="Filter nodes" placeholder="Search label or DOT ID"><div id="results"></div></dialog>
<dialog id="sharing" aria-labelledby="shareTitle"><div class="heading"><h2 id="shareTitle">Share graph</h2><button data-icon="x" aria-label="Close" class="close"></button></div>
<label><input id="include" type="checkbox" checked> Include notes and reading position</label>
<div class="line"><input id="shareurl" readonly aria-label="Share link"><button id="copy">Copy link</button></div>
<hr><h3>Workspace file</h3><p id="summary"></p>
<div class="line"><button id="export" data-icon="download">Save file</button><button id="import" data-icon="file">Open file</button><input type="file" accept=".json,application/json" hidden id="file"></div>
<p id="transfer" role="status"></p></dialog>
{scripts}""")
