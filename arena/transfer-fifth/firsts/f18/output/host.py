from pathlib import Path
def replace(path,a,b):
 p=Path('app/src/editor/'+path)
 s=p.read_text()
 assert a in s, a
 p.write_text(s.replace(a,b,1))
replace('panels/BottomPanel.js',"""    this.editor.svgCanvas.setColor(picker, color)
    if (
      color !== 'none' &&
      this.editor.svgCanvas.getPaintOpacity(picker) !== 1
    ) {
      this.editor.svgCanvas.setPaintOpacity(picker, 1.0)
    }
""","""    // A solid swatch changes only the paint. setColor already batches all
    // selected elements, including group members, into one history entry.
    const canvas = this.editor.svgCanvas
    if (canvas.getPaintOpacity(picker) == null) canvas.setCurShape(picker + '_opacity', 1)
    canvas.setColor(picker, color)
    $id('palette').syncSelection()
""")
replace('Editor.js',"    this.topPanel.togglePathEditMode(isNode, elems)","    this.topPanel.togglePathEditMode(isNode, elems)\n    $id('palette')?.syncSelection()")
replace('Editor.js',"    this.showSaveWarning = true\n\n    // we update", "    this.showSaveWarning = true\n    $id('palette')?.syncSelection()\n\n    // we update")
replace('Editor.js',"""      if (e.target.nodeName !== 'BODY') return
      // normalize key""","""      const inTools = ['palette', 'tool_undo', 'tool_redo', 'tool_multiselect'].includes(e.target.id)
      if (e.target.nodeName !== 'BODY' && !inTools) return
      if (inTools && e.composedPath()[0].matches('input, select, textarea')) return
      // normalize key""")
replace('panels/TopPanel.html','  </div> <!-- history_panel -->', '''    <button type="button" id="tool_multiselect" aria-pressed="false" aria-label="Multi-select" title="Tap shapes to add to the selection">Multi</button>
  </div> <!-- history_panel -->''')
replace('panels/TopPanel.js',"""    $click($id('tool_undo'), this.clickUndo.bind(this))
    $click($id('tool_redo'), this.clickRedo.bind(this))""","""    // A touch generates a click too. Accept exactly one activation per tap.
    for (const action of ['undo', 'redo']) {
      const control = $id('tool_' + action)
      control.tabIndex = 0
      control.setAttribute('role', 'button')
      control.setAttribute('aria-label', i18next.t('tools.' + action))
      control.addEventListener('click', () => {
        if (action === 'undo') this.clickUndo()
        else this.clickRedo()
      })
      control.addEventListener('keydown', event => {
        if (['Enter', ' '].includes(event.key)) {
          event.preventDefault()
          event.stopPropagation()
          control.click()
        }
      })
    }
    const multi = $id('tool_multiselect')
    multi.addEventListener('click', () => {
      this.editor.leftPanel.clickSelect()
      const enabled = multi.getAttribute('aria-pressed') !== 'true'
      multi.setAttribute('aria-pressed', String(enabled))
      this.editor.svgCanvas.touchMultiSelect = enabled
    })""")
replace('components/seButton.js',"      case 'disabled':\n        if (newValue) {","      case 'disabled':\n        this.setAttribute('aria-disabled', String(newValue !== null))\n        if (newValue) {")
replace('../../packages/svgcanvas/core/touch.js','const touchHandler = (ev) => {', 'const touchHandler = (svgCanvas, ev) => {')
replace('../../packages/svgcanvas/core/touch.js','    shiftKey: false,',"    shiftKey: Boolean(svgCanvas.touchMultiSelect && svgCanvas.getMode() === 'select'),")
replace('../../packages/svgcanvas/core/touch.js',"""  svgCanvas.svgroot.addEventListener('touchstart', touchHandler)
  svgCanvas.svgroot.addEventListener('touchmove', touchHandler)
  svgCanvas.svgroot.addEventListener('touchend', touchHandler)
  svgCanvas.svgroot.addEventListener('touchcancel', touchHandler)""","""  const handler = touchHandler.bind(null, svgCanvas)
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    svgCanvas.svgroot.addEventListener(type, handler)
  }""")
replace('extensions/ext-storage/storageDialog.html','        max-width: 440px;',"""        max-width: min(440px, 94vw);
        max-height: 95dvh;
        overflow-y: auto;""")
replace('extensions/ext-storage/storageDialog.html','</style>',"""    #se-storage-pref {max-width: calc(100% - 20px);}
    @media(max-width: 760px) {
        #dialog_buttons button { min-width: 68px; min-height: 36px; margin: 0 3px 6px; }
        #dialog_content label { display: block; }
    }
</style>""")
replace('extensions/ext-storage/storageDialog.html','<select id="se-storage-pref">','<select aria-label="Storage preference" id="se-storage-pref">')
replace('extensions/ext-opensave/ext-opensave.js',"""      svgCanvas.clear()
      try {
        const blob = await fileOpen""","""      try {
        const blob = await fileOpen""")
replace('extensions/ext-opensave/ext-opensave.js',"""        await svgEditor.loadSvgString(svgContent)
        svgEditor.updateCanvas()
        handle = blob.handle""","""        svgCanvas.clear()
        await svgEditor.loadSvgString(svgContent)
        svgEditor.updateCanvas(true)
        handle = blob.handle ?? null""")
replace('extensions/ext-opensave/ext-opensave.js',"""          svgEditor.topPanel.updateTitle(handle.name)
          svgCanvas.runExtensions('onSavedDocument', {
            name: handle.name,
            kind: handle.kind""","""          const name = handle?.name ?? svgEditor.title
          svgEditor.topPanel.updateTitle(name)
          svgCanvas.runExtensions('onSavedDocument', {
            name,
            kind: handle?.kind ?? 'file'""")
