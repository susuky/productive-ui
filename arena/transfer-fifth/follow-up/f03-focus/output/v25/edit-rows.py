from pathlib import Path
base=Path("app/packages/svgcanvas/core")
path=base/"text-actions.js"
s=path.read_text()
a=s.index('  /**',s.index("    }, 300)\n  }",s.index('  #selectWord =')))
s=s[:a]+"""  // Apply the browser's edit to its original text runs. Copy-on-write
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
      if (raw[i] !== '\\n' && raw[i] !== '\\r') offsets.push(i)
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

"""+s[a:]
path.write_text(s)
path=base/'elem-get-set.js'
s=path.read_text().replace('* @param {string} val - String with the new text\n','* @param {string} val - String with the new text\n* @param {Array} [selection] - Input range before editing\n').replace("const setTextContentMethod = (val) => {\n  const command = svgCanvas.changeSelectedAttribute('#text', val)","const setTextContentMethod = (val, selection) => {\n  const command = svgCanvas.changeSelectedAttribute('#text', val, undefined, selection)")
path.write_text(s)
path=base/'undo.js'
s=path.read_text().replace('export const changeSelectedAttributeNoUndoMethod = (attr, newValue, elems) => {','export const changeSelectedAttributeNoUndoMethod = (attr, newValue, elems, selection) => {').replace('        // const oldW = utilsGetBBox(elem).width;\n        elem.textContent = newValue','        svgCanvas.textActions.replaceText(elem, newValue, selection)').replace('export const changeSelectedAttributeMethod = (attr, val, elems) => {','export const changeSelectedAttributeMethod = (attr, val, elems, selection) => {').replace('  changeSelectedAttributeNoUndoMethod(attr, val, elems)','  changeSelectedAttributeNoUndoMethod(attr, val, elems, selection)').replace('* @param {Element[]} elems - The DOM elements to apply the change to\n','* @param {Element[]} elems - The DOM elements to apply the change to\n* @param {Array} [selection] - Text input range before editing\n')
path.write_text(s)
path=Path('app/src/editor/EditorStartup.js')
s=path.read_text().replace('    const readSelection = () => [textInput.selectionStart, textInput.selectionEnd, textInput.selectionDirection]',"""    const textActions = this.svgCanvas.textActions
    const readSelection = () => [textInput.selectionStart, textInput.selectionEnd, textInput.selectionDirection, textActions.trailing]
    const restoreSelection = ([start, end, direction, trailing]) => {
      textInput.setSelectionRange(start, end, direction)
      textActions.trailing = trailing
    }
    textInput.addEventListener('keydown', evt => {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(evt.key)) textActions.trailing = false
    })""").replace("      this.svgCanvas.changeSelectedAttributeNoUndo('#text', textInput.value, [composition.elem])","""      // Each preedit replaces the original range, regardless of how many
      // intermediate candidates the IME has supplied.
      composition.elem.replaceChildren(...composition.nodes)
      this.svgCanvas.changeSelectedAttributeNoUndo('#text', textInput.value, [composition.elem], beforeInput)""").replace('composition = { elem, value: elem.textContent, nodes: [...elem.childNodes] }','composition = { elem, value: textInput.value, nodes: [...elem.childNodes] }').replace('textInput.setSelectionRange(...beforeInput)', 'restoreSelection(beforeInput)').replace('recordSelection(this.svgCanvas.setTextContent(evt.currentTarget.value))','recordSelection(this.svgCanvas.setTextContent(evt.currentTarget.value, beforeInput))').replace('textInput.setSelectionRange(...range)','restoreSelection(range)')
path.write_text(s)
