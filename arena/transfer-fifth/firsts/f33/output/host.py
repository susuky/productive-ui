from pathlib import Path
def replace(file,old,new):
    path=Path('app')/file
    code=path.read_text()
    assert old in code, (file,old)
    path.write_text(code.replace(old,new,1))
ed='src/editor/'
top=ed+'panels/TopPanel.html'
replace(top,'<div id="history_panel">','''<div id="history_panel">
    <button id="multi_select" type="button" title="Select multiple shapes" aria-label="Select multiple shapes" aria-pressed="false">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <rect x="2" y="2" width="10" height="10" rx="1" stroke-dasharray="3 2"/>
        <path d="M8 12v6h10V8h-6M5 7h4M7 5v4"/>
      </svg>
      Multi
    </button>''')
for name in ('undo','redo'):
    replace(top,'id="tool_'+name+'"','id="tool_'+name+'" role="button" aria-label="'+name.capitalize()+'" tabindex="0"')
top=ed+'panels/TopPanel.js'
replace(top,"    $click($id('tool_undo'), this.clickUndo.bind(this))",'''    const multi = $id('multi_select')
    multi.addEventListener('click', () => {
      this.editor.leftPanel.clickSelect()
      const active = !this.editor.svgCanvas.additiveSelection
      this.editor.svgCanvas.additiveSelection = active
      multi.setAttribute('aria-pressed', active)
    })
    for (const id of ['tool_undo', 'tool_redo']) {
      $id(id).addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          event.currentTarget.click()
        }
      })
    }
    $click($id('tool_undo'), this.clickUndo.bind(this))''')
replace(top,'      this.editor.svgCanvas.undoMgr.getRedoStackSize() === 0', '''      this.editor.svgCanvas.undoMgr.getRedoStackSize() === 0
    for (const id of ['tool_undo', 'tool_redo']) {
      $id(id).setAttribute('aria-disabled', $id(id).disabled)
    }
    this.editor.bottomPanel?.palettes?.updateSelection()''')
replace(ed+'panels/LeftPanel.js','    if (button.disabled) return false', '''    if (button.disabled) return false
    if (button !== 'tool_select' && this.editor.svgCanvas.additiveSelection) {
      this.editor.svgCanvas.additiveSelection = false
      $id('multi_select').setAttribute('aria-pressed', 'false')
    }''')
ev='packages/svgcanvas/core/event.js'
replace(ev,'if (!evt.shiftKey) {\n            // No need', 'if (!evt.shiftKey && !svgCanvas.additiveSelection) {\n            // No need')
replace(ev,"if (selectedElements[0].nodeName === 'path' && !selectedElements[1]) {", """if (svgCanvas.additiveSelection && tempJustSelected !== t) {
            svgCanvas.removeFromSelection([t])
          } else if (selectedElements[0].nodeName === 'path' && !selectedElements[1]) {""")
op=ed+'extensions/ext-opensave/ext-opensave.js'
replace(op,'      svgCanvas.clear()\n      try {\n        const blob', '      try {\n        const blob')
replace(op,'        await svgEditor.loadSvgString(svgContent)\n        svgEditor.updateCanvas()','''        svgCanvas.clear()
        await svgEditor.loadSvgString(svgContent)
        svgEditor.updateCanvas(true)''')
replace(op,"          svgEditor.topPanel.updateTitle(handle.name)\n          svgCanvas.runExtensions('onSavedDocument', {\n            name: handle.name,\n            kind: handle.kind", """          // Browser downloads finish without returning a file handle.
          const name = handle?.name || svgEditor.title
          svgEditor.topPanel.updateTitle(name)
          svgCanvas.runExtensions('onSavedDocument', {
            name,
            kind: handle?.kind || 'file'""")
bottom=ed+'panels/BottomPanel.js'
replace(bottom,"import BottomPanelHtml", "import Palettes from './Palettes.js'\nimport BottomPanelHtml")
replace(bottom,"    $id('palette').init(i18next)", """    $id('palette').init(i18next)
    this.palettes = new Palettes(this)""")
replace(bottom,'''    this.editor.svgCanvas.setColor(picker, color)
    if (
      color !== 'none' &&
      this.editor.svgCanvas.getPaintOpacity(picker) !== 1
    ) {
      this.editor.svgCanvas.setPaintOpacity(picker, 1.0)
    }''', '''    // Saved palettes change only the fill. The original strip also resets
    // explicit paint transparency. Keep both in the same history action.
    this.editor.svgCanvas.applySwatch(picker, color, !e.detail.saved)''')
core='packages/svgcanvas/core/elem-get-set.js'
replace(core,'  svgCanvas.setColor = setColorMethod', '  svgCanvas.applySwatch = applySwatch\n  svgCanvas.setColor = setColorMethod')
replace(core,'''  const selectedElements = svgCanvas.getSelectedElements()
  svgCanvas.setCurShape(type, val)
  svgCanvas.setCurProperties(`${type}_paint`, { type: 'solidColor' })
  const elems = []''','''  const elems = paintTargets(type)
  svgCanvas.setCurShape(type, val)
  svgCanvas.setCurProperties(`${type}_paint`, { type: 'solidColor' })
  if (elems.length > 0) {
    if (!preventUndo) {
      svgCanvas.changeSelectedAttribute(type, val, elems)
      svgCanvas.call('changed', elems)
    } else {
      svgCanvas.changeSelectedAttributeNoUndo(type, val, elems)
    }
  }
}

// Capture each target's original paint, including omitted attributes, once.
// The normal editor history and change event drive Undo, Redo, and Save.
const applySwatch = (type, color, resetOpacity) => {
  const { BatchCommand, ChangeElementCommand } = svgCanvas.history
  const command = new BatchCommand(`Change ${type}`)
  const opacity = type + '-opacity'
  svgCanvas.setCurShape(type, color)
  svgCanvas.setCurProperties(type + '_paint', { type: 'solidColor' })
  if (color !== 'none') svgCanvas.setCurShape(type + '_opacity', 1)

  for (const elem of paintTargets(type)) {
    if (['title', 'desc', 'image', 'foreignObject'].includes(elem.localName)) continue
    const old = {}
    const value = elem.getAttribute(type)
    if (value?.toLowerCase() !== color.toLowerCase()) {
      old[type] = value
      elem.setAttribute(type, color)
    }
    if (color !== 'none' && resetOpacity && elem.hasAttribute(opacity) && Number(elem.getAttribute(opacity)) !== 1) {
      old[opacity] = elem.getAttribute(opacity)
      elem.setAttribute(opacity, 1)
    }
    if (Object.keys(old).length) command.addSubCommand(new ChangeElementCommand(elem, old))
  }
  if (command.isEmpty()) return
  svgCanvas.addCommandToHistory(command)
  svgCanvas.call('changed', command.elements())
}

const paintTargets = (type) => {
  const selectedElements = svgCanvas.getSelectedElements()
  const elems = []''')
replace(core,'''  if (elems.length > 0) {
    if (!preventUndo) {
      svgCanvas.changeSelectedAttribute(type, val, elems)
      svgCanvas.call('changed', elems)
    } else {
      svgCanvas.changeSelectedAttributeNoUndo(type, val, elems)
    }
  }
}

/**
* Apply the current gradient''','''  return elems
}

/**
* Apply the current gradient''')
