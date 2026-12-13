from pathlib import Path
site=Path('site')
html=Path('input/index.html').read_text()
def swap(a,b):
    global html
    assert a in html,a
    html=html.replace(a,b)
swap('<span id="project"></span>', '<span id="project"></span>')
swap('disabled><svg', 'disabled><svg aria-hidden="true"')
swap('</svg>Undo','</svg><span>Undo</span>')
swap('id="undo"','id="undo" aria-label="Undo"')
swap('<div class="menu">','<div class="menu"><strong id="filename"></strong>')
swap('Export JSON</button>', 'Export JSON</button><span id="scope"></span>')
swap('Import JSON</button>', 'Import JSON</button>')
swap('id="download"','id="download" title="Download current sheet as SVG"')
swap('id="print"', 'id="print" title="Print current sheet at actual size"')
swap('<span>A4 · 210 × 297 mm</span>', '''<div class="zoom" role="group" aria-label="Sheet zoom">
          <button id="minus" title="Zoom out" aria-label="Zoom out"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
          <button id="fit" title="Fit whole sheet" aria-label="Fit whole sheet">Fit</button>
          <button id="plus" title="Zoom in" aria-label="Zoom in"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button>
        </div>''')
swap('<div class="board">','<div class="board"><div class="surface">')
swap('xmlns="http://www.w3.org/2000/svg"','xmlns="http://www.w3.org/2000/svg" tabindex="0" aria-description="Arrow keys move the selected sticker by 1 mm. Hold Shift for 0.1 mm."')
swap('</svg>\n      </div>\n      <div class="foot"><span class="key">5 mm safe area</span><span id="status" role="status"></span></div>', '''</svg></div>
      </div>
      <div class="foot"><span class="spec">A4<span> · 210 × 297 mm</span></span><span class="key">5 mm safe area</span><button id="status"></button></div>''')
swap('<h2>Sticker</h2><span id="number"></span>', '<h2>Selected sticker</h2><span id="number"></span>')
swap('      <form id="edit"', '''      <div id="proof" aria-hidden="true"></div>
      <div id="warning" role="status"></div>
      <form id="edit"''')
swap('      <div id="warning" role="status"></div>\n    </section>', '    </section>')
swap('''        <fieldset>
          <legend>Position <small>mm</small></legend>
          <div class="pair">
            <label>X<input type="number" step="any" name="x" required></label>
            <label>Y<input type="number" step="any" name="y" required></label>
          </div>
        </fieldset>''','''        <fieldset class="position">
          <legend>Position <small>mm</small></legend>
          <div class="pair">
            <div><label for="x">X <small>mm</small></label><div class="step">
              <button type="button" data-axis="x" data-by="-1" aria-label="Move left 1 mm">−</button>
              <input id="x" type="number" step="any" name="x" required>
              <button type="button" data-axis="x" data-by="1" aria-label="Move right 1 mm">+</button></div></div>
            <div><label for="y">Y <small>mm</small></label><div class="step">
              <button type="button" data-axis="y" data-by="-1" aria-label="Move up 1 mm">−</button>
              <input id="y" type="number" step="any" name="y" required>
              <button type="button" data-axis="y" data-by="1" aria-label="Move down 1 mm">+</button></div></div>
          </div>
        </fieldset>''')
swap('Width<input','Width <small>mm</small><input')
swap('Height<input','Height <small>mm</small><input')
swap('<legend>Rotation <small>°</small></legend>','<legend>Rotation °</legend>')
swap('type="number"','type="number" inputmode="decimal"')
swap('<button id="status"></button>', '<button id="status" aria-live="polite"></button>')
swap('  <div id="output"', '  <div id="output"')
(site/'index.html').write_text(html)
