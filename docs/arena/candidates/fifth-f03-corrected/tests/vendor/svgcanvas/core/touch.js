// The canvas cancels native compatibility mouse events to handle drags.
// Restore text selection and editing gestures after the usual mouseup
// has resolved the actual insertion point, including positioned tspans.
const mouseTypes = { touchstart: 'mousedown', touchmove: 'mousemove', touchend: 'mouseup' }
const tapInterval = 350
const tapDistance = 8

export const init = (svgCanvas) => {
  let start
  let previous
  const reset = () => { previous = start = null }
  // A toolbar action or key starts a different interaction, not a second tap.
  document.addEventListener('pointerdown', ev => {
    if (!svgCanvas.svgroot.contains(ev.target)) reset()
  }, true)
  document.addEventListener('keydown', reset, true)

  const touchHandler = (ev) => {
    ev.preventDefault()
    const type = mouseTypes[ev.type]
    if (!type || ev.changedTouches.length !== 1 || ev.touches?.length > 1) {
      reset()
      return
    }

    const { target, screenX, screenY, clientX, clientY } = ev.changedTouches[0]
    const dispatch = (type, detail = 1) => target.dispatchEvent(new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      view: window,
      detail,
      screenX,
      screenY,
      clientX,
      clientY,
      ctrlKey: ev.ctrlKey,
      altKey: ev.altKey,
      shiftKey: ev.shiftKey,
      metaKey: ev.metaKey
    }))

    if (ev.type === 'touchstart') {
      start = ev.timeStamp
    } else if (ev.type === 'touchmove') {
      reset()
    }
    dispatch(type)
    if (ev.type !== 'touchend') return

    if (start == null || ev.timeStamp - start > tapInterval ||
        !target.closest('text')) {
      reset()
      return
    }
    const mode = svgCanvas.getCurrentMode()
    if (mode === 'select') {
      const text = target.closest('text')
      const repeated = previous?.mode === mode && previous.text === text &&
        start - previous.time <= tapInterval &&
        Math.hypot(clientX - previous.x, clientY - previous.y) <= tapDistance
      previous = repeated ? null : { mode, text, time: ev.timeStamp, x: clientX, y: clientY }
      start = null
      if (repeated) dispatch('dblclick', 2)
      return
    }
    if (mode !== 'textedit') {
      reset()
      return
    }
    const input = document.activeElement
    const offset = input.selectionStart
    if (offset !== input.selectionEnd) {
      reset()
      return
    }
    // Two taps on opposite sides of one glyph place two different carets.
    const repeated = previous?.mode === mode && previous.target === target && previous.offset === offset &&
      start - previous.time <= tapInterval &&
      Math.hypot(clientX - previous.x, clientY - previous.y) <= tapDistance
    const detail = repeated ? previous.detail + 1 : 1
    previous = detail === 3 ? null : { mode, target, offset, detail, time: ev.timeStamp, x: clientX, y: clientY }
    start = null
    for (const type of ['keydown', 'input', 'blur']) input.addEventListener(type, reset, { once: true })
    dispatch('click', detail)
    if (detail === 2) dispatch('dblclick', detail)
  }

  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    svgCanvas.svgroot.addEventListener(type, touchHandler)
  }
}
