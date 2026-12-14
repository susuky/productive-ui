from pathlib import Path
index = Path('site/index.html')
src = index.read_text()
src = src.replace('<script src="dist/bundle.js"></script>', '''<script src="dist/bundle.js"></script>
	<link rel="stylesheet" href="proof.css">
	<script src="proof.js" defer></script>''')
src = src.replace('<div class="submenu">\n\t\t\t<a class="logo" href="#">miniPaint</a>', '''<div id="proof-tools" role="group" aria-label="Before and after">
			<button id="proof-open" title="Open an image, miniPaint project or proof JSON (O)"><svg><use href="#i-open"/></svg>Open file</button>
			<button id="proof-pin" title="Pin the visible artwork as Before"><svg><use href="#i-pin"/></svg><canvas width="48" height="36" hidden></canvas><span>Pin before</span></button>
			<button id="proof-compare" aria-haspopup="dialog" title="Review Before and After"><svg><use href="#i-split"/></svg>Compare</button>
		</div>
		<div class="submenu">
			<a class="logo" href="#">miniPaint</a>''')
src = src.replace('</button>\n\t\t</div>\n\t\t\n\t\t<div class="sidebar_left"', '''</button>
			<button id="redo_button" type="button" title="Redo (Ctrl+Y)" aria-label="Redo"></button>
		</div>
		
		<div class="sidebar_left"''')
src = src.replace('class="undo_button" id="undo_button"', 'class="undo_button" id="undo_button" title="Undo (Ctrl+Z)"')
src = src.replace('Toggle Menu', 'Tools', 1).replace('Toggle Menu', 'Layers and panels')
src = src.replace('</body>', '''	<svg class="proof-icons" width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
		<symbol id="i-open" viewBox="0 0 24 24"><path d="M3 19V5h6l2 2h9v3M3 19l3-9h16l-3 9H3Z"/></symbol>
		<symbol id="i-pin" viewBox="0 0 24 24"><path d="m14 3 7 7-3 1-4 5v4L4 10h4l5-4Z M3 21l6-6"/></symbol>
		<symbol id="i-split" viewBox="0 0 24 24"><path d="M12 2v20M9 5H3v14h6M15 5h6v14h-6"/><path fill="currentColor" stroke="none" d="M15 5h6v14h-6Z"/></symbol>
		<symbol id="i-back" viewBox="0 0 24 24"><path d="M21 12H3m7-7-7 7 7 7"/></symbol>
		<symbol id="i-drag" viewBox="0 0 24 24"><path d="m8 8-4 4 4 4m8-8 4 4-4 4"/></symbol>
		<symbol id="i-download" viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5m-14 3v7h18v-7"/></symbol>
		<symbol id="i-layers" viewBox="0 0 24 24"><path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/></symbol>
	</svg>
	<dialog id="proof-confirm" aria-labelledby="proof-question">
		<h2 id="proof-question"></h2>
		<p id="proof-explain"></p>
		<div><button id="proof-cancel" autofocus>Cancel</button><button id="proof-yes"></button></div>
	</dialog>
	<dialog id="proof" aria-label="Before and after">
		<div class="proof-document">
			<button id="proof-back" aria-label="Back to editor"><svg><use href="#i-back"/></svg>Editor</button>
			<div class="proof-details"><strong id="proof-name"></strong><span id="proof-dimensions"></span></div>
		</div>
		<div class="proof-modes" role="group" aria-label="Review mode">
			<button data-view="before" aria-pressed="false">Before</button>
			<button data-view="split" aria-pressed="true"><svg><use href="#i-split"/></svg>Split</button>
			<button data-view="after" aria-pressed="false">After</button>
		</div>
		<div class="proof-stage">
			<div id="proof-picture">
				<div class="proof-legend" aria-hidden="true">
					<span><svg><use href="#i-pin"/></svg>Before</span>
					<span id="proof-position"></span>
					<span>After<svg><use href="#i-layers"/></svg></span>
				</div>
				<canvas id="proof-preview" role="img"></canvas>
				<div id="proof-divider" tabindex="0" role="slider" aria-label="Split position" aria-orientation="horizontal" aria-valuemin="0">
					<svg><use href="#i-drag"/></svg>
				</div>
			</div>
		</div>
		<div class="proof-actions">
			<button id="proof-save" title="Save layers, pinned Before and split in one JSON. Reopen with File → Open."><svg><use href="#i-layers"/></svg>Save project + proof</button>
			<button id="proof-export" title="Download the split as a full-resolution PNG"><svg><use href="#i-download"/></svg>Export split PNG</button>
		</div>
		<div role="status" class="proof-status"></div>
	</dialog>
	<div id="editor-status" role="status" class="proof-status"></div>
</body>''')
src = src.replace('<svg><use', '<svg aria-hidden="true"><use')
index.write_text(src)
