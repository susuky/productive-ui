from pathlib import Path
from html import escape
p=Path('site/index.html')
s=p.read_text()
opts=s[s.index('<label id="engine"'):s.index('<label id="raw"')].replace('Engine:', '<span>Engine</span>').replace('Format:', '<span>Format</span>')
s=s[:s.index('<body>')].replace('lang="utf-8"','lang="en"').replace('<title>', '<meta name="viewport" content="width=device-width, initial-scale=1"><title>')+'''<body>
<header id="options">
<a id="github-link" href="https://github.com/dreampuf/GraphvizOnline" target="_blank" aria-label="Graphviz Online on GitHub">
<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M7 6L23 15 7 24Z"/><g fill="white"><circle cx="7" cy="6" r="4"/><circle cx="7" cy="24" r="4"/><circle cx="23" cy="15" r="4"/></g></svg> <b>Graphviz</b></a>
<button id="toggle-btn" aria-controls="editor-pane"><span aria-hidden="true">〈/〉</span> DOT</button>
<button id="settings" aria-label="Layout and output settings" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M3 7H8m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg></button>
<div id="settings-panel">'''+opts+'''
<label id="raw"><input type="checkbox">Raw SVG</label>
</div>
<a id="download" aria-label="Download output" title="Download output"><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg><span>Download</span></a>
<button id="share" class="primary"><svg viewBox="0 0 24 24"><path d="M8 10l8-5M8 14l8 5"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/></svg>Share</button>
</header>
<aside id="editor-pane"><div class="filebar"><span id="filename">exhibit.dot</span><small id="status" role="status"></small></div>
<pre id="editor">'''+escape(Path('input/exhibit.dot').read_text())+'''</pre></aside>
<div id="splitter" title="Drag to resize · Double-click to split evenly"></div>
<main id="review-pane">
<div class="canvasbar">
<button id="find"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>Find node</button>
<span id="metrics"></span>
<button id="notes"><svg viewBox="0 0 24 24"><path d="M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h4"/></svg>Notes <span id="note-count">0</span></button>
<button id="graphback" hidden>View graph</button>
</div>
<div id="error" role="alert" hidden></div>
<section id="stage" aria-label="Graph">
<div id="review"></div>
<div id="zoom">
<button id="minus" aria-label="Zoom out">−</button><output id="scale">100%</output><button id="plus" aria-label="Zoom in">+</button>
<button id="fit" aria-label="Fit whole graph"><svg viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>Fit</button></div>
</section>
<section id="detail" aria-label="Node details" hidden>
<div class="caption">
<div id="identity" aria-live="polite"><strong id="name"></strong><span id="group"></span><code id="node-id"></code></div>
<div id="history"><button id="prev" aria-label="Previous node">←</button><button id="next" aria-label="Next node">→</button><button id="close-node" aria-label="Clear selection">×</button></div></div>
<div id="inspect">
<section id="trace">
<div class="row"><div class="segment" id="mode"><button data-mode="both">Both</button><button data-mode="in">Incoming</button><button data-mode="out">Outgoing</button></div>
<select aria-label="Trace depth" id="depth"><option value="1">Direct</option><option value="all">All paths</option></select></div>
<div id="links"></div>
</section>
<section id="writer">
<div class="row"><label for="note">Node note</label><span id="saved" role="status"></span><button id="retry" hidden>Retry</button><button id="clear">Clear</button></div>
<textarea id="note" placeholder="Leave a note…"></textarea>
</section></div>
</section>
</main>
<dialog id="picker" aria-labelledby="picktitle"><div class="row"><h2 id="picktitle"></h2><button class="dismiss" aria-label="Close">×</button></div>
<input id="query" type="search" placeholder="Label, group or DOT ID" aria-label="Find node or note">
<div id="results"></div></dialog>
<dialog id="handoff" aria-labelledby="handoff-title">
<div class="row"><h2 id="handoff-title">Share workspace</h2><button class="dismiss" aria-label="Close">×</button></div>
<p id="summary"></p>
<div class="segment"><button id="full" aria-pressed="true">DOT, notes & view</button><button id="only">DOT only</button></div>
<div class="row link"><input id="shareurl" aria-label="Share link" readonly><button id="copy" class="primary">Copy link</button></div>
<div id="feedback" role="status"></div>
<div class="row transfer"><a id="export">Export workspace</a><button id="import">Import workspace</button></div>
<input type="file" id="file" accept=".json,application/json" hidden>
<div id="preview" hidden><p id="confirm-text"></p><button id="confirm" class="primary">Replace workspace</button> <button id="cancel">Cancel</button></div>
</dialog>
'''+s[s.index('<script src="ace/'):]
p.write_text(s)
