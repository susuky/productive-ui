from pathlib import Path
core=Path('app/packages/svgcanvas/core')
src=Path('app/src/editor')
def patch(p,a,b):
 s=p.read_text();assert a in s,a;p.write_text(s.replace(a,b,1))
p=core/'elem-get-set.js'
patch(p,"import Paint from './paint.js'","import Paint from './paint.js'\nimport { BatchCommand, ChangeElementCommand } from './history.js'")
patch(p,'  svgCanvas.setColor = setColorMethod', '''  svgCanvas.applySwatch = (type, color) => setColorMethod(type, color, false, true)
  svgCanvas.setColor = setColorMethod''')
patch(p,'const setColorMethod = (type, val, preventUndo) => {','const setColorMethod = (type, val, preventUndo, swatch = false) => {')
patch(p,'''  if (elems.length > 0) {
    if (!preventUndo) {''','''  if (swatch) {
    // A solid swatch and its paint opacity form one editor action. Keep
    // implicit opacity implicit and skip repeats to preserve the redo branch.
    const opacity = type + '-opacity'
    if (val !== 'none') svgCanvas.setCurShape(type + '_opacity', 1)
    const batch = new BatchCommand(type + ' ' + val)
    const changed = []
    for (const el of elems) {
      const old = {}
      if (el.getAttribute(type)?.toLowerCase() !== val.toLowerCase()) {
        old[type] = el.getAttribute(type)
        el.setAttribute(type, val)
      }
      if (val !== 'none' && Number(getComputedStyle(el).getPropertyValue(opacity)) !== 1) {
        old[opacity] = el.getAttribute(opacity)
        el.setAttribute(opacity, '1')
      }
      if (Object.keys(old).length) {
        batch.addSubCommand(new ChangeElementCommand(el, old))
        changed.push(el)
      }
    }
    if (!batch.isEmpty()) {
      batch.paintSelection = selectedElements.filter(Boolean)
      svgCanvas.addCommandToHistory(batch)
      svgCanvas.call('changed', changed)
    }
    return
  }
  if (elems.length > 0) {
    if (!preventUndo) {''')
patch(core/'undo.js', '''        svgCanvas.call('changed', elems)
        if (cmdType === 'BatchCommand' ''','''        svgCanvas.call('changed', elems)
        if (cmd.paintSelection) svgCanvas.selectOnly([...cmd.paintSelection])
        if (cmdType === 'BatchCommand' ''')
patch(core/'touch.js','    shiftKey: false,',"""    shiftKey: ev.currentTarget.hasAttribute('data-multi-select'),""")
p=src/'panels/BottomPanel.js'
s=p.read_text(); i=s.index('    this.editor.svgCanvas.setColor(picker');j=s.index('    this.updateToolButtonState()',i)
p.write_text(s[:i]+'''    this.editor.svgCanvas.applySwatch(picker, color)
'''+s[j:])
p=src/'panels/TopPanel.html'
patch(p,'  </div> <!-- history_panel -->','''    <button type="button" id="multi_select" title="Tap shapes to add or remove them from the selection" aria-label="Multi-select" aria-pressed="false">
      <svg viewBox="0 0 22 22" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <path d="M8 14H3V3H14V8"/><rect x="8" y="8" width="11" height="11" rx="1"/>
        <path d="M10 13l2.5 2.5L17 11"/>
      </svg>Multi
    </button>
  </div> <!-- history_panel -->''')
p=src/'panels/TopPanel.js'
patch(p,'    // update history buttons', '''    $id('palette')?.updateSelection?.()
    const history = this.editor.svgCanvas.undoMgr
    for (const action of ['Undo', 'Redo']) {
      const control = $id('tool_' + action.toLowerCase())
      control.setAttribute('aria-label', (action + ' ' + history['getNext' + action + 'CommandText']()).trim())
    }
    // update history buttons''')
patch(p,'''    $click($id('tool_undo'), this.clickUndo.bind(this))
    $click($id('tool_redo'), this.clickRedo.bind(this))''','''    for (const action of ['Undo', 'Redo']) {
      const control = $id('tool_' + action.toLowerCase())
      control.tabIndex = 0
      control.setAttribute('role', 'button')
      control.addEventListener('keydown', e => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          control.click()
        }
      })
      control.addEventListener('click', () => this['click' + action]())
    }
    const multi = $id('multi_select')
    const setMulti = active => {
      this.editor.svgCanvas.svgroot.toggleAttribute('data-multi-select', active)
      multi.setAttribute('aria-pressed', String(active))
    }
    multi.addEventListener('click', () => {
      this.editor.leftPanel.clickSelect()
      setMulti(multi.getAttribute('aria-pressed') !== 'true')
    })
    $id('tools_left')?.addEventListener('click', () => setMulti(false))
    window.matchMedia('(max-width: 760px), (pointer: coarse)').addEventListener('change', () => setMulti(false))''')
p=src/'extensions/ext-opensave/ext-opensave.js'
patch(p,"if (type === 'save' && handle !== null)", "if (type === 'save' && handle)")
patch(p,'''          svgEditor.topPanel.updateTitle(handle.name)
          svgCanvas.runExtensions('onSavedDocument', {
            name: handle.name,
            kind: handle.kind''','''          const savedName = handle?.name || svgEditor.title
          svgEditor.topPanel.updateTitle(savedName)
          svgCanvas.runExtensions('onSavedDocument', {
            name: savedName,
            kind: handle?.kind || 'file' ''')
patch(p,"kind: handle?.kind || 'file' ","kind: handle?.kind || 'file'")
