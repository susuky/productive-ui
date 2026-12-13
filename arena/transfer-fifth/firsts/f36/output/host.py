from pathlib import Path
def edit(file,old,new):
 p=Path('src/editor')/file
 text=p.read_text()
 assert old in text, (file,old)
 p.write_text(text.replace(old,new,1))
edit('panels/BottomPanel.html','<div id="tools_bottom">','<div id="paint_bar">\n  <div id="tools_bottom" tabindex="0" aria-label="Zoom and paint tools" role="group">')
edit('panels/BottomPanel.html','    <se-palette id="palette"></se-palette>\n  </div>','  </div>\n  <se-palette id="palette"></se-palette>\n</div>\n')
edit('panels/BottomPanel.js',"""    this.editor.svgCanvas.setColor(picker, color)
    if (
      color !== 'none' &&
      this.editor.svgCanvas.getPaintOpacity(picker) !== 1
    ) {
      this.editor.svgCanvas.setPaintOpacity(picker, 1.0)
    }""","""    // A swatch changes the paint, preserving each shape's own alpha.
    // setColor records the whole selection in one native history batch.
    const canvas = this.editor.svgCanvas
    canvas.setColor(picker, color)
    if (!canvas.getSelectedElements().some(Boolean) && color !== 'none') {
      canvas.setCurShape(picker + '_opacity', 1)
    }""")
edit('panels/BottomPanel.js',"$id('palette').init(i18next)","$id('palette').init(i18next, this.editor)")
edit('panels/TopPanel.html','<se-button id="tool_undo"','<se-button role="button" tabindex="0" id="tool_undo"')
edit('panels/TopPanel.html','<se-button id="tool_redo"','<se-button role="button" tabindex="0" id="tool_redo"')
edit('panels/TopPanel.html','src="redo.svg" disabled></se-button>','''src="redo.svg" disabled></se-button>
    <button type="button" id="select_multiple" aria-pressed="false" title="Select multiple shapes">Multi</button>''')
edit('panels/TopPanel.js',"""    $click($id('tool_undo'), this.clickUndo.bind(this))
    $click($id('tool_redo'), this.clickRedo.bind(this))""","""    // A touch produces a click too. One activation must run one command.
    for (const [id, handler] of [['tool_undo', this.clickUndo], ['tool_redo', this.clickRedo]]) {
      const tool = $id(id)
      tool.addEventListener('click', handler.bind(this))
      tool.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          tool.click()
        }
      })
    }
    const multiple = $id('select_multiple')
    multiple.addEventListener('click', () => {
      this.editor.leftPanel.clickSelect()
      this.editor.svgCanvas.additiveSelection = !this.editor.svgCanvas.additiveSelection
      multiple.setAttribute('aria-pressed', String(this.editor.svgCanvas.additiveSelection))
    })""")
edit('panels/TopPanel.js',"""    this.editor.svgCanvas.addedNew = false""","""    const canvas = this.editor.svgCanvas
    for (const [id, action] of [['tool_undo', 'Undo'], ['tool_redo', 'Redo']]) {
      const button = $id(id)
      const text = canvas.undoMgr['getNext' + action + 'CommandText']()
      button.setAttribute('aria-label', action + (text ? ' ' + text : ''))
      button.setAttribute('aria-disabled', String(button.disabled))
    }
    $id('palette')?.syncSelection?.()
    if (canvas.additiveSelection && !canvas.getSelectedElements().some(Boolean)) {
      canvas.additiveSelection = false
      $id('select_multiple').setAttribute('aria-pressed', 'false')
    }
    this.editor.svgCanvas.addedNew = false""")
edit('../../packages/svgcanvas/core/event.js','} else if (evt.shiftKey && tempJustSelected !== t) {','} else if ((evt.shiftKey || svgCanvas.additiveSelection) && tempJustSelected !== t) {')
edit('../../packages/svgcanvas/core/event.js','if (!evt.shiftKey) {\n            // No need to do the call','if (!evt.shiftKey && !svgCanvas.additiveSelection) {\n            // No need to do the call')
edit('extensions/ext-opensave/ext-opensave.js','svgEditor.updateCanvas()\n        handle = blob.handle','svgEditor.updateCanvas(true)\n        handle = blob.handle ?? null')
edit('extensions/ext-opensave/ext-opensave.js',"if (type === 'save' && handle !== null)", "if (type === 'save' && handle)")
edit('extensions/ext-opensave/ext-opensave.js',"fileName: 'untitled.svg',","fileName: svgEditor.title || 'untitled.svg',")
edit('extensions/ext-opensave/ext-opensave.js',"""          svgEditor.topPanel.updateTitle(handle.name)
          svgCanvas.runExtensions('onSavedDocument', {
            name: handle.name,
            kind: handle.kind""","""          const fileName = handle?.name || svgEditor.title || 'untitled.svg'
          svgEditor.topPanel.updateTitle(fileName)
          svgCanvas.runExtensions('onSavedDocument', {
            name: fileName,
            kind: handle?.kind || 'file'""")
