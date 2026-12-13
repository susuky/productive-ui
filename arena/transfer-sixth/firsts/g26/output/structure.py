from pathlib import Path
original=Path('input/product/index.html').read_text()
s=original.replace('<button id="undo"', '<button id="undo" aria-label="Undo"').replace('</svg>Undo</button>','</svg><span>Undo</span></button>')
s=s.replace('<details>','<details id="project-menu">').replace('<div class="menu">','<div class="menu">\n          <strong id="menu-name"></strong>')
s=s.replace('    <section class="inventory"', '    <section id="inventory" class="inventory"')
s=s.replace('<span id="count"></span></div>', '''<span id="count"></span>
        <button id="close-list" class="compact" aria-label="Close sticker list">Done</button></div>''')
s=s.replace('        <span>A4 · 210 × 297 mm</span>', '''        <button id="status" type="button" disabled></button>''')
s=s.replace('      <div class="foot"><span class="key">5 mm safe area</span><span id="status" role="status"></span></div>', '''      <div class="foot">
        <span class="key">5 mm safe area</span><span class="format">A4 · 210 × 297 mm</span>
        <div id="warning" role="status"></div>
        <button type="button" id="place" hidden title="Move the selected sticker to the nearest clear space">Find space</button>
      </div>''')
s=s.replace('      <div class="section-title"><h2>Sticker</h2><span id="number"></span></div>', '''      <div class="section-title" id="selection">
        <div id="identity">
          <span id="swatch"></span>
          <div class="copy"><div><span id="number"></span><strong id="selected-name"></strong></div><span id="detail" class="detail"></span></div>
        </div>
        <button class="compact" type="button" id="show-list" aria-controls="inventory" aria-expanded="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11"/></svg>Stickers
        </button>
      </div>''')
s=s.replace('        <label>Text<input','        <label class="wording">Text<input').replace('        <label>Printed date<input','        <label class="wording">Printed date<input')
s=s.replace('<legend>Position','<legend>Position').replace('<fieldset>\n          <legend>Rotation','<fieldset class="angle">\n          <legend>Rotation')
s=s.replace('            <input aria-label="Rotation in degrees" name="rotation" type="number" step="any" required>', '''            <label class="angle-field"><span class="compact">Angle</span><input aria-label="Rotation in degrees" name="rotation" type="number" step="any" required><span class="unit">°</span></label>''')
s=s.replace('          </div>\n        </fieldset>\n      </form>\n      <div id="warning" role="status"></div>', '''            <button type="button" class="compact" id="mode" aria-pressed="false">Edit text</button>
          </div>
        </fieldset>
      </form>''')
s=s.replace('<label>X<input','<label>X<span class="compact"> mm</span><input').replace('<label>Y<input','<label>Y<span class="compact"> mm</span><input').replace('<label>Width<input','<label>Width<span class="compact"> mm</span><input').replace('<label>Height<input','<label>Height<span class="compact"> mm</span><input')
s=s.replace('<div id="toast"', '<div id="announcer" role="status" class="sr-only"></div>\n  <div id="toast"')
s=s.replace('initial-scale=1','initial-scale=1, interactive-widget=resizes-content')
Path('site/index.html').write_text(s)
