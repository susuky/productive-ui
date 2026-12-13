from pathlib import Path
d=Path("app/src/editor")
def replace(file,a,b):
 p=d/file
 s=p.read_text()
 assert s.count(a)==1,(file,a)
 p.write_text(s.replace(a,b))
replace('panels/BottomPanel.js',"""    if (
      color !== 'none' &&
      this.editor.svgCanvas.getPaintOpacity(picker) !== 1
    ) {
      this.editor.svgCanvas.setPaintOpacity(picker, 1.0)
    }
""","")
replace('panels/BottomPanel.js',"    this.editor.svgCanvas.setColor(picker, color)", """    // setColor batches every selected shape into one history command.
    // A swatch changes only the color, preserving each shape's opacity.
    this.editor.svgCanvas.setColor(picker, color)""")
replace('panels/TopPanel.html','  </div> <!-- history_panel -->','''    <button id="touch_multi" type="button" aria-pressed="false" title="Tap shapes to add to the selection">Multi-select</button>
  </div> <!-- history_panel -->''')
replace('panels/TopPanel.js',"""    $click($id('tool_undo'), this.clickUndo.bind(this))
    $click($id('tool_redo'), this.clickRedo.bind(this))""","""    // The browser already synthesizes one click per tap on these controls.
    for (const [id, action] of [['tool_undo', this.clickUndo], ['tool_redo', this.clickRedo]]) {
      const button = $id(id)
      button.tabIndex = 0
      button.setAttribute('role', 'button')
      button.setAttribute('aria-label', i18next.t(button.title))
      button.addEventListener('click', action.bind(this))
      button.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          button.click()
        }
      })
    }
    const multi = $id('touch_multi')
    multi.addEventListener('click', () => {
      this.editor.leftPanel.clickSelect()
      const on = multi.getAttribute('aria-pressed') !== 'true'
      multi.setAttribute('aria-pressed', String(on))
      this.editor.svgCanvas.touchMultiSelect = on
    })""")
replace('panels/TopPanel.js','    // update history buttons',"""    const count = this.editor.svgCanvas.getSelectedElements().filter(Boolean).length
    $id('touch_multi').textContent = count ? `Multi-select · ${count}` : 'Multi-select'
    // update history buttons""")
replace('panels/TopPanel.js','    this.editor.svgCanvas.addedNew = false',"""    for (const id of ['tool_undo', 'tool_redo']) {
      $id(id).setAttribute('aria-disabled', String($id(id).disabled))
    }

    this.editor.svgCanvas.addedNew = false""")
replace('../../packages/svgcanvas/core/touch.js','const touchHandler = (ev) => {','const touchHandler = (ev, svgCanvas) => {')
replace('../../packages/svgcanvas/core/touch.js','    shiftKey: false,',"""    shiftKey: Boolean(svgCanvas.touchMultiSelect && svgCanvas.getCurrentMode() === 'select'),""")
p=d/'../../packages/svgcanvas/core/touch.js'
s=p.read_text()
s=s[:s.index("  svgCanvas.svgroot.addEventListener('touchstart'")]+"""  const handleTouch = event => touchHandler(event, svgCanvas)
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    svgCanvas.svgroot.addEventListener(type, handleTouch)
  }
}
"""
p.write_text(s)
replace('extensions/ext-opensave/ext-opensave.js','        await svgEditor.loadSvgString(svgContent)\n        svgEditor.updateCanvas()',"""        await svgEditor.loadSvgString(svgContent)
        svgEditor.updateCanvas(true)""")
replace('extensions/ext-opensave/ext-opensave.js',"if (type === 'save' && handle !== null)","if (type === 'save' && handle)")
replace('extensions/ext-opensave/ext-opensave.js',"""          svgEditor.topPanel.updateTitle(handle.name)
          svgCanvas.runExtensions('onSavedDocument', {
            name: handle.name,
            kind: handle.kind""","""          // The download-based implementation returns no file system handle.
          const name = handle?.name || svgEditor.title
          svgEditor.topPanel.updateTitle(name)
          svgCanvas.runExtensions('onSavedDocument', {
            name,
            kind: handle?.kind || 'file'""")
replace('extensions/ext-storage/storageDialog.html','        max-width: 440px;',"""        max-width: min(440px, calc(100vw - 26px));""")
replace('extensions/ext-storage/storageDialog.html','</style>',"""    #se-storage-pref {
        max-width: calc(100% - 20px);
        min-height: 32px;
    }
    #dialog_buttons button {
        min-width: 74px;
        min-height: 36px;
        margin: 3px 2px 7px;
    }
    #dialog_content { padding-bottom: 8px; }
</style>""")
replace('panels/BottomPanel.html','    <!-- Zoom buttons -->','    <div id="paint_tools">\n    <!-- Zoom buttons -->')
replace('panels/BottomPanel.html','    <se-palette id="palette">','    </div>\n    <se-palette id="palette">')
replace('index.html','width:100%;height:100vh','width:100%;height:100vh;height:100dvh')
