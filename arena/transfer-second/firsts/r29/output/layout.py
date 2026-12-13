from pathlib import Path
s=Path('input/index.html').read_text()
s=s.replace('initial-scale=1','initial-scale=1, interactive-widget=resizes-content')
s=s.replace('<title>','<link rel="icon" href="data:,">\n  <title>')
s=s.replace('<span id="project"></span>','<span id="project"></span>')
s=s.replace('<button id="undo"', '<button id="undo" aria-label="Undo"').replace('</svg>Undo','</svg><span>Undo</span>')
s=s.replace('<button id="save"', '<button id="save" aria-label="Save"').replace('>Save</button>', '''><svg viewBox="0 0 24 24"><path d="M5 3h12l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5q0-2 2-2ZM8 3v6h8V3M7 21v-7h10v7"/></svg><span>Save</span></button>''')
s=s.replace('<div class="menu">','''<div class="menu">
          <div class="transfer"><strong id="menuName"></strong><span id="total"></span></div>''')
s=s.replace('>Export JSON</button>', '''><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>Export JSON</button>''')
s=s.replace('>Import JSON</button>', '''><svg viewBox="0 0 24 24"><path d="M12 15V3m5 5-5-5-5 5M4 15v5h16v-5"/></svg>Import JSON</button>''')
s=s.replace('id="download"', 'id="download" aria-label="SVG" title="Download this page as SVG"')
s=s.replace('id="print"', 'id="print" aria-label="Print" title="Print this page at 100% on A4"').replace('</svg>Print','</svg><span>Print</span>')
s=s.replace('''    <section class="inventory" aria-label="Stickers on this page">
      <div class="section-title"><h2>Stickers</h2><span id="count"></span></div>
      <div id="list"></div>
    </section>''','''    <section class="inventory" aria-label="Stickers on this page">
      <div id="collection">
        <div class="section-title">
          <h2>Stickers <span id="count"></span></h2>
          <button id="close" aria-label="Close sticker list" title="Close sticker list">
            <svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </div>
        <div id="list" role="group" aria-label="Choose a sticker"></div>
      </div>
    </section>''')
s=s.replace('''        <span>A4 · 210 × 297 mm</span>''','''        <span class="paper-size">A4 <span>· 210 × 297 mm</span></span>
        <button id="picker" aria-haspopup="dialog" aria-controls="inventory-dialog">
          <svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>Stickers
        </button>''')
s=s.replace('<div class="foot"><span class="key">5 mm safe area</span><span id="status" role="status"></span></div>', '''<div class="foot">
        <span class="key">5 mm safe area</span>
        <span id="status" role="status"></span>
      </div>''')
s=s[:s.index('      <div class="section-title"><h2>Sticker</h2>')]+'''      <div class="selected">
        <h2>Sticker <span id="number"></span></h2>
        <div id="preview"></div>
      </div>
      <div id="warning" role="status"></div>
      <form id="edit" autocomplete="off">
        <label>Text<input id="text" name="text" type="text"></label>
        <label>Printed date<input id="date" name="date" type="text" placeholder="Optional"></label>
        <fieldset class="position">
          <legend>Position <small>mm</small></legend>
          <div class="pair">
            <label>X<input type="number" inputmode="decimal" step="any" name="x" required></label>
            <label>Y<input type="number" inputmode="decimal" step="any" name="y" required></label>
          </div>
        </fieldset>
        <fieldset class="size">
          <legend>Size <small>mm</small></legend>
          <div class="pair">
            <label>Width<input type="number" inputmode="decimal" step="any" min="0.1" name="width" required></label>
            <label>Height<input type="number" inputmode="decimal" step="any" min="0.1" name="height" required></label>
          </div>
        </fieldset>
        <fieldset class="angle">
          <legend>Rotation <small>°</small></legend>
          <div class="rotation">
            <input aria-label="Rotation in degrees" name="rotation" type="number" inputmode="decimal" step="any" required>
'''+s[s.index('            <button type="button" id="left"'):s.index('      </form>')]+'''      </form>
      <div class="nudge" role="group" aria-label="Move by one millimetre">
        <span>1 mm</span>
        <div class="arrows">
'''
for direction,angle,x,y in [('left',-90,-1,0),('up',0,0,-1),('down',180,0,1),('right',90,1,0)]:
    s+=f'''          <button type="button" data-x="{x}" data-y="{y}" aria-label="Move {direction} 1 mm" title="Move {direction} 1 mm"><svg viewBox="0 0 24 24"><path transform="rotate({angle} 12 12)" d="M12 20V4m-7 7 7-7 7 7"/></svg></button>
'''
s+='''        </div>
      </div>
    </section>
  </main>
  <dialog id="inventory-dialog" aria-label="Stickers on this page"></dialog>
  <div id="toast" role="status" hidden></div>
  <div id="output" aria-hidden="true"></div>
</body>
</html>
'''
Path('site/index.html').write_text(s)
