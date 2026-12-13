from pathlib import Path
p=Path('app/src/editor/panels/TopPanel.js')
s=p.read_text().replace("    $click($id('tool_undo'), this.clickUndo.bind(this))","""    for (const id of ['tool_undo', 'tool_redo']) {
      const button = $id(id)
      button.setAttribute('role', 'button')
      button.setAttribute('aria-label', i18next.t(button.title))
      button.tabIndex = 0
      button.onkeydown = event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          if (!button.disabled) button.click()
        }
      }
    }
    $click($id('tool_undo'), this.clickUndo.bind(this))""")
p.write_text(s)

