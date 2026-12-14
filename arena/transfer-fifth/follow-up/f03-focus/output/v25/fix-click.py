from pathlib import Path
p=Path('app/packages/svgcanvas/core/text-actions.js');s=p.read_text()
s=s.replace('  #allowDbl = false\n','').replace('    this.#allowDbl = false\n','')
s=s.replace("""    this.#setSelection(0, this.#textinput.value.length)
    evt.target.removeEventListener('click', this.#selectAll)""","""    if (evt.detail === 3 && evt.currentTarget === this.#curtext) {
      this.#setSelection(0, this.#textinput.value.length)
    }""")
s=s.replace('    if (!this.#allowDbl || !this.#curtext) {','    if (evt.currentTarget !== this.#curtext) {')
s=s.replace("""    this.#setSelection(first, first + word.segment.length)

    // Set tripleclick
    svgCanvas.$click(evt.target, this.#selectAll)

    setTimeout(() => {
      evt.target.removeEventListener('click', this.#selectAll)
    }, 300)""","""    this.#setSelection(first, first + word.segment.length)""")
s=s.replace("""
    setTimeout(() => {
      this.#allowDbl = true
    }, 300)
""","")
s=s.replace("    this.#curtext.removeEventListener('dblclick', this.#selectWord)\n    this.#curtext.addEventListener('dblclick', this.#selectWord)","    this.#curtext.addEventListener('click', this.#selectAll)\n    this.#curtext.addEventListener('dblclick', this.#selectWord)")
s=s.replace("    this.#textinput.blur()\n\n    this.#curtext = false","    this.#textinput.blur()\n    this.#curtext.removeEventListener('click', this.#selectAll)\n    this.#curtext.removeEventListener('dblclick', this.#selectWord)\n    this.#curtext = false")
s=s.replace('    this.trailing = x > glyph.x + glyph.width / 2\n    return this.trailing ? glyph.end : glyph.offset','    const after = x > glyph.x + glyph.width / 2\n    this.trailing = after && glyph.end === glyph.offset + 1\n    return after ? glyph.end : glyph.offset')
p.write_text(s)
p=Path('app/tests/unit/text-actions.test.js')
s=p.read_text()
s=s.replace("    textElement.getStartPositionOfChar =", """    textElement.getNumberOfChars = vi.fn(() => textElement.textContent.length)
    textElement.getExtentOfChar = vi.fn(i => ({ x: 100 + i * 10, y: 90, width: 10, height: 20 }))
    textElement.getStartPositionOfChar =""",1)
s=s.replace("      emptyText.textContent = ''\n","      emptyText.textContent = ''\n      emptyText.getNumberOfChars = vi.fn(() => 0)\n")
s=s.replace("        '#allowDbl'\n","        '#renderedChars'\n")
p.write_text(s)
