from pathlib import Path
def swap(file,a,b):
 p=Path('app')/file;s=p.read_text();assert a in s,a;p.write_text(s.replace(a,b,1))
core='packages/svgcanvas/core/'
src='src/editor/'
swap(core+'touch.js',"shiftKey: ev.currentTarget.hasAttribute('data-multi-select'),","shiftKey: false,")
swap(core+'event.js',"if (!evt.shiftKey) {\n            // No need", "if (!evt.shiftKey && !svgCanvas.multiSelect) {\n            // No need")
swap(core+'event.js',"if (evt.shiftKey && tempJustSelected !== t)", "if ((evt.shiftKey || svgCanvas.multiSelect) && tempJustSelected !== t)")
swap(src+'panels/TopPanel.js',"this.editor.svgCanvas.svgroot.toggleAttribute('data-multi-select', active)", "this.editor.svgCanvas.multiSelect = active")
for action in ('undo','redo'):
 swap(src+'panels/TopPanel.js',f"undoMgr.{action}()\n      this.editor.layersPanel.populateLayers()",f"undoMgr.{action}()\n      if (!this.editor.svgCanvas.getSelectedElements().some(Boolean)) this.editor.layersPanel.populateLayers()")
swap(src+'extensions/ext-opensave/ext-opensave.js',"await svgEditor.loadSvgString(svgContent)\n        svgEditor.updateCanvas()","await svgEditor.loadSvgString(svgContent)\n        svgEditor.updateCanvas(true)")
swap(src+'components/sePalette.html', "#notice { margin:", "#question { overflow-wrap:anywhere; }\n#notice { margin:")
swap(src+'components/sePalette.html',"#swatches { max-height:57px; }", "#swatches { max-height:50px; }")
swap(src+'components/sePalette.html',"max-height:min(24dvh,142px);","max-height:min(24dvh,136px);")
swap(src+'components/sePalette.html', "button, select, input[type=color] { cursor:pointer;", "button, select, input[type=color] { -webkit-tap-highlight-color:transparent; cursor:pointer;")
swap(src+'components/sePalette.js', "    ui.list.onchange", "    ui.list.onchange")
swap(src+'components/sePalette.js', "    this.paint(color, true)", "    if (e.pointerType !== 'touch') this.paint(color, true)")
