from pathlib import Path
s=Path('input/product/index.html').read_text().replace('<strong>Paperform</strong>','<strong>Paperform</strong>')
s=s.replace('<span id="project"></span>','<span id="project"></span>').replace('svg>Undo</button>','svg><span>Undo</span></button>').replace('svg>SVG</button>','svg><span>SVG</span></button>').replace('svg>Print</button>','svg><span>Print</span></button>')
s=s.replace('id="download"','id="download" aria-label="Download SVG" title="Download SVG"').replace('id="print"','id="print" aria-label="Print" title="Print"').replace('id="undo"','id="undo" aria-label="Undo"')
s=s.replace('<span>A4 · 210 × 297 mm</span>', '''<button id="issues" title="Go to the next flagged sticker"><span id="status" role="status"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 7 7-7 7"/></svg></button>''')
s=s.replace('<span id="status" role="status"></span></div>','<span>A4 · 210 × 297 mm</span></div>').replace('id="paper" role="group"', 'id="paper" role="group" tabindex="0"')
s=s.replace('<div class="section-title"><h2>Sticker</h2><span id="number"></span></div>','''<div class="selected">
        <div id="identity"></div>
        <button id="toggle" aria-expanded="false" aria-controls="content">Text</button>
      </div>
      <div id="warning" role="status"></div>''')
s=s.replace('      <div id="warning" role="status"></div>\n    </section>','    </section>')
s=s.replace('<label>Text<input','<div id="content"><label>Text<input').replace('placeholder="Optional"></label>','placeholder="Optional"></label></div>')
a=s.index('        <fieldset>')
b=s.index('      </form>')
rot=s[s.index('<button type="button" id="left"'):s.index('</div>',s.index('<button type="button" id="right"'))]
s=s[:a]+'''        <div id="geometry">
          <fieldset><legend>Position <small>mm</small></legend>
            <div class="pair">
              <label>X<input type="number" step="any" name="x" required></label>
              <label>Y<input type="number" step="any" name="y" required></label>
            </div>
          </fieldset>
          <fieldset><legend>Size <small>mm</small></legend>
            <div class="pair">
              <label>Width<input type="number" step="any" min="0.1" name="width" required></label>
              <label>Height<input type="number" step="any" min="0.1" name="height" required></label>
            </div>
          </fieldset>
          <fieldset class="turn"><legend>Rotation <small>°</small></legend>
            <div class="rotation">
              <label><span>Angle°</span><input aria-label="Rotation in degrees" name="rotation" type="number" step="any" required></label>
              '''+rot+'''
            </div>
          </fieldset>
        </div>
'''+s[b:]
s=s.replace('</form>','''</form>
      <div id="nudge">
        <span>Move 1 mm</span>
        <button data-dir="-1,0" title="Move left 1 mm" aria-label="Move left 1 mm"><svg viewBox="0 0 24 24"><path d="m11 5-7 7 7 7M4 12h16"/></svg></button>
        <button data-dir="0,-1" title="Move up 1 mm" aria-label="Move up 1 mm"><svg viewBox="0 0 24 24"><path d="m5 11 7-7 7 7M12 4v16"/></svg></button>
        <button data-dir="0,1" title="Move down 1 mm" aria-label="Move down 1 mm"><svg viewBox="0 0 24 24"><path d="m5 13 7 7 7-7M12 20V4"/></svg></button>
        <button data-dir="1,0" title="Move right 1 mm" aria-label="Move right 1 mm"><svg viewBox="0 0 24 24"><path d="m13 5 7 7-7 7M20 12H4"/></svg></button>
      </div>''')
s=s.replace('<div class="selected">','<div class="selected">').replace('id="list"','id="list" aria-label="Stickers" role="group"')
s=s.replace('<strong>Paperform</strong>','<h1>Paperform</h1>')
Path('site/index.html').write_text(s)
