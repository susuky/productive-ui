from pathlib import Path
def change(file,*pairs):
 p=Path('app/src/editor/'+file)
 s=p.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b,1)
 p.write_text(s)
change('panels/TopPanel.js',("$click($id('tool_undo'), this.clickUndo.bind(this))", "$id('tool_undo').addEventListener('click', this.clickUndo.bind(this))"),("$click($id('tool_redo'), this.clickRedo.bind(this))","$id('tool_redo').addEventListener('click', this.clickRedo.bind(this))"))
change('EditorStartup.js',("const selElements = document.querySelectorAll('select')","const selElements = document.querySelectorAll('select:not(#palette-list)')"))
change('panels/PaletteLibrary.js',
 ("        this.open(this.dock.hidden)","        e.stopImmediatePropagation()\n        this.open(this.dock.hidden)"),
 ("    })\n    this.refresh()","    }, true)\n    this.refresh()"),
 ("(!this.dock.contains(e.target) && e.target !== this.toggle)","(!this.dock.contains(e.target) && e.target !== this.toggle && !e.target.closest('#history_panel'))"))
change('Editor.js',("} else if (elem && !this.selectedElement?.parentNode)", "} else if (elem && !this.multiselected && !this.selectedElement?.parentNode)"))
change('svgedit.css',('#palette-dock #palette-multi { font-size: 12px; gap: 2px; }', '#palette-dock #palette-multi { font-size: 12px; gap: 2px; margin-inline-start: 4px; }'),('.palette-transfer { flex-direction: row; gap: 0; }','.palette-transfer { flex-direction: row; gap: 0; }\n  #palette-dock .palette-transfer button { padding-inline: 4px; }'))
