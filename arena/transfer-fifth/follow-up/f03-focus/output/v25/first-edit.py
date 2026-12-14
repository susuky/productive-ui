from pathlib import Path
base=Path("app/packages/svgcanvas/core")
path=base/"text-actions.js"
s=path.read_text()
s=s.replace("let svgCanvas = null", """let svgCanvas = null

// A single-line input strips CR/LF, but keeps indentation. Its offsets are
// UTF-16 indices, as are the indices used by SVG text geometry.
const fieldText = text => text.replace(/[\\r\\n]/g, '')
const words = new Intl.Segmenter(undefined, { granularity: 'word' })""")
s=s.replace('  #inputOffsets = []','  trailing = false')
s=s.replace('    const charbb = this.#chardata[index]',"""    // A compact SVG may have two caret positions at the same input offset:
    // the right edge of one row and the left edge of the next.
    const previous = this.#chardata[index - 1]
    const charbb = this.trailing && previous
      ? { ...previous, x: previous.x + previous.width }
      : this.#chardata[index]""")
s=s.replace("    this.#cursor.setAttribute('visibility', 'hidden')\n\n    // A selection", "    this.#cursor?.setAttribute('visibility', 'hidden')\n\n    // A selection")
s=s.replace("""    for (let i = start; i < end; i++) {
      const glyph = this.#chardata[i]
      if (glyph === this.#chardata[i + 1]) continue // collapsed whitespace""","""    for (const glyph of this.#renderedChars) {
      if (glyph.end <= start || glyph.offset >= end) continue""")
a=s.index('  /**',s.index("      d: paths.join('')"))
b=s.index('  /**',s.index('  #getIndexFromPoint = ',a))
s=s[:a]+"""  #glyphFromPoint = (x, y) => {
    const pt = svgCanvas.getSvgRoot().createSVGPoint()
    pt.x = x
    pt.y = y
    const index = this.#curtext.getCharNumAtPosition(pt)
    if (index >= 0) return this.#renderedChars[index]

    // A drag may end just outside a line. Keep the nearest row and edge.
    let closest
    let distance = Infinity
    for (const glyph of this.#renderedChars) {
      const dx = Math.max(0, Math.abs(x - glyph.x - glyph.width / 2) - Math.abs(glyph.width) / 2)
      const dy = Math.max(0, Math.abs(y - glyph.y - glyph.height / 2) - glyph.height / 2)
      const d = dx * dx + dy * dy
      if (d < distance) {
        distance = d
        closest = glyph
      }
    }
    return closest
  }

  #getIndexFromPoint = (x, y) => {
    const glyph = this.#glyphFromPoint(x, y)
    if (!glyph) return 0
    this.trailing = x > glyph.x + glyph.width / 2
    return this.trailing ? glyph.end : glyph.offset
  }

"""+s[b:]
s=s.replace('this.#setSelection(0, this.#curtext.textContent.length)','this.#setSelection(0, this.#textinput.value.length)')
a=s.index('    const index = this.#getIndexFromPoint(pt.x, pt.y)')
b=s.index('    // Set tripleclick',a)
s=s[:a]+"""    // Select the hit glyph's word, including when the pointer is on its
    // right half. A positioned line break need not have a separator in text.
    const glyph = this.#glyphFromPoint(pt.x, pt.y)
    if (!glyph || glyph.offset === glyph.end) return
    const input = this.#textinput.value
    let first = glyph.offset
    let last = glyph.end
    while (first > 0 && this.#chardata[first - 1].row === glyph.row) first--
    while (last < input.length && this.#chardata[last].row === glyph.row) last++
    const word = words.segment(input.slice(first, last)).containing(glyph.offset - first)
    first += word.index
    this.#setSelection(first, first + word.segment.length)

"""+s[b:]
s=s.replace('    this.#curtext = target\n', '    this.trailing = false\n    this.#curtext = target\n')
a=s.index('    this.#chardata = []',s.index('  init (_inputElem)'))
b=s.index('    this.#textinput.focus()',a)
s=s[:a]+"""    const rendered = []
"""+s[b:]
s=s.replace('    for (i = 0; i < len; i++) {',"""    let row = 0
    for (i = 0; i < len; i++) {""")
s=s.replace("      this.#chardata[i] = { x: start.x, y, width: end.x - start.x, height }","""      const prev = rendered[i - 1]
      if (prev && Math.abs(start.y - prev.baseline) > Math.min(height, prev.height) / 2) row++
      rendered.push({ x: start.x, y, width: end.x - start.x, height, baseline: start.y, row })""")
a=s.index('    // The insertion point after the final character belongs')
b=s.index('    this.#setSelection(this.#textinput.selectionStart',a)
s=s[:a]+"""    // Only ordinary SVG whitespace collapses. A newline can contribute
    // to a displayed space even though the input drops the newline itself.
    this.#renderedChars = rendered
    const raw = this.#curtext.textContent
    const collapse = raw.length !== len
    const runs = collapse ? /[ \\t\\r\\n]+|[^ \\t\\r\\n]/g : /[\\s\\S]/g
    this.#chardata = []
    let offset = 0
    let position = 0
    for (const match of raw.matchAll(runs)) {
      const run = match[0]
      const next = offset + fieldText(run).length
      const trimmed = collapse && /[ \\t\\r\\n]/.test(run) &&
        (match.index === 0 || match.index + run.length === raw.length)
      if (!trimmed) {
        const glyph = rendered[position++]
        glyph.offset = offset
        glyph.end = next
        if (next > offset) this.#chardata[offset] = glyph
      }
      offset = next
    }

    const last = rendered[len - 1] || this.#textbb
    this.#chardata[offset] = { x: end.x, y: last.y, width: 0, height: last.height }
    for (let n = offset - 1; n >= 0; n--) {
      this.#chardata[n] ??= this.#chardata[n + 1]
    }
"""+s[b:]
path.write_text(s)
