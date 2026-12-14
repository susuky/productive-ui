
from pathlib import Path
orig=Path('input/product')
site=Path('site')
html=(orig/'index.html').read_text()
header=html[:html.index('  <main>')].replace('<strong>Paperform','<strong>Paperform').replace('<div class="brand">','<div class="brand" aria-label="Paperform">').replace('disabled><svg','aria-label="Undo" disabled><svg').replace('</svg>Undo','</svg><span>Undo</span>').replace('<div class="menu">','<div class="menu"><strong id="filename"></strong>')
rotation = html[html.index('            <button type="button" id="left"'):html.index('          </div>\n        </fieldset>\n      </form>')]
(site/'index.html').write_text(header+'''  <main>
    <section class="inventory" aria-labelledby="all-title">
      <div class="section-title">
        <h2 id="all-title">Stickers <span id="count"></span></h2>
        <button id="back" class="mobile">Done</button>
      </div>
      <div id="list"></div>
    </section>
    <section class="workspace" aria-label="Page preview">
      <div class="page-bar">
        <div id="pages" role="group" aria-label="Pages"></div>
        <button id="status" aria-live="polite"></button>
      </div>
      <div class="board">
        <div class="mobile" id="cycle">
          <button aria-label="Previous sticker" id="prev" title="Previous sticker"><svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg></button>
          <span id="counter"></span>
          <button aria-label="Next sticker" id="next" title="Next sticker"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
        </div>
        <svg id="paper" role="group" aria-label="A4 sticker sheet" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg"></svg>
        <div id="quick"></div>
      </div>
      <div class="foot"><span class="key">5 mm safe area</span><span>A4 · 210 × 297 mm</span></div>
    </section>
    <section class="properties" aria-label="Sticker properties">
      <div class="selection">
        <button id="selected" aria-label="Stickers" aria-controls="list" aria-expanded="false">
          <span id="sample"></span>
          <span class="copy"><span id="name"></span><span id="detail" class="detail"></span></span>
          <svg class="mobile" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <button type="button" id="toggle" class="mobile" aria-controls="lettering">
          <svg viewBox="0 0 24 24"><path d="m4 16 13-13 4 4-13 13-5 1zm10-10 4 4"/></svg>
          <span>Edit text</span>
        </button>
      </div>
      <div id="check">
        <span id="warning" role="status"></span>
        <button id="clear" hidden title="Move just this sticker to open space">Move clear</button>
      </div>
      <form id="edit" autocomplete="off">
        <fieldset id="geometry">
          <legend>Layout <small>mm</small></legend>
          <label>X<input type="number" step="any" name="x" required></label>
          <label>Y<input type="number" step="any" name="y" required></label>
          <label>Width<input type="number" min="0.1" step="any" name="width" required></label>
          <label>Height<input type="number" min="0.1" step="any" name="height" required></label>
          <label class="angle">Rotation °<input aria-label="Rotation in degrees" type="number" step="any" name="rotation" required></label>
          <div id="turns">
''' + rotation + '''
          </div>
        </fieldset>
        <fieldset id="lettering">
          <legend>Artwork</legend>
          <label>Text<input id="text" name="text" type="text"></label>
          <label>Printed date<input id="date" name="date" type="text" placeholder="Optional"></label>
        </fieldset>
      </form>
    </section>
  </main>
'''+html[html.index('  <div id="toast"'):])

