from pathlib import Path
def rep(path,a,b):
 p=Path('app/src/editor/'+path)
 s=p.read_text()
 assert a in s, a
 p.write_text(s.replace(a,b,1))
rep('components/seText.js','return this.value',"return this.getAttribute('value')")
rep('components/seText.js','this.value = value',"this.setAttribute('value', value)")
rep('Editor.js','} else if (elem && !this.selectedElement?.parentNode) {','} else if (elem && !this.multiselected && !this.selectedElement?.parentNode) {')
rep('components/sePalette.js', 'import styles from "./palette.css?inline"', "import styles from './palette.css?inline'")
rep('components/sePalette.js', 'import paletteHtml from "../templates/palette.html"', "import paletteHtml from '../templates/palette.html'")
rep('components/sePalette.js',"""    this.get('errors').textContent = ''
    this.rows.replaceChildren()""","""    this.get('errors').textContent = ''
    this.get('add').removeAttribute('aria-invalid')
    this.rows.replaceChildren()""")
rep('components/sePalette.js','    const row = this.get(\'row\')',"""    this.get('errors').textContent = ''
    this.get('add').removeAttribute('aria-invalid')
    const row = this.get('row')""")
rep('components/sePalette.js',"""    notice.classList.toggle('error', error)""","""    notice.classList.toggle('error', error)
    if (value && error) notice.scrollIntoView({ block: 'nearest' })""")
rep('components/sePalette.js',"""    this.render()
    this.message(message)""","""    this.render()
    this.message(message)""")
rep('templates/palette.html','>+ New</button>','>+&nbsp;New</button>')
rep('templates/palette.html','>+ Add color</button>','>+&nbsp;Add color</button>')
rep('components/palette.css','  .row label { flex-wrap: wrap; }','  .row label { flex-basis: 9.4em; }')
rep('components/palette.css','  .row label { flex: 1 0 8.6em; }','  .row label { flex: 1 0 9.5em; }')
rep('components/palette.css','  #swatches .square { flex: 1 0 41px; }',"""  #swatches:not(:has(.custom)) {
    display: grid;
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-template-rows: repeat(2,40px);
    grid-auto-columns: 41px;
  }
  #swatches .square { flex: 1 0 41px; }""")
rep('components/palette.css','  #palette_popup footer { gap: 0;',"""  #notice:not(.error):not(:empty) {
    position: absolute;
    bottom: 6px;
    left: 7px;
    padding-inline: 3px;
    background: var(--paper);
    max-width: 102px;
    font-size: 12px;
  }
  #palette_popup footer { gap: 0;""")
rep('components/palette.css','  #palette_popup {\n    bottom: 46px;',"""  #palette_popup {
    bottom: 46px;""")
rep('components/palette.css','button, select, input {\n',"""button, select, input {
  -webkit-tap-highlight-color: transparent;
""")
rep('components/palette.css','  max-height: 42vh;', '  max-height: 39vh;')
rep('components/palette.css','  #palette_holder { display: none; }','  #palette_holder { display: none; }\n  #chooser { font-size: 16px; }')
rep('components/palette.css','  #swatches .custom { flex: 1 0 62px; }','  #swatches .custom { flex: 1 0 max(62px,5.5em); }')
rep('components/palette.css','minmax(62px,1fr)','minmax(5em,1fr)')
rep('components/palette.css','  #scope { font-size: 12px; }','  #scope { font-size: 12px; }\n  .hex { padding-inline: 3px; }')
rep('components/palette.css','  form { padding: 11px; }','  form { padding: 11px; }\n  #rows { max-height: clamp(90px,calc(100dvh - 288px),40dvh); }')
rep('components/palette.css','  min-height: 32px;','  min-height: 32px;')
rep('components/palette.css','  #open { min-height: 38px; margin: 0; }','  #open { min-height: 38px; margin: 0; }')
rep('components/sePalette.js',"""    const buttons = this.active.colors.map((color, i) => {""","""    const buttons = this.active.colors.map((color, i) => {""")
rep('components/sePalette.js',"""      button.addEventListener('contextmenu', apply)""","""      button.addEventListener('contextmenu', event => {
        if (event.button === 2) apply(event)
        else event.preventDefault()
      })""")
rep('components/sePalette.js',"""    this.rows.replaceChildren()""","""    this.rows.replaceChildren()""")
rep('components/sePalette.js',"""    this.get('open').title = 'Palettes · ' + this.active.name""","""    this.get('open').title = 'Palettes · ' + this.active.name""")
rep('components/sePalette.js',"""      this.index = Number(this.chooser.value)
      this.render()""","""      this.index = Number(this.chooser.value)
      this.message('')
      this.render()""")
rep('components/sePalette.js',"""    const chooser""","""    const chooser""") if False else None
# Mark paint batches with their original targets so a repeated fill after undo
# affects the same selection, including shape groups and unchanged members.
rep('../../packages/svgcanvas/core/undo.js',"""        svgCanvas.call('changed', elems)
        if (cmdType === 'BatchCommand'""","""        svgCanvas.call('changed', elems)
        if (cmd.paintSelection) {
          svgCanvas.addToSelection(cmd.paintSelection, cmd.paintSelection.length === 1)
        }
        if (cmdType === 'BatchCommand'""")
rep('../../packages/svgcanvas/core/undo.js',"""    // svgCanvas.addCommandToHistory(batchCmd);
    svgCanvas.undoMgr.addCommandToHistory(batchCmd)""","""    // Reselect the original objects (including groups) after a paint batch.
    if (attr === 'fill' || attr === 'stroke') {
      batchCmd.paintSelection = selectedElements.filter(Boolean)
    }
    svgCanvas.undoMgr.addCommandToHistory(batchCmd)""")
