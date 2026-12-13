from pathlib import Path
def change(filename, edits):
 p=Path('app')/filename
 contents=p.read_text()
 for src,dst in edits:
  assert src in contents,src
  contents=contents.replace(src,dst,1)
 p.write_text(contents)
change('src/editor/panels/BottomPanel.js', [("""    if (
      color !== 'none' &&
      this.editor.svgCanvas.getPaintOpacity(picker) !== 1
    ) {
      this.editor.svgCanvas.setPaintOpacity(picker, 1.0)
    }""","""    // setColor already records a single batch for every affected shape.
    // A swatch changes only color. Keep each shape's own paint opacity.
    if (color !== 'none' && !this.selectedElement && !this.multiselected) {
      this.editor.svgCanvas.setCurShape(`${picker}_opacity`, 1)
    }""")])
change('src/editor/panels/BottomPanel.html', [('<div id="tools_bottom">','<div id="tools_bottom">\n  <div id="paint_tools">'),('    <se-palette','  </div>\n    <se-palette')])
change('src/editor/panels/TopPanel.html', [('  </div> <!-- history_panel -->','''  </div> <!-- history_panel -->
  <button id="tool_multitouch" type="button" aria-pressed="false" title="Tap more shapes to add to the selection" hidden>+ Select</button>''')])
change('src/editor/panels/TopPanel.js', [('    // update history buttons','''    const additive = $id('tool_multitouch')
    additive.hidden = !this.multiselected && !elem
    if (additive.hidden || currentMode !== 'select') {
      additive.setAttribute('aria-pressed', 'false')
      this.editor.svgCanvas.additiveTouchSelection = false
    }

    // update history buttons'''),('''    $click($id('tool_undo'), this.clickUndo.bind(this))
    $click($id('tool_redo'), this.clickRedo.bind(this))''','''    // A tap synthesizes a click. Handle it once, including in a long history.
    for (const [id, action] of [['tool_undo', this.clickUndo], ['tool_redo', this.clickRedo]]) {
      const control = $id(id)
      control.setAttribute('role', 'button')
      control.setAttribute('aria-label', i18next.t(control.title))
      control.tabIndex = 0
      control.addEventListener('click', action.bind(this))
      control.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          control.click()
        }
      })
    }
    const additive = $id('tool_multitouch')
    additive.addEventListener('click', () => {
      const enabled = additive.getAttribute('aria-pressed') !== 'true'
      additive.setAttribute('aria-pressed', String(enabled))
      this.editor.svgCanvas.additiveTouchSelection = enabled
    })''')])
change('packages/svgcanvas/core/touch.js',[('const touchHandler = (ev) => {','const touchHandler = (ev, svgCanvas) => {'),('shiftKey: false,',"""shiftKey: svgCanvas.additiveTouchSelection && svgCanvas.getCurrentMode() === 'select',"""),("""  svgCanvas.svgroot.addEventListener('touchstart', touchHandler)
  svgCanvas.svgroot.addEventListener('touchmove', touchHandler)
  svgCanvas.svgroot.addEventListener('touchend', touchHandler)
  svgCanvas.svgroot.addEventListener('touchcancel', touchHandler)""","""  const handleTouch = ev => touchHandler(ev, svgCanvas)
  for (const event of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    svgCanvas.svgroot.addEventListener(event, handleTouch)
  }""")])
change('src/editor/Editor.js',[("""      if (e.target.nodeName !== 'BODY') return
      // normalize key""","""      const historyShortcut = (e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())
      const toolbar = e.target.closest('#history_panel, #palette') && !e.target.shadowRoot?.querySelector('dialog[open]')
      if (e.target.nodeName !== 'BODY' && !(toolbar && historyShortcut)) return
      // normalize key""")])
