/**
 * @module text-actions Tools for Text edit functions
 * @license MIT
 *
 * @copyright 2010 Alexis Deveria, 2010 Jeff Schiller
 */

import { NS } from './namespaces.js'
import { transformPoint, matrixMultiply, getTransformList, transformListToTransform } from './math.js'
import {
  assignAttributes,
  getElement,
  getBBox as utilsGetBBox
} from './utilities.js'
import { supportsGoodTextCharPos } from '../common/browser.js'

let svgCanvas = null

// A single-line input strips CR/LF, but keeps indentation. Its offsets are
// UTF-16 indices, as are the indices used by SVG text geometry.
const fieldText = text => text.replace(/[\r\n]/g, '')
const words = new Intl.Segmenter(undefined, { granularity: 'word' })

/**
 * @function module:text-actions.init
 * @param {module:text-actions.svgCanvas} textActionsContext
 * @returns {void}
 */
export const init = canvas => {
  svgCanvas = canvas
}

/**
 * Group: Text edit functions
 * Functions relating to editing text elements.
 * @class TextActions
 * @memberof module:svgcanvas.SvgCanvas#
 */
class TextActions {
  #curtext = null
  #textinput = null
  #cursor = null
  #selblock = null
  #blinker = null
  #chardata = []
  #renderedChars = []
  trailing = false
  #textbb = null // , transbb;
  #matrix = null
  #lastX = null
  #lastY = null

  /**
   * Get the accumulated transformation matrix from the element up to the SVG content element.
   * This includes transforms from all parent groups, fixing the issue where text cursor
   * appears in the wrong position when editing text inside a transformed group.
   * @param {Element} elem - The element to get the accumulated matrix for
   * @returns {SVGMatrix|null} The accumulated transformation matrix, or null if none
   * @private
   */
  #getAccumulatedMatrix = (elem) => {
    const svgContent = svgCanvas.getSvgContent()
    const matrices = []

    let current = elem
    while (current && current !== svgContent && current.nodeType === 1) {
      const tlist = getTransformList(current)
      if (tlist && tlist.numberOfItems > 0) {
        const matrix = transformListToTransform(tlist).matrix
        matrices.unshift(matrix) // Add to beginning to maintain correct order
      }
      current = current.parentNode
    }

    if (matrices.length === 0) {
      return null
    }

    if (matrices.length === 1) {
      return matrices[0]
    }

