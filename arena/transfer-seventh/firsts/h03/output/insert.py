from pathlib import Path
root = Path("site/index.html")
src = Path("input/product/index.html").read_text()
src = src.replace('maximum-scale=1.0, user-scalable=0', 'viewport-fit=cover')
src = src.replace('<script src="dist/bundle.js"></script>','''<script src="dist/bundle.js"></script>
	<link rel="stylesheet" href="src/css/proof.css">
	<script defer src="src/js/proof.js"></script>''')
src = src.replace('<div class="submenu">','''<div class="submenu">
			<div id="proof-actions" role="group" aria-label="Before and after">
				<button type="button" id="pin-before" title="Pin the visible artwork as Before">
					<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3h12m-2 0v6l3 4v2H5v-2l3-4V3m4 12v7"/></svg>
					Pin before
				</button>
				<button type="button" id="review-proof" aria-haspopup="dialog" title="Compare the pinned image with your current work" hidden>
					<canvas width="72" height="46" aria-hidden="true"></canvas>
					<span>Compare</span>
					<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2v20M8 5H3v14h5m8 0h5V5h-5M5 12h3m8 0h3"/></svg>
				</button>
			</div>''')
src = src.replace('</body>','''	<dialog id="proof" aria-label="Before and after comparison">
		<header>
			<button type="button" id="proof-back" title="Back to editor (Esc)">
				<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg> Editor
			</button>
			<div id="proof-title"><strong></strong><span></span></div>
			<button type="button" id="proof-repin" title="Use the latest visible artwork as Before">
				<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3h12m-2 0v6l3 4v2H5v-2l3-4V3m4 12v7"/></svg>
				Replace before
			</button>
		</header>
		<div id="proof-modes" role="group" aria-label="View">
			<button type="button" data-proof="before">Before</button>
			<button type="button" data-proof="split" aria-pressed="true">
				<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2v20M8 5H3v14h5m8 0h5V5h-5M5 12h3m8 0h3"/></svg> Split
			</button>
			<button type="button" data-proof="after">After</button>
		</div>
		<div id="proof-stage">
			<div id="proof-art">
				<div id="proof-images" class="transparent-grid"></div>
				<div id="proof-divider" role="slider" aria-label="Before and after divider" tabindex="0" aria-valuemin="0" autofocus>
					<svg aria-hidden="true" viewBox="0 0 32 32"><path d="M11 11l-5 5 5 5m10 0 5-5-5-5"/></svg>
				</div>
				<div id="proof-precision">
					<button type="button" aria-label="Move divider left one pixel" title="Move divider left one pixel">−</button>
					<output aria-label="Divider position"></output>
					<button type="button" aria-label="Move divider right one pixel" title="Move divider right one pixel">+</button>
				</div>
			</div>
		</div>
		<footer>
			<button type="button" id="proof-project" title="Save editable layers, Before and split position in one miniPaint JSON">
				<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 3v18h16V7l-4-4H4zm3 0v6h9V3M8 21v-7h8v7"/></svg>
				Save project
			</button>
			<button type="button" id="proof-export" title="Download the split image with no controls or divider">
				<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>
				Export split PNG
			</button>
		</footer>
		<div role="status" class="proof-notice" hidden></div>
		<dialog id="confirm-pin" aria-labelledby="pin-question">
			<h2 id="pin-question">Replace before?</h2>
			<div id="pin-pair"><figure><canvas></canvas><figcaption>Before</figcaption></figure>
				<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>
				<figure><canvas></canvas><figcaption>Current</figcaption></figure>
			</div>
			<form method="dialog">
				<button type="submit" value="cancel" autofocus>Cancel</button>
				<button type="submit" value="replace">Pin current</button>
			</form>
		</dialog>
	</dialog>
	<div id="pin-notice" role="status" class="proof-notice" hidden></div>
</body>''')
src = src.replace('id="left_mobile_menu_button"', 'aria-label="Tools" id="left_mobile_menu_button"').replace('id="mobile_menu_button"', 'aria-label="Layers and colors" id="mobile_menu_button"')
root.write_text(src)
