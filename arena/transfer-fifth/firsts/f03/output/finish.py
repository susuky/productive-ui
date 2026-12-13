from pathlib import Path
def replace(file, *pairs):
 p=Path('app/src/editor/panels/'+file)
 s=p.read_text()
 for a,b in pairs:
  assert a in s, a
  s=s.replace(a,b,1)
 p.write_text(s)
replace('PaletteLibrary.html',
 ('    <p id="palette-message" role="alert" hidden></p>\n    <footer>', '    <footer>\n      <p id="palette-message" role="alert" hidden></p>'),
 ('id="palette-save">Save palette', 'id="palette-save" aria-label="Save palette">Save<span>palette</span>'))
replace('PaletteLibrary.js',
 ("    this.dock.onkeydown = e => {", """    const strip = get('swatches')
    strip.onkeydown = e => {
      let target
      if (e.key === 'ArrowRight') target = e.target.nextElementSibling
      if (e.key === 'ArrowLeft') target = e.target.previousElementSibling
      if (e.key === 'Home') target = strip.firstElementChild
      if (e.key === 'End') target = strip.lastElementChild
      if (target) {
        e.preventDefault()
        target.focus()
      }
    }
    strip.addEventListener('wheel', e => {
      if (e.deltaX || e.ctrlKey || e.shiftKey || strip.scrollWidth <= strip.clientWidth) return
      e.preventDefault()
      strip.scrollLeft += e.deltaY
    }, { passive: false })
    this.dock.onkeydown = e => {"""),
 ("    strip.scrollLeft = 0","    strip.scrollLeft = 0"),
 ("this.get('scope').textContent = 'Select a shape first'","this.get('scope').textContent = 'Select first'"),
 ("      if (this.items.length > 1) this.persist(this.items, this.active)", "      if (this.items.length > 1 && this.persist(this.items, this.active)) showMessage(get('error'))"),
 ("      input.select()\n    }", "      input.select()\n      input.scrollIntoView({ block: 'nearest' })\n    }"),
 ("    this.get('delete').textContent = 'Delete palette'\n    showMessage", "    this.get('delete').textContent = 'Delete palette'\n    this.get('add').removeAttribute('aria-invalid')\n    showMessage"),
 ("    this.rows.append(row)\n    if (focus)", "    this.rows.append(row)\n    if (focus)"),
 ("      showMessage(this.get('message'))\n      this.labelRows()", "      showMessage(this.get('message'))\n      this.get('add').removeAttribute('aria-invalid')\n      this.labelRows()"))
p=Path('app/src/editor/index.html')
s=p.read_text().replace('height:100vh','height:100vh;height:100dvh')
p.write_text(s)
p=Path('app/packages/svgcanvas/core/elem-get-set.js')
s=p.read_text().replace("const translucent = resetOpacity && elems.filter(el => el.hasAttribute(opacity) && Number(el.getAttribute(opacity)) !== 1)", "const translucent = resetOpacity ? elems.filter(el => el.hasAttribute(opacity) && Number(el.getAttribute(opacity)) !== 1) : []")
s=s.replace("* @fires module:elem-get-set.SvgCanvas#event:changed\n* @returns {void}\n*/\nconst setColorMethod", "* @param {boolean} [resetOpacity=false] - Apply the fixed strip's opaque paint in this command.\n* @fires module:elem-get-set.SvgCanvas#event:changed\n* @returns {void}\n*/\nconst setColorMethod")
p.write_text(s)

