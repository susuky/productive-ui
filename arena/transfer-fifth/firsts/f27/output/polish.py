from pathlib import Path
d=Path('app/src/editor')
p=d/'components/sePalette.js'
s=p.read_text()
s=s.replace("    input, select { width: 100%; font-size: 15px }","""    input, select { width: 100%; font-size: 15px }
    .row button, .actions button { flex-shrink: 0 }
    #list { flex: 1 1 auto; width: 0; text-overflow: ellipsis }
    #toggle span { display: block; text-align: left }
    #active-name {
      font-size: 11px;
      font-weight: 400;
      line-height: 1.1;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 126px;
      color: #e9f1f5;
    }""").replace("      max-height: calc(100dvh - 22px);","      max-height: calc(100dvh - 65px);")
s=s.replace("    #mode { margin: 16px 0 8px; font-weight: 600 }","""    #mode { font-weight: 600; margin: 0 }
    #choice { justify-content: space-between; margin: 14px 0 8px; font-size: 13px }
    #strip .square[aria-current=true]::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      background: white;
      box-shadow: 0 0 0 2px #243139;
    }""").replace("    #notice:not(:empty) { margin: 10px 0 0 }","")
s=s.replace("      #grid { gap: 5px }","""      #active-name { max-width: 58px }
      dialog { max-height: calc(100dvh - 8px); padding-bottom: env(safe-area-inset-bottom) }
      #grid { gap: 4px; grid-template-columns: repeat(7, minmax(0, 1fr)) }""")
s=s.replace("      #grid .square { height: 41px }","""      #grid .square { height: 41px }
    }
    @media (max-height: 510px) {
      #grid .square { height: 38px }
      #choice { margin: 9px 0 7px }
      #library .actions { margin-top: 10px; padding-top: 8px }
      #library header { margin-bottom: 5px }
      .color-row input { scroll-margin-block: 12px 68px }""")
s=s.replace('aria-controls="dialog">Palettes</button>', 'aria-controls="dialog" aria-label="Palettes"><span>Palettes<span id="active-name"></span></span></button>')
s=s.replace('      <div role="status" id="notice"></div>\n      <div id="mode"></div>', '      <div class="row" id="choice"><div id="mode"></div><div role="status" id="notice"></div></div>')
s=s.replace('    this.ui.edit.hidden = !this.active',"""    this.ui['active-name'].textContent = this.active ? current.name : ''
    this.ui.edit.hidden = !this.active""")
s=s.replace("      area.scrollLeft = 0\n    }\n  }","""      area.scrollLeft = 0
    }
    this.syncSelection()
  }

  syncSelection () {
    const selected = svgEditor.svgCanvas.getSelectedElements().filter(Boolean)
    const first = selected[0]?.getAttribute('fill')
    const common = selected.length && selected.every(el => el.getAttribute('fill') === first)
    const color = common ? first : selected.length ? '' : svgEditor.svgCanvas.getColor('fill')
    const fill = color === 'none' ? color : normalize(color || '')
    if (this.currentFill === fill && this.ui.strip.contains(this.currentSwatch)) return
    this.currentFill = fill
    this.currentSwatch?.removeAttribute('aria-current')
    this.currentSwatch = [...this.ui.strip.children].find(button => button.dataset.rgb.toUpperCase() === fill.toUpperCase())
    this.currentSwatch?.setAttribute('aria-current', 'true')
  }""")
s=s.replace("    if (this.ui.dialog.open) this.ui.dialog.close()","    if (this.ui.dialog.open) this.ui.dialog.close()\n    this.syncSelection()")
s=s.replace("    this.ui.notice.textContent = ''\n      this.showLibrary()", "    this.ui.notice.textContent = ''\n      this.showLibrary()")
p.write_text(s)
p=d/'panels/TopPanel.js'
s=p.read_text().replace("    const count = this.editor.svgCanvas.getSelectedElements().filter(Boolean).length","    $id('palette').syncSelection()\n    const count = this.editor.svgCanvas.getSelectedElements().filter(Boolean).length")
p.write_text(s)
p=d/'panels/TopPanel.html'
p.write_text(p.read_text().replace('<input id="text" type="text"', '<input id="text" tabindex="-1" type="text"'))
p=d/'extensions/ext-storage/storageDialog.html'
p.write_text(p.read_text().replace('min(440px, calc(100vw - 26px))','min(440px,94vw)').replace('calc(100% - 20px)','92%'))
p=d/'svgedit.css'
s=p.read_text().replace('  flex: 1 1 280px;','  flex: 1 1 280px;\n  justify-content: flex-end;').replace('    flex: 1 0 175px;', '    flex: 1 0 175px;\n    justify-content: flex-start;')
p.write_text(s)
