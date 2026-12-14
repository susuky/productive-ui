from pathlib import Path
p=Path('site/index.html')
s=p.read_text().replace(', maximum-scale=1.0, user-scalable=0','')
s=s.replace('</head>', '''	<link rel="stylesheet" href="src/css/compare.css">
	<script defer src="src/js/compare.js"></script>
</head>''')
s=s.replace('<div class="submenu">','''<div id="proof-tools" role="group" aria-label="Before and after">
			<button id="pin-before" title="Pin visible artwork as Before">
				<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M14 3l7 7-2 2-2-1-5 6-5-5 6-5-1-2zM5 10l9 9M9.5 14.5L3 21"/></svg>
				<canvas hidden id="pin-thumb" width="64" height="48"></canvas>
				<span>Pin before</span>
			</button>
			<button id="compare" aria-haspopup="dialog" disabled>
				<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M12 2v20M6 15l3-3m7-3h2m-2 3h2m-2 3h2"/></svg>
				Compare
			</button>
		</div>

		<div class="submenu">''')
s=s.replace('<div class="mobile_menu">','''<div id="notice" role="status"></div>
	<dialog id="review" aria-label="Compare artwork">
		<header>
			<button id="back-editor" title="Back to editor (Esc)">
				<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m10 5-7 7 7 7M4 12h17"/></svg>
				Edit
			</button>
			<div class="modes" role="group" aria-label="View">
				<button data-view="before">Before</button>
				<button data-view="split">Split</button>
				<button data-view="after">After</button>
			</div>
			<button id="new-pin">Replace before</button>
		</header>
		<section id="mat" aria-label="Artwork">
			<div id="art">
				<canvas id="proof-pixels" aria-label="Comparison preview"></canvas>
				<div id="seam" role="slider" tabindex="0" aria-label="Divider position" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100">
					<div class="grip"><svg viewBox="0 0 32 16" aria-hidden="true"><path d="m8 4-4 4 4 4M24 4l4 4-4 4M14 3v10m4-10v10"/></svg></div>
				</div>
			</div>
		</section>
		<footer>
			<div id="proof-meta">
				<span id="dimensions"></span>
				<span id="readout"></span>
			</div>
			<div class="save-actions">
				<button id="save-project" title="Save editable JSON with layers, Before and divider">
					<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></svg>
					Save project
				</button>
				<button id="export-proof">
					<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/></svg>
					Export split PNG
				</button>
			</div>
		</footer>
		<div id="save-status" role="status"></div>
	</dialog>
	<dialog id="replace-confirm" aria-labelledby="replace-title">
		<h2 id="replace-title">Replace Before?</h2>
		<p>The current visible artwork will replace your pinned image.</p>
		<form method="dialog">
			<button value="cancel" autofocus>Cancel</button>
			<button value="replace">Replace</button>
		</form>
	</dialog>
	<div class="mobile_menu">''')
s=s.replace('<span class="sr_only">Toggle Menu</span>', '''<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 15c-5-1-3 5-6 6 4 1 10 0 8-4m-2-3L19 3q4-2 2 2L11 17z"/></svg><span class="sr_only">Drawing tools</span>''',1).replace('<span class="sr_only">Toggle Menu</span>', '''<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></svg><span class="sr_only">Layers and colors</span>''')
s=s.replace('<div class="mobile_menu">','''<button id="more-menus" aria-controls="main_menu" aria-expanded="false" aria-label="More menus">
		<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
	</button>
	<div class="mobile_menu">''')
s=s.replace('<div class="sidebar_left"','''<button type="button" id="redo-button" aria-label="Redo" title="Redo"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 3 6 6-6 6m5-6h-9a7 7 0 0 0-7 7v4"/></svg></button>
		<div class="sidebar_left"''')
s=s.replace('''		</div>

		<button type="button" id="redo-button"''','''			<button type="button" id="redo-button"''').replace('''		<div class="sidebar_left"''','''		</div>
		<div class="sidebar_left"''')
p.write_text(s)
