from pathlib import Path
css=Path('src/editor/svgedit.css')
s=css.read_text().replace('#palette [hidden] { display: none; }','#palette [hidden] { display: none !important; }')
s=s.replace('  #palette #pal-toggle { max-width: 52%; padding: 5px 7px; }','''  #palette #pal-toggle { max-width: 45%; padding: 5px 6px; gap: 4px; }
  #palette #js-se-palette .square { flex-basis: 33px; }''')
s=s.replace('''#palette *, #select_multiple''','''@media (min-width: 601px) {
  #palette { justify-content: flex-end; }
  #palette #pal-toggle { order: 1; }
}

#palette *, #select_multiple''')
s=s.replace('''#palette .pal-grid {
  display''','''#palette .pal-grid {
  display''').replace('''  max-height: min(35dvh, 270px);''','''  max-height: min(31dvh, 270px);''')
s=s.replace('#palette #pal-draft { max-height: min(24dvh, 144px); }','#palette #pal-draft { max-height: min(24dvh, 144px); }\n#palette .pal-grid:has(.square:focus-visible) { outline: 1px solid #40565d; outline-offset: 2px; }')
s=s.replace('''  #palette input, #palette select { font-size: 16px; min-height: 40px; }
}''','''  #palette input, #palette select { font-size: 16px; min-height: 40px; }
  #pal-browser, #pal-editor { gap: 7px; }
  #palette .pal-grid { max-height: 133px; }
  #palette #pal-draft { max-height: 92px; }
  #palette #pal-name { min-width: 0; }
  #palette #pal-target { margin-inline-start: auto; }
}

@media (max-height: 550px) and (max-width: 600px) {
  #palette_popup { padding: 8px; }
  #palette #pal-grid { max-height: 88px; }
  #palette #pal-actions { gap: 4px; }
  #palette #pal-actions button { padding-inline: 5px; }
}''')
css.write_text(s)
p=Path('src/editor/components/sePalette.js')
s=p.read_text().replace("    get('hex').value = this.draft[index] || ''","    get('hex').value = this.draft[index] || ''\n    get('hex').placeholder = get('color').value.toUpperCase()")
s=s.replace("    if (focus) this.get(open ? (this.draft ? 'name' : 'list') : 'toggle').focus()","    if (focus) this.get(open ? (this.draft ? 'name' : 'list') : 'toggle').focus({ preventScroll: true })")
s=s.replace("      if (e.key === 'Escape' && !this.panel.hidden) {","""      if (e.target.matches('.square, .pal-more') && ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
        const list = e.target.parentElement
        const buttons = [...list.children]
        const index = buttons.indexOf(e.target)
        const cols = list === this.strip ? 1 : getComputedStyle(list).gridTemplateColumns.split(' ').length
        const next = { ArrowRight: index + 1, ArrowLeft: index - 1, ArrowDown: index + cols, ArrowUp: index - cols, Home: 0, End: buttons.length - 1 }[e.key]
        e.preventDefault()
        if (buttons[next]) {
          e.target.tabIndex = -1
          buttons[next].tabIndex = 0
          buttons[next].focus()
        }
      } else if (e.key === 'Escape' && !this.panel.hidden) {""")
s=s.replace('current.colors.map(color => {', 'current.colors.map((color, i) => {')
s=s.replace("        const btn = this.swatch(color, 'Fill')", "        const btn = this.swatch(color, 'Fill')\n        btn.tabIndex = i === 0 ? 0 : -1")
s=s.replace("      btn.setAttribute('aria-pressed', String(i === index))","      btn.setAttribute('aria-pressed', String(i === index))\n      btn.tabIndex = i === index ? 0 : -1")
s=s.replace("    add.textContent = '+'","    add.textContent = '+'\n    add.tabIndex = index === -1 ? 0 : -1")
s=s.replace("    get('hex').placeholder = get('color').value.toUpperCase()","    get('hex').placeholder = get('color').value.toUpperCase()")
s=s.replace('    if (this.draft) this.finish()', '    if (this.draft) this.finish()')
s=s.replace("    this.get('target').textContent = label","""    this.get('target').textContent = label
    this.get('target').title = selected.map(el => el.id).join(', ')
    if (!this.draft && !this.panel.hidden) this.get('grid').setAttribute('aria-label', 'Apply fill · ' + label)""")
p.write_text(s)