    // Multiply all matrices together
    return matrixMultiply(...matrices)
  }

  /**
   *
   * @param {Integer} index
   * @returns {void}
   * @private
   */
  #setCursor = (index = undefined) => {
    const empty = this.#textinput.value === ''
    this.#textinput.focus()

    if (index === undefined) {
      if (empty) {
        index = 0
      } else {
        if (this.#textinput.selectionEnd !== this.#textinput.selectionStart) {
          return
        }
        index = this.#textinput.selectionEnd
      }
    }

    // A compact SVG may have two caret positions at the same input offset:
    // the right edge of one row and the left edge of the next.
    const previous = this.#chardata[index - 1]
    const charbb = this.trailing && previous
      ? { ...previous, x: previous.x + previous.width }
      : this.#chardata[index]
    if (!empty) {
      this.#textinput.setSelectionRange(index, index)
    }
    this.#cursor = getElement('text_cursor')
    if (!this.#cursor) {
      this.#cursor = document.createElementNS(NS.SVG, 'line')
      assignAttributes(this.#cursor, {
        id: 'text_cursor',
        'pointer-events': 'none',
        stroke: '#333',
        'stroke-width': 1
      })
      getElement('selectorParentGroup').append(this.#cursor)
    }

    if (!this.#blinker) {
      this.#blinker = setInterval(() => {
        const show = this.#cursor.getAttribute('display') === 'none'
        this.#cursor.setAttribute('display', show ? 'inline' : 'none')
      }, 600)
    }

    const startPt = this.#ptToScreen(charbb.x, charbb.y)
    const endPt = this.#ptToScreen(charbb.x, charbb.y + charbb.height)

    assignAttributes(this.#cursor, {
      x1: startPt.x,
      y1: startPt.y,
      x2: endPt.x,
      y2: endPt.y,
      visibility: 'visible',
      display: 'inline'
    })

    if (this.#selblock) {
      this.#selblock.setAttribute('d', '')
    }
  }

  /**
   *
   * @param {Integer} start
   * @param {Integer} end
   * @param {boolean} skipInput
   * @param {string} [direction] Direction of a drag selection
   * @returns {void}
   * @private
   */
  #setSelection = (start, end, skipInput, direction = 'forward') => {
    if (start === end) {
      this.#setCursor(end)
      return
    }

    if (!skipInput) {
      this.#textinput.setSelectionRange(start, end, direction)
    }

    this.#selblock = getElement('text_selectblock')
    if (!this.#selblock) {
      this.#selblock = document.createElementNS(NS.SVG, 'path')
      assignAttributes(this.#selblock, {
        id: 'text_selectblock',
        fill: 'green',
        opacity: 0.5,
        style: 'pointer-events:none'
      })
      getElement('selectorParentGroup').append(this.#selblock)
    }

    this.#cursor?.setAttribute('visibility', 'hidden')

    // A selection can cross rows or explicit per-glyph positions. Its end
    // offset may be the start of another line, not the end of the last glyph.
    const paths = []
    for (const glyph of this.#renderedChars) {
      if (glyph.end <= start || glyph.offset >= end) continue
      const { x, y, width, height } = glyph
      const tl = this.#ptToScreen(x, y)
      const tr = this.#ptToScreen(x + width, y)
      const bl = this.#ptToScreen(x, y + height)
      const br = this.#ptToScreen(x + width, y + height)
      paths.push(`M${tl.x},${tl.y}L${tr.x},${tr.y} ${br.x},${br.y} ${bl.x},${bl.y}z`)
    }

    assignAttributes(this.#selblock, {
      d: paths.join(''),
      display: 'inline'
    })
  }

  #glyphFromPoint = (x, y) => {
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
    const after = x > glyph.x + glyph.width / 2
    this.trailing = after && glyph.end === glyph.offset + 1
    return after ? glyph.end : glyph.offset
  }

  /**
   *
   * @param {Float} mouseX
   * @param {Float} mouseY
   * @returns {void}
   * @private
   */
  #setCursorFromPoint = (mouseX, mouseY) => {
    this.#setCursor(this.#getIndexFromPoint(mouseX, mouseY))
  }

  /**
   *
   * @param {Float} x
   * @param {Float} y
   * @param {boolean} apply
   * @returns {void}
   * @private
   */
  #setEndSelectionFromPoint = (x, y, apply) => {
    const i1 = this.#textinput.selectionStart
    const i2 = this.#getIndexFromPoint(x, y)

    const start = Math.min(i1, i2)
    const end = Math.max(i1, i2)
    this.#setSelection(start, end, !apply, i1 > i2 ? 'backward' : 'forward')
  }

  /**
   *
   * @param {Float} xIn
   * @param {Float} yIn
   * @returns {module:math.XYObject}
   * @private
   */
  #screenToPt = (xIn, yIn) => {
    const out = {
      x: xIn,
      y: yIn
    }
    const zoom = svgCanvas.getZoom()
    out.x /= zoom
    out.y /= zoom

    if (this.#matrix) {
      const pt = transformPoint(out.x, out.y, this.#matrix.inverse())
      out.x = pt.x
      out.y = pt.y
    }

    return out
  }

  /**
   *
   * @param {Float} xIn
   * @param {Float} yIn
   * @returns {module:math.XYObject}
   * @private
   */
  #ptToScreen = (xIn, yIn) => {
    const out = {
      x: xIn,
      y: yIn
    }

    if (this.#matrix) {
      const pt = transformPoint(out.x, out.y, this.#matrix)
      out.x = pt.x
      out.y = pt.y
    }
    const zoom = svgCanvas.getZoom()
    out.x *= zoom
    out.y *= zoom

    return out
  }

  /**
   *
   * @param {Event} evt
   * @returns {void}
   * @private
   */
  #selectAll = (evt) => {
    if (evt.detail === 3 && evt.currentTarget === this.#curtext) {
      this.#setSelection(0, this.#textinput.value.length)
    }
  }

  /**
   *
   * @param {Event} evt
   * @returns {void}
   * @private
   */
  #selectWord = (evt) => {
    if (evt.currentTarget !== this.#curtext) {
      return
    }
    const zoom = svgCanvas.getZoom()
    const ept = transformPoint(evt.pageX, evt.pageY, svgCanvas.getrootSctm())
    const mouseX = ept.x * zoom
    const mouseY = ept.y * zoom
    const pt = this.#screenToPt(mouseX, mouseY)

    // Select the hit glyph's word, including when the pointer is on its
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
  }

  // Apply the browser's edit to its original text runs. Copy-on-write
  // keeps the actual old nodes available to history and palette commands.
  replaceText (elem, value, selection) {
    if (!selection || !elem.firstElementChild) {
      elem.textContent = value
      return
    }
    const raw = elem.textContent
    const previous = fieldText(raw)
    if (previous === value) return
    let [start, end, , trailing] = selection
    // Backspace/Delete at a collapsed caret remove a range of their own.
    if (start === end && value.length < previous.length) {
      start = this.#textinput.selectionStart
      end = start + previous.length - value.length
    }
    if (start === 0 && end === previous.length) {
      elem.textContent = value
      return
    }

    const inserted = value.slice(start, value.length - (previous.length - end))
    const offsets = []
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] !== '\n' && raw[i] !== '\r') offsets.push(i)
    }
    const left = start === end && start > 0 && (trailing || start === previous.length)
    const target = offsets[left ? start - 1 : start]
    const from = left ? target + 1 : target
    const to = start === end ? from : offsets[end - 1] + 1

    const copy = elem.cloneNode(true)
    const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT)
    let pos = 0
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const next = pos + node.length
      const here = pos <= target && target < next
      if (here || (from < next && pos < to)) {
        const begin = Math.max(pos, from)
        node.replaceData(begin - pos, Math.min(to, next) - begin, here ? inserted : '')
        if (here) this.trailing = from + inserted.length > pos && to >= next
      }
      pos = next
    }
    elem.replaceChildren(...copy.childNodes)
  }

  /**
   * @param {Element} target
   * @param {Float} x
   * @param {Float} y
   * @returns {void}
   */
  select (target, x, y) {
    this.trailing = false
    this.#curtext = target
    svgCanvas.textActions.toEditMode(x, y)
  }

  /**
   * @param {Element} elem
   * @returns {void}
   */
  start (elem) {
    this.#curtext = elem
    svgCanvas.textActions.toEditMode()
  }

  /**
   * @param {external:MouseEvent} evt
   * @param {Element} mouseTarget
   * @param {Float} startX
   * @param {Float} startY
   * @returns {void}
   */
  mouseDown (evt, mouseTarget, startX, startY) {
    const pt = this.#screenToPt(startX, startY)

    this.#textinput.focus()
    this.#setCursorFromPoint(pt.x, pt.y)
    this.#lastX = startX
    this.#lastY = startY

    // TODO: Find way to block native selection
  }

  /**
   * @param {Float} mouseX
   * @param {Float} mouseY
   * @returns {void}
   */
  mouseMove (mouseX, mouseY) {
    const pt = this.#screenToPt(mouseX, mouseY)
    this.#setEndSelectionFromPoint(pt.x, pt.y)
  }

  /**
   * @param {external:MouseEvent} evt
   * @param {Float} mouseX
   * @param {Float} mouseY
   * @returns {void}
   */
  mouseUp (evt, mouseX, mouseY) {
    const pt = this.#screenToPt(mouseX, mouseY)

    this.#setEndSelectionFromPoint(pt.x, pt.y, true)

    // TODO: Find a way to make this work: Use transformed BBox instead of evt.target
    // if (lastX === mouseX && lastY === mouseY
    //   && !rectsIntersect(transbb, {x: pt.x, y: pt.y, width: 0, height: 0})) {
    //   svgCanvas.textActions.toSelectMode(true);
    // }

    if (
      !this.#curtext.contains(evt.target) &&
      mouseX < this.#lastX + 2 &&
      mouseX > this.#lastX - 2 &&
      mouseY < this.#lastY + 2 &&
      mouseY > this.#lastY - 2
    ) {
      svgCanvas.textActions.toSelectMode(true)
    }
  }

  /**
   * @param {Integer} index
   * @returns {void}
   */
  setCursor (index) {
    this.#setCursor(index)
  }

  /**
   * @param {Float} x
   * @param {Float} y
   * @returns {void}
   */
  toEditMode (x, y) {
    svgCanvas.setCurrentMode('textedit')
    svgCanvas.selectorManager.requestSelector(this.#curtext).showGrips(false)
    // Make selector group accept clicks
    /* const selector = */ svgCanvas.selectorManager.requestSelector(this.#curtext) // Do we need this? Has side effect of setting lock, so keeping for now, but next line wasn't being used
    // const sel = selector.selectorRect;

    svgCanvas.textActions.init()

    this.#curtext.style.cursor = 'text'

    // if (supportsEditableText()) {
    //   curtext.setAttribute('editable', 'simple');
    //   return;
    // }

    if (arguments.length === 0) {
      this.#setCursor()
    } else {
      const pt = this.#screenToPt(x, y)
      this.#setCursorFromPoint(pt.x, pt.y)
    }
  }

  /**
   * @param {boolean|Element} selectElem
   * @fires module:svgcanvas.SvgCanvas#event:selected
   * @returns {void}
   */
  toSelectMode (selectElem) {
    svgCanvas.setCurrentMode('select')
    clearInterval(this.#blinker)
    this.#blinker = null
    if (this.#selblock) {
      this.#selblock.setAttribute('display', 'none')
    }
    if (this.#cursor) {
      this.#cursor.setAttribute('visibility', 'hidden')
    }
    this.#curtext.style.cursor = 'move'

    if (selectElem) {
      svgCanvas.clearSelection()
      this.#curtext.style.cursor = 'move'

      svgCanvas.call('selected', [this.#curtext])
      svgCanvas.addToSelection([this.#curtext], true)
    }
    if (!this.#curtext?.textContent.length) {
      // No content, so delete
      svgCanvas.deleteSelectedElements()
    }

    this.#textinput.blur()
    this.#curtext.removeEventListener('click', this.#selectAll)
    this.#curtext.removeEventListener('dblclick', this.#selectWord)
    this.#curtext = false

    // if (supportsEditableText()) {
    //   curtext.removeAttribute('editable');
    // }
  }

  /**
   * @param {Element} elem
   * @returns {void}
   */
  setInputElem (elem) {
    this.#textinput = elem
  }

  /**
   * @returns {void}
   */
  clear () {
    if (svgCanvas.getCurrentMode() === 'textedit') {
      svgCanvas.textActions.toSelectMode()
    }
  }

  /**
   * @param {Element} _inputElem Not in use
   * @returns {void}
   */
  init (_inputElem) {
    if (!this.#curtext) {
      return
    }
    let i
    let end
    // if (supportsEditableText()) {
    //   curtext.select();
    //   return;
    // }

    if (!this.#curtext.parentNode) {
      // Result of the ffClone, need to get correct element
      const selectedElements = svgCanvas.getSelectedElements()
      this.#curtext = selectedElements[0]
      svgCanvas.selectorManager.requestSelector(this.#curtext).showGrips(false)
    }

    const len = this.#curtext.getNumberOfChars()

    this.#textbb = utilsGetBBox(this.#curtext)

    // Calculate accumulated transform matrix including all parent groups
    // This fixes the issue where text cursor appears in wrong position
    // when editing text inside a group with transforms
    this.#matrix = this.#getAccumulatedMatrix(this.#curtext)

    const rendered = []
    this.#textinput.focus()

    this.#curtext.addEventListener('click', this.#selectAll)
    this.#curtext.addEventListener('dblclick', this.#selectWord)

    if (!len) {
      end = { x: this.#textbb.x + this.#textbb.width / 2, width: 0 }
    }

    let row = 0
    for (i = 0; i < len; i++) {
      const start = this.#curtext.getStartPositionOfChar(i)
      end = this.#curtext.getEndPositionOfChar(i)

      if (!supportsGoodTextCharPos()) {
        const zoom = svgCanvas.getZoom()
        const offset = svgCanvas.contentW * zoom
        start.x -= offset
        end.x -= offset

        start.x /= zoom
        end.x /= zoom
      }

      const { y, height } = this.#curtext.getExtentOfChar(i)
      const prev = rendered[i - 1]
      if (prev && Math.abs(start.y - prev.baseline) > Math.min(height, prev.height) / 2) row++
      rendered.push({ x: start.x, y, width: end.x - start.x, height, baseline: start.y, row })
    }

    // Only ordinary SVG whitespace collapses. A newline can contribute
    // to a displayed space even though the input drops the newline itself.
    this.#renderedChars = rendered
    const raw = this.#curtext.textContent
    const collapse = raw.length !== len
    const runs = collapse ? /[ \t\r\n]+|[^ \t\r\n]/g : /[\s\S]/g
    this.#chardata = []
    let offset = 0
    let position = 0
    for (const match of raw.matchAll(runs)) {
      const run = match[0]
      const next = offset + fieldText(run).length
      const trimmed = collapse && /[ \t\r\n]/.test(run) &&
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
    this.#setSelection(this.#textinput.selectionStart, this.#textinput.selectionEnd, true)
  }
}

// Export singleton instance for backward compatibility
export const textActionsMethod = new TextActions()
