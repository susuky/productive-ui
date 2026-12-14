from pathlib import Path
s=Path('input/product/index.html').read_text()
icons={
 'compare':'<path d="M12 2v20M9 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h5M15 5h5a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-5"/><path fill="currentColor" stroke="none" d="M4 6h5v12H4z"/>',
 'pin':'<path d="m15 3 6 6M16 4l-6 5-4 .5-1 1 8.5 8.5 1-1 .5-4 5-6M9 15l-6 6"/>',
 'back':'<path d="M20 12H4m7-7-7 7 7 7"/>',
 'undo':'<path d="M4 10h10a6 6 0 1 1 0 12h-3M9 5l-5 5 5 5" transform="translate(0 -2)"/>',
 'open':'<path d="M3 17V5a1 1 0 0 1 1-1h5l3 3h7a1 1 0 0 1 1 1v2M3 19l2.5-9H22l-2.5 9H3z"/>',
 'save':'<path d="M4 4h12l4 4v12H4zM8 4v6h7V4M8 20v-6h8v6"/>',
 'download':'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 'grip':'<path d="m8 8-4 4 4 4m8-8 4 4-4 4"/>',
 'layers':'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 'tools':'<path d="M9 14C10 10 19 2 21 3s-5 12-9 13M4 16a4 4 0 1 1 7 4c-2 2-6 2-9 1 2-1 2-3 2-5Z"/>',
 'check':'<path d="m5 12 4 4L19 6"/>',
}
def svg(n):
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>'
s=s.replace('</head>','''    <link rel="stylesheet" href="compare.css">
    <script defer src="compare.js"></script>
</head>''')
s=s.replace('<div class="block attributes" id="action_attributes"></div>', '''<div class="block attributes" id="action_attributes"></div>
            <div class="proof-controls" id="proof-bar">''')
s=s.replace('''<span class="sr_only">Undo</span>
			</button>''','''@undo<span class="sr_only">Undo</span>
            </button>
            <button id="proof-redo" type="button" title="Redo" aria-label="Redo">@undo</button>
            <button id="proof-pin" type="button">@pin Pin before</button>
            <button id="proof-compare" type="button" aria-haspopup="dialog">@compare Compare</button>
            </div>''')
s=s.replace('id="undo_button"','id="undo_button" title="Undo"').replace('<span class="sr_only">Toggle Menu</span>','@tools<span class="sr_only">Drawing tools</span>',1).replace('<span class="sr_only">Toggle Menu</span>','@layers<span class="sr_only">Layers and panels</span>')
s=s.replace('</body>','''
    <div id="proof-notice" role="status" hidden></div>
    <dialog id="proof" aria-label="Compare before and after">
        <header>
            <button id="proof-exit" aria-label="Back to editor" title="Back to editor (Esc)">@back <span class="wide">Back to editor</span><span class="small">Edit</span></button>
            <div class="proof-modes pinned" role="group" aria-label="Compare view">
                <button data-view="before">Before</button>
                <button data-view="split">@compare Split</button>
                <button data-view="after">After</button>
            </div>
            <strong class="unpin">Before &amp; after</strong>
            <div id="proof-name"></div>
        </header>
        <div id="proof-stage">
            <div id="proof-art">
                <canvas id="proof-image" aria-label="Current artwork"></canvas>
                <div id="proof-slider" role="slider" tabindex="0" aria-label="Before and after divider" aria-valuemin="0" aria-orientation="horizontal">
                    <div id="proof-line"><b>@grip</b></div>
                </div>
                <div class="legend" aria-hidden="true">
                    <span>@pin Before</span>
                    <span>After</span>
                </div>
            </div>
        </div>
        <section class="proof-meta">
            <span id="proof-size"></span>
            <output class="pinned" id="proof-position"></output>
            <button class="pinned" id="proof-replace">@pin Replace before</button>
        </section>
        <p class="unpin" id="proof-hint">Pin the visible artwork, then edit and return to compare.</p>
        <footer class="proof-controls">
            <button id="proof-open" aria-label="Open comparison" title="Open a comparison JSON with editable layers">@open <span>Open<span class="open-label"> comparison</span></span></button>
            <input type="file" accept=".json,application/json" id="proof-file" hidden>
            <div class="pinned proof-actions">
                <button id="proof-save" title="Save editable layers, pinned image and divider in one JSON file">@save Save comparison</button>
                <button class="proof-primary" id="proof-download" title="Export a clean split at the original pixel size">@download Split PNG</button>
            </div>
            <button class="proof-primary unpin" id="proof-first">@pin Pin before</button>
        </footer>
        <div id="proof-message" role="status" hidden></div>
    </dialog>
</body>''')
for n in icons: s=s.replace('@'+n,svg(n))
Path('site/index.html').write_text(s)