change('src/editor/extensions/ext-opensave/ext-opensave.js', [('''      svgCanvas.clear()
      try {
        const blob = await fileOpen''','''      try {
        const blob = await fileOpen'''),('''        await svgEditor.loadSvgString(svgContent)
        svgEditor.updateCanvas()
        handle = blob.handle''','''        svgCanvas.clear()
        await svgEditor.loadSvgString(svgContent)
        svgEditor.updateCanvas(true)
        handle = blob.handle ?? null'''),('''          svgEditor.topPanel.updateTitle(handle.name)
          svgCanvas.runExtensions('onSavedDocument', {
            name: handle.name,
            kind: handle.kind''','''          const savedName = handle?.name || svgEditor.title
          svgEditor.topPanel.updateTitle(savedName)
          svgCanvas.runExtensions('onSavedDocument', {
            name: savedName,
            kind: handle?.kind || 'file' '''.rstrip()),("""        $click($id('tool_open'), clickOpen.bind(this))
        $click($id('tool_save'), clickSave.bind(this, 'save'))
        $click($id('tool_save_as'), clickSave.bind(this, 'saveas'))""","""        $id('tool_open').addEventListener('click', clickOpen.bind(this))
        $id('tool_save').addEventListener('click', clickSave.bind(this, 'save'))
        $id('tool_save_as').addEventListener('click', clickSave.bind(this, 'saveas'))""")])
change('src/editor/svgedit.css',[('''#tools_bottom {
  grid-area: bottom;''','''#tools_bottom {
  grid-area: bottom;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  padding-right: 6px;
}

#paint_tools {
  flex: 0 1 426px;
  min-width: 0;'''),('#tools_bottom::-webkit-scrollbar {','#paint_tools::-webkit-scrollbar {'),('#tools_bottom::-webkit-scrollbar-track {','#paint_tools::-webkit-scrollbar-track {'),('#tools_bottom::-webkit-scrollbar-thumb {','#paint_tools::-webkit-scrollbar-thumb {'),('''#palette {
  margin-left: auto;
  margin-right: 16px;
  display: flex;
  align-items: center;
}''','''#palette {
  flex: 1 1 0;
  min-width: 150px;
  display: flex;
  align-items: center;
}

#tool_multitouch {
  display: none;
}

@media (pointer: coarse) {
  #tool_multitouch:not([hidden]) {
    display: block;
    height: 38px;
    margin: 1px 4px;
    padding: 0 8px;
    font: bold 12px Verdana, sans-serif;
    color: white;
    background: #49575d;
    border: none;
    border-radius: 3px;
    white-space: nowrap;
  }
  #tool_multitouch[aria-pressed="true"] {
    color: var(--icon-bg-color-hover);
    background: var(--orange-color);
  }
}

#history_panel se-button:focus-visible {
  outline: 2px solid white;
  outline-offset: -2px;
}

/* Keep the drawing stationary as selection-specific tools appear. */
@media (max-width: 960px) {
  .svg_editor {
    --top-toolbar-min-height: 44px;
    grid-template-rows: 44px 15px minmax(0, 1fr) 48px;
  }
  #tools_top {
    min-width: 0;
    flex-wrap: nowrap;
    align-items: center;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: thin;
  }
  #tools_top > * {
    flex: none;
    flex-wrap: nowrap;
    align-items: center;
  }
  #history_panel {
    position: sticky;
    left: 0;
    z-index: 2;
    order: -2;
    padding-right: 3px;
    border-right: 1px solid var(--input-color);
  }
  #history_panel se-button {
    display: grid;
    place-items: center;
    width: 40px;
    height: 42px;
  }
  #tool_multitouch {
    order: -1;
  }
  #title_panel p {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    max-width: 22vw;
    margin-inline: 4px;
  }
  #main_button {
    align-self: center;
  }
  #paint_tools {
    flex-basis: 34vw;
    height: 46px;
  }
  #fill_color, #stroke_color {
    order: -1;
  }
  #tools_bottom {
    padding-bottom: env(safe-area-inset-bottom);
  }
  #svgroot {
    touch-action: none;
  }
}''')])
