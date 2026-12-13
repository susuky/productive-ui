from pathlib import Path
def patch(path, *pairs):
 p=Path(path)
 s=p.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b,1)
 p.write_text(s)
patch('src/editor/components/sePalette.js',('const palette = [','export const palette = ['))
patch('src/editor/panels/BottomPanel.js',
 ("import BottomPanelHtml", "import PaletteLibrary from './PaletteLibrary.js'\nimport BottomPanelHtml"),
 ("    const { curConfig }", "    this.palettes = new PaletteLibrary(this)\n    const { curConfig }"),
 ("    // shift key or right click for stroke\n    const { picker, color } = e.detail", """    this.applySwatch(e.detail.picker, e.detail.color, true)
  }

  applySwatch (picker, color, resetOpacity = false) {"""),
 ("""    this.editor.svgCanvas.setColor(picker, color)
    if (
      color !== 'none' &&
      this.editor.svgCanvas.getPaintOpacity(picker) !== 1
    ) {
      this.editor.svgCanvas.setPaintOpacity(picker, 1.0)
    }""", """    this.editor.svgCanvas.setColor(picker, color, false, resetOpacity && color !== 'none')"""))
patch('src/editor/Editor.js',
 ("    this.svgCanvas.runExtensions(\n      'selectedChanged',","    this.bottomPanel.palettes?.updateSelection()\n    this.svgCanvas.runExtensions(\n      'selectedChanged',"),
 ("    this.svgCanvas.runExtensions(\n      'elementChanged',","    this.bottomPanel.palettes?.updateSelection()\n    this.svgCanvas.runExtensions(\n      'elementChanged',"))
patch('packages/svgcanvas/core/elem-get-set.js',
 ("const setColorMethod = (type, val, preventUndo) => {", "const setColorMethod = (type, val, preventUndo, resetOpacity = false) => {"),
 ("  const elems = []\n  /**\n*\n* @param {Element} e", """  if (resetOpacity) svgCanvas.setCurShape(type + '_opacity', 1)
  const elems = []
  /**
*
* @param {Element} e"""),
 ("      svgCanvas.changeSelectedAttribute(type, val, elems)","""      // The fixed strip sets opaque paint. Group both attributes in one transaction.
      const opacity = type + '-opacity'
      const translucent = resetOpacity && elems.filter(el => el.hasAttribute(opacity) && Number(el.getAttribute(opacity)) !== 1)
      if (translucent.length) {
        const { undoMgr } = svgCanvas
        const change = new svgCanvas.history.BatchCommand('Change ' + type)
        for (const [attr, value, targets] of [[type, val, elems], [opacity, 1, translucent]]) {
          undoMgr.beginUndoableChange(attr, targets)
          svgCanvas.changeSelectedAttributeNoUndo(attr, value, targets)
          const command = undoMgr.finishUndoableChange()
          if (!command.isEmpty()) change.addSubCommand(command)
        }
        if (!change.isEmpty()) undoMgr.addCommandToHistory(change)
      } else {
        svgCanvas.changeSelectedAttribute(type, val, elems)
      }"""))
patch('packages/svgcanvas/core/event.js',
 ('} else if (evt.shiftKey && tempJustSelected !== t)', '} else if ((evt.shiftKey || svgCanvas.additiveSelection) && tempJustSelected !== t)'),
 ('if (!evt.shiftKey) {\n            // No need to do the call', 'if (!evt.shiftKey && !svgCanvas.additiveSelection) {\n            // No need to do the call'))
patch('src/editor/extensions/ext-opensave/ext-opensave.js',
 ('      svgCanvas.clear()\n      try {\n        const blob = await fileOpen','      try {\n        const blob = await fileOpen'),
 ('        await svgEditor.loadSvgString(svgContent)\n        svgEditor.updateCanvas()', '        svgCanvas.clear()\n        await svgEditor.loadSvgString(svgContent)\n        svgEditor.updateCanvas(true)'),
 ('          svgEditor.topPanel.updateTitle(handle.name)', '          if (!handle) return // Download completed without a native file handle.\n          svgEditor.topPanel.updateTitle(handle.name)'))
patch('src/editor/svgedit.css',
 ('minmax(var(--top-toolbar-min-height), auto) 15px 1fr 40px;', 'minmax(var(--top-toolbar-min-height), auto) 15px minmax(0, 1fr) auto 44px;'),
 ('    "left bottom bottom bottom bottom";','    "palettes palettes palettes palettes palettes"\n    "bottom bottom bottom bottom bottom";'))

