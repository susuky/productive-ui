from pathlib import Path
p = Path('site/index.html')
s=Path('input/product/index.html').read_text()
s=s.replace('</head>', '''	<link rel="stylesheet" href="src/css/proof.css">
	<script defer src="src/js/proof.js"></script>
</head>''')
s=s.replace('</nav>', '''</nav>
		<button id="other-menus" type="button" aria-label="More menus" aria-expanded="false" aria-controls="main_menu">
			<svg class="proof-icon" aria-hidden="true"><use href="#more-icon"></use></svg>
		</button>
		<button id="proof-access" class="proof-button" type="button" title="Pin the current visible artwork as Before">
			<canvas id="proof-thumb" width="44" height="32" hidden aria-hidden="true"></canvas>
			<svg class="proof-icon" aria-hidden="true"><use href="#pin-icon"></use></svg>
			<span>Pin before</span>
		</button>''')
s=s.replace('''<span class="sr_only">Undo</span>
			</button>''','''<span class="sr_only">Undo</span>
			</button>
			<button id="redo_button" class="undo_button" title="Redo" type="button">
				<span class="sr_only">Redo</span>
			</button>''')
s=s.replace('<span class="sr_only">Toggle Menu</span>', '''<svg class="proof-icon" aria-hidden="true"><use href="#tools-icon"></use></svg>
			<span class="sr_only">Drawing tools</span>''',1)
s=s.replace('<span class="sr_only">Toggle Menu</span>', '''<svg class="proof-icon" aria-hidden="true"><use href="#layers-icon"></use></svg>
			<span class="sr_only">Layers and colors</span>''')
s=s.replace('</body>', '''	<div class="proof-notice" id="proof-notice" role="status" hidden></div>
	<dialog id="proof" aria-label="Before and after">
		<header>
			<button class="proof-button" type="button" id="resume" title="Back to editor (Esc)">
				<svg class="proof-icon" aria-hidden="true"><use href="#back-icon"></use></svg>
				<span class="proof-wide">Back to editor</span><span class="proof-small">Edit</span>
			</button>
			<span id="proof-size"></span>
			<button type="button" class="proof-button primary" id="export-split">
				<svg class="proof-icon" aria-hidden="true"><use href="#export-icon"></use></svg>
				Export split PNG
			</button>
		</header>
		<div class="proof-modes" role="group" aria-label="Artwork view">
			<button class="proof-button" type="button" data-mode="before">Before</button>
			<button class="proof-button" type="button" data-mode="split">
				<svg class="proof-icon" aria-hidden="true"><use href="#split-icon"></use></svg>
				Split
			</button>
			<button class="proof-button" type="button" data-mode="after">After</button>
		</div>
		<div id="proof-space">
			<div id="proof-frame">
				<div class="proof-labels" aria-hidden="true">
					<span><svg class="proof-icon"><use href="#pin-icon"></use></svg>Before</span>
					<span id="proof-position"></span>
					<span>After</span>
				</div>
				<div id="proof-images" class="transparent-grid"></div>
				<div id="proof-slider" role="slider" aria-label="Before and after divider" aria-valuemin="0" tabindex="0" autofocus>
					<span id="proof-line">
						<svg viewBox="0 0 28 28" aria-hidden="true"><path d="m10 9-5 5 5 5M18 9l5 5-5 5"/></svg>
					</span>
				</div>
			</div>
		</div>
		<footer>
			<button class="proof-button" type="button" id="repin">
				<svg class="proof-icon" aria-hidden="true"><use href="#pin-icon"></use></svg>
				Replace before
			</button>
			<span class="proof-wide">Project JSON includes layers, the pinned image and split position.</span>
			<button class="proof-button" type="button" id="save-proof" title="Save layers, Before and split as one miniPaint JSON file">
				<svg class="proof-icon" aria-hidden="true"><use href="#save-icon"></use></svg>
				Save project
			</button>
		</footer>
		<div class="proof-notice" id="proof-message" role="status" hidden></div>
		<dialog id="replace-proof" aria-labelledby="replace-title">
			<h2 id="replace-title">Replace before?</h2>
			<p>The current visible artwork will become your new Before. This replaces the pinned image.</p>
			<form method="dialog">
				<button class="proof-button" value="cancel" autofocus>Cancel</button>
				<button class="proof-button primary" value="replace">Replace before</button>
			</form>
		</dialog>
	</dialog>
	<svg class="proof-symbols" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
		<symbol id="pin-icon" viewBox="0 0 24 24"><path d="m14 3 7 7m-8-6L9 9l-4 1 9 9 1-4 5-6M9.5 14.5 3 21"/></symbol>
		<symbol id="split-icon" viewBox="0 0 24 24"><path d="M12 2v20M8.5 5H3v14h5.5m7 0H21V5h-5.5"/></symbol>
		<symbol id="export-icon" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></symbol>
		<symbol id="save-icon" viewBox="0 0 24 24"><path d="M4 3h12l5 5v13H3V3h1Zm3 0v6h9V3M7 21v-7h10v7"/></symbol>
		<symbol id="back-icon" viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></symbol>
		<symbol id="layers-icon" viewBox="0 0 24 24"><path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/></symbol>
		<symbol id="tools-icon" viewBox="0 0 24 24"><path d="M8 13 18 3c2-2 5 1 3 3L11 16M3 20c4-1 0-5 5-7l3 3c-1 5-5 5-8 4Z"/></symbol>
		<symbol id="more-icon" viewBox="0 0 24 24"><path stroke-width="3.5" d="M5 12h.01M12 12h.01M19 12h.01"/></symbol>
	</svg>
</body>''')
p.write_text(s)
