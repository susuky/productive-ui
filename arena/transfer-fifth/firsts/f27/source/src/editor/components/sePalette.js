/* globals svgEditor */
/* eslint-disable max-len */
const palette = [
  // Todo: Make into configuration item?
  'none',
  '#000000',
  '#3f3f3f',
  '#7f7f7f',
  '#bfbfbf',
  '#ffffff',
  '#ff0000',
  '#ff7f00',
  '#ffff00',
  '#7fff00',
  '#00ff00',
  '#00ff7f',
  '#00ffff',
  '#007fff',
  '#0000ff',
  '#7f00ff',
  '#ff00ff',
  '#ff007f',
  '#7f0000',
  '#7f3f00',
  '#7f7f00',
  '#3f7f00',
  '#007f00',
  '#007f3f',
  '#007f7f',
  '#003f7f',
  '#00007f',
  '#3f007f',
  '#7f007f',
  '#7f003f',
  '#ffaaaa',
  '#ffd4aa',
  '#ffffaa',
  '#d4ffaa',
  '#aaffaa',
  '#aaffd4',
  '#aaffff',
  '#aad4ff',
  '#aaaaff',
  '#d4aaff',
  '#ffaaff',
  '#ffaad4'
]

const storageKey = 'svgedit.palettes.v1'
const standard = { name: 'Standard', colors: palette.slice(1) }

function normalize (value) {
  const hex = value.trim().replace(/^#/, '')
  if (!/^(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(hex)) return ''
  const full = hex.length === 3 ? [...hex].map(c => c + c).join('') : hex
  return '#' + full.toUpperCase()
}

function readPalette (data) {
  if (typeof data?.name !== 'string' || !data.name.trim() ||
      !Array.isArray(data.colors) || !data.colors.length ||
      !data.colors.every(value => typeof value === 'string' && normalize(value))) {
    throw new Error('Choose a palette JSON file with a name and hex colors.')
  }
  return { name: data.name.trim(), colors: data.colors.map(normalize) }
}

const template = document.createElement('template')
template.innerHTML = `
  <style>
    * { box-sizing: border-box }
    [hidden] { display: none !important }
    :host { font: 13px/1.35 Helvetica, Arial, sans-serif; color: #243139 }
    button, input, select {
      color: inherit;
      font: inherit;
      border: 1px solid #a7b4b9;
      background: white;
      border-radius: 5px;
      min-width: 0;
      min-height: 38px;
      padding: 0 10px;
    }
    input, select { width: 100%; font-size: 15px }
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
    }
    button, select, input[type=color] { cursor: pointer }
    button { font-weight: 600; white-space: nowrap }
    button:disabled { cursor: default; opacity: .35 }
    button:not(:disabled):hover { border-color: #2b3c45; background-color: #e5ebef }
    :focus-visible { outline: 3px solid #0872c8; outline-offset: 1px }
    #toggle {
      background: var(--icon-bg-color-hover);
      color: #fff;
      border: 0;
      display: flex;
      gap: 7px;
      align-items: center;
      flex-shrink: 0;
      height: 36px;
      margin: 0 6px 0 0;
      padding: 0 10px;
    }
    #toggle:hover { color: #ffce43; background: #213039 }
    #toggle:focus-visible { outline: 2px solid #ffcf45; outline-offset: -3px }
    #toggle::after {
      content: "";
      width: 6px;
      height: 6px;
      border: solid var(--orange-color);
      border-width: 2px 2px 0 0;
      transform: translateY(2px) rotate(-45deg);
    }
    #strip {
      display: flex;
      min-width: 0;
      padding: 3px;
      gap: 1px;
      border-radius: 4px;
      background: #f4f6f7;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .square {
      position: relative;
      min-height: 0;
      padding: 0;
      border: 0;
      background: var(--swatch);
      box-shadow: inset 0 0 0 1px #162b3b22;
      border-radius: 4px;
    }
    .square[data-rgb="none"] {
      background: linear-gradient(135deg, white 46%, #d02123 47% 53%, white 54%);
    }
    #strip .square {
      flex: 1 1 26px;
      min-width: 14px;
      max-width: 38px;
      height: 24px;
      border-radius: 2px;
    }
    .square:not(:disabled):hover, .square:focus-visible {
      background-color: var(--swatch);
      outline: 2px solid #172b36;
      outline-offset: -2px;
      box-shadow: inset 0 0 0 4px white;
    }
    dialog {
      width: min(388px, calc(100vw - 16px));
      max-width: none;
      max-height: calc(100dvh - 65px);
      position: fixed;
      inset: auto 10px 53px auto;
      margin: 0;
      border: 1px solid #69787e;
      background: #f5f7f8;
      box-shadow: 0 10px 34px #14262c44;
      color: #243139;
      padding: 0;
      border-radius: 9px;
      overscroll-behavior: contain;
      font: 14px/1.35 Helvetica, Arial, sans-serif;
    }
    dialog::backdrop { background: #1e343d22 }
    dialog > section, dialog > form { padding: 14px; margin: 0 }
    header, .row, .actions, .color-row {
      display: flex;
      align-items: center;
      gap: 7px;
    }
    header { justify-content: space-between; margin: -5px 0 9px }
    h2 { margin: 0; font-size: 18px; letter-spacing: -.25px }
    .plain { background: transparent; border-color: transparent }
    .icon { display: grid; place-items: center; flex: none; width: 38px; padding: 0; font-size: 21px }
    .primary { background: #2b3c45; border-color: #2b3c45; color: white }
    .primary:not(:disabled):hover { background: #142b36 }
    .danger { color: #a82b21 }
    #mode { font-weight: 600; margin: 0 }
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
    }
    #grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(39px,1fr));
      gap: 6px;
    }
    #grid .square { height: 39px }
    #grid.custom { grid-template-columns: repeat(auto-fill, minmax(95px,1fr)) }
    #grid.custom .square {
      display: flex;
      align-items: flex-end;
      height: 61px;
      overflow: hidden;
    }
    #grid.custom span {
      color: #283840;
      background: #fff;
      padding: 4px;
      margin: 1px;
      border-radius: 0 0 3px 3px;
      width: 100%;
      font: 600 12px/1.1 monospace;
      pointer-events: none;
    }
    #grid.custom .square:hover span, #grid.custom .square:focus-visible span { margin: 3px }
    .actions {
      justify-content: flex-end;
      padding-top: 11px;
      border-top: 1px solid #d0dadf;
      margin-top: 14px;
    }
    .actions > :first-child { margin-right: auto }
    label, legend { font-weight: 600 }
    #name { margin-top: 5px }
    #color-head { justify-content: space-between; margin: 12px 0 6px }
    .color-row { margin-top: 5px; gap: 4px }
    .color-row input[type=color] { width: 42px; flex: none; padding: 2px; height: 40px }
    input[type=color]::-webkit-color-swatch-wrapper { padding: 0 }
    input[type=color]::-webkit-color-swatch { border: 0; border-radius: 3px }
    .color-row input[type=text] { font-family: monospace; padding: 0 6px }
    .color-row button { font-size: 18px; min-height: 40px; width: 36px }
    #edit-form .actions { position: sticky; bottom: 0; background: #f5f7f8; padding-bottom: 10px; margin-bottom: -10px }
    [aria-invalid=true] { border-color: #b9311e }
    [role=alert]:not(:empty) { color: #a41c0f; margin: 8px 0; }
    #notice { color: #266448; font-weight: 600 }

    #confirm-name { overflow-wrap: anywhere }
    @media (pointer: coarse), (max-width: 680px) {
      #strip .square { min-width: 36px; height: 35px }
      #strip { gap: 2px }
      #toggle { height: 41px; padding: 0 8px }
      input, select { font-size: 16px }
      button, input, select { min-height: 41px }
    }
    @media (max-width: 680px), (max-height: 550px) {
      dialog { inset: auto 0 0; margin: 0 auto; width: min(100vw, 410px); border-radius: 11px 11px 0 0 }
      dialog > section, dialog > form { padding: 12px }
      .row button, .actions button { padding-inline: 8px }
      #active-name { max-width: 58px }
      dialog { max-height: calc(100dvh - 8px); padding-bottom: env(safe-area-inset-bottom) }
      #grid { gap: 4px; grid-template-columns: repeat(7, minmax(0, 1fr)) }
      #grid .square { height: 41px }
    }
    @media (max-height: 510px) {
      #grid .square { height: 38px }
      #choice { margin: 9px 0 7px }
      #library .actions { margin-top: 10px; padding-top: 8px }
      #library header { margin-bottom: 5px }
      .color-row input { scroll-margin-block: 12px 68px }
    }
  </style>
  <button type="button" id="toggle" aria-haspopup="dialog" aria-controls="dialog" aria-label="Palettes"><span>Palettes<span id="active-name"></span></span></button>
  <div id="strip" role="group" aria-label="Palette swatches"></div>
  <dialog id="dialog" aria-label="Palettes">
    <section id="library">
      <header>
        <h2>Palettes</h2>
        <button id="close" class="plain icon" aria-label="Close palettes" title="Close">×</button>
      </header>
      <div class="row">
        <select id="list" aria-label="Active palette"></select>
        <button id="edit" aria-label="Edit palette">Edit</button>
        <button class="primary" id="new">New palette</button>
      </div>
      <div class="row" id="choice"><div id="mode"></div><div role="status" id="notice"></div></div>
      <div id="grid" role="group" aria-labelledby="mode"></div>
      <div id="error" role="alert"></div>
      <div class="actions">
        <button id="import">Import</button>
        <input id="file" type="file" accept=".json,application/json" hidden>
        <button id="export" title="Download palette as JSON">Export JSON</button>
      </div>
    </section>
    <form id="edit-form" hidden novalidate>
      <header><h2 id="heading"></h2></header>
      <label for="name">Palette name</label>
      <input type="text" id="name" autocomplete="off" placeholder="e.g. Ocean" required>
      <div id="color-head" class="row">
        <strong>Colors</strong>
        <button type="button" id="add">+ Add color</button>
      </div>
      <div id="colors"></div>
      <div id="form-error" role="alert"></div>
      <div class="actions">
        <button type="button" id="delete" class="plain danger">Delete</button>
        <button type="button" id="cancel">Cancel</button>
        <button class="primary" type="submit" id="save">Save palette</button>
      </div>
    </form>
    <section id="confirm" hidden>
      <h2>Delete palette?</h2>
      <p id="confirm-name"></p>
      <div class="actions">
        <button id="back">Cancel</button>
        <button id="remove" class="danger">Delete palette</button>
      </div>
    </section>
  </dialog>
`

const rowTemplate = document.createElement('template')
rowTemplate.innerHTML = `
  <div class="color-row">
    <input type="color">
    <input type="text" autocomplete="off" spellcheck="false" placeholder="#RRGGBB">
    <button type="button" class="icon plain up" title="Move up">↑</button>
    <button type="button" class="icon plain down" title="Move down">↓</button>
    <button type="button" class="icon plain danger" title="Remove color">×</button>
  </div>
`

/** The strip and dialog share the same active palette and canvas change event. */
export class SEPalette extends HTMLElement {
  constructor () {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.append(template.content.cloneNode(true))
    this.ui = Object.fromEntries([...root.querySelectorAll('[id]')].map(el => [el.id, el]))
    const { toggle, dialog, list, strip, grid, file, colors } = this.ui
    this.palettes = [standard]
    this.active = 0
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))
      if (saved) {
        this.palettes.push(...saved.palettes.map(readPalette))
        this.active = this.palettes.findIndex(p => p.name === saved.active)
        if (this.active < 0) this.active = 0
      }
    } catch {
      this.ui.error.textContent = 'Saved palettes could not be loaded.'
    }

    toggle.onclick = () => {
      this.ui.notice.textContent = ''
      this.showLibrary()
      dialog.showModal()
      dialog.scrollTop = 0
      list.focus()
    }
    this.ui.close.onclick = () => dialog.close()
    dialog.addEventListener('cancel', event => {
      if (!this.ui.library.hidden) return
      event.preventDefault()
      if (this.ui.confirm.hidden) this.cancelEdit()
      else this.ui.back.click()
    })
    dialog.onclick = event => {
      if (event.target === dialog && !this.ui.library.hidden) dialog.close()
    }

    list.onchange = () => {
      this.active = list.selectedIndex
      this.ui.notice.textContent = ''
      this.ui.error.textContent = ''
      try {
        if (this.palettes.length > 1) this.store(this.palettes, this.active)
      } catch {
        this.ui.error.textContent = 'Selection changed for this session only.'
      }
      this.refresh()
    }
    this.ui.new.onclick = () => {
      const color = normalize(svgEditor.svgCanvas.getColor('fill') || '') || '#008899'
      this.edit({ name: '', colors: [color] }, 'New palette')
    }
    this.ui.edit.onclick = () => this.edit(this.palettes[this.active], 'Edit palette', this.active)
    this.ui.add.onclick = () => {
      const field = this.addRow('#008899')
      this.numberRows()
      field.focus()
      field.select()
    }
    this.ui.cancel.onclick = () => this.cancelEdit()
    this.ui['edit-form'].onsubmit = event => {
      event.preventDefault()
      this.save()
    }
    colors.oninput = this.ui.name.oninput = event => {
      event.target.removeAttribute('aria-invalid')
      this.ui['form-error'].textContent = ''
    }
    this.ui.delete.onclick = () => {
      this.ui['confirm-name'].textContent = this.palettes[this.editIndex].name
      this.show('confirm')
      this.ui.back.focus()
    }
    this.ui.back.onclick = () => {
      this.show('edit-form')
      this.ui.delete.focus()
    }
    this.ui.remove.onclick = () => {
      const next = this.palettes.filter((_, index) => index !== this.editIndex)
      this.commit(next, 0, 'Palette deleted.')
    }
    this.ui.export.onclick = () => this.download()
    this.ui.import.onclick = () => file.click()
    file.onchange = async () => {
      const source = file.files[0]
      if (!source) return
      file.value = ''
      try {
        const data = readPalette(JSON.parse(await source.text()))
        if (this.isTaken(data.name)) data.name += ' copy'
        this.edit(data, 'Import palette')
      } catch {
        this.ui.error.textContent = 'Choose a palette JSON file with a name and hex colors.'
      }
    }
    for (const area of [strip, grid]) {
      area.onclick = event => this.apply(event)
      area.oncontextmenu = event => this.apply(event)
      area.onkeydown = event => this.navigate(event, area)
    }
    root.addEventListener('keydown', event => {
      // Keep native text editing in the dialog. Outside it, keep editor shortcuts.
      if (dialog.open || !(event.ctrlKey || event.metaKey)) return
      const key = event.key.toLowerCase()
      if (key === 'z' || key === 'y') {
        event.preventDefault()
        document.getElementById(key === 'y' || event.shiftKey ? 'tool_redo' : 'tool_undo').click()
      }
    })
    this.refresh()
  }

  init (i18next) {
    this.ui.strip.title = i18next.t('ui.palette_info')
  }

  show (id) {
    for (const section of this.ui.dialog.children) section.hidden = section.id !== id
    this.ui.dialog.scrollTop = 0
  }

  showLibrary () {
    const selected = svgEditor.svgCanvas.getSelectedElements().filter(Boolean)
    this.ui.mode.textContent = selected.length
      ? `Fill · ${selected.length} selected`
      : 'Fill for new shapes'
    this.show('library')
  }

  refresh () {
    const { list, strip, grid, toggle } = this.ui
    const current = this.palettes[this.active]
    list.replaceChildren(...this.palettes.map(item => new Option(item.name)))
    list.selectedIndex = this.active
    toggle.title = 'Palettes · ' + current.name
    this.ui['active-name'].textContent = this.active ? current.name : ''
    this.ui.edit.hidden = !this.active
    grid.classList.toggle('custom', !!this.active)
    const swatches = this.active ? current.colors : palette
    for (const area of [strip, grid]) {
      const showHex = !!this.active && area === grid
      area.replaceChildren(...swatches.map((color, index) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'square'
        button.dataset.rgb = color
        button.style.setProperty('--swatch', color)
        const label = color === 'none' ? 'No fill' : 'Fill ' + color.toUpperCase()
        button.title = label + ' · Shift for stroke'
        button.setAttribute('aria-label', label)
        button.tabIndex = index ? -1 : 0
        if (showHex) {
          const caption = document.createElement('span')
          caption.textContent = color
          button.append(caption)
        }
        return button
      }))
      area.scrollLeft = 0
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
  }

  navigate (event, area) {
    const items = [...area.children]
    const current = items.indexOf(event.target)
    if (current < 0) return
    const cols = area === this.ui.strip ? items.length : getComputedStyle(area).gridTemplateColumns.split(' ').length
    const positions = {
      Home: 0,
      End: items.length - 1,
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current - cols,
      ArrowDown: current + cols
    }
    if (!(event.key in positions)) return
    event.preventDefault()
    const next = items[positions[event.key]]
    if (!next) return
    items[current].tabIndex = -1
    next.tabIndex = 0
    next.focus()
  }

  apply (event) {
    const target = event.target.closest('.square')
    if (!target) return
    event.preventDefault()
    const color = target.dataset.rgb
    const picker = event.shiftKey || event.button === 2 ? 'stroke' : 'fill'
    this.dispatchEvent(new CustomEvent('change', { detail: { picker, color } }))
    if (this.ui.dialog.open) this.ui.dialog.close()
    this.syncSelection()
    if (event.detail) this.shadowRoot.activeElement?.blur()
  }

  edit (palette, heading, index = -1) {
    this.editIndex = index
    const { name, colors } = this.ui
    this.ui.heading.textContent = heading
    this.ui.delete.hidden = index < 0
    this.ui['form-error'].textContent = ''
    name.removeAttribute('aria-invalid')
    name.value = palette.name
    colors.replaceChildren()
    palette.colors.forEach(color => this.addRow(color))
    this.numberRows()
    this.show('edit-form')
    name.focus()
    name.select()
  }

  cancelEdit () {
    this.showLibrary()
    this.ui.list.focus()
  }

  addRow (color) {
    const row = rowTemplate.content.firstElementChild.cloneNode(true)
    const [picker, hex, up, down, remove] = row.children
    hex.value = picker.value = color
    picker.oninput = () => {
      hex.value = picker.value.toUpperCase()
      hex.removeAttribute('aria-invalid')
    }
    hex.oninput = () => {
      const valid = normalize(hex.value)
      if (valid) picker.value = valid
    }
    const rows = this.ui.colors
    up.onclick = () => {
      rows.insertBefore(row, row.previousElementSibling)
      this.numberRows()
      hex.focus()
    }
    down.onclick = () => {
      rows.insertBefore(row.nextElementSibling, row)
      this.numberRows()
      hex.focus()
    }
    remove.onclick = () => {
      const next = row.nextElementSibling || row.previousElementSibling
      row.remove()
      this.numberRows()
      next.querySelector('input[type=text]').focus()
    }
    rows.append(row)
    return hex
  }

  numberRows () {
    const rows = [...this.ui.colors.children]
    rows.forEach((row, i) => {
      const [picker, hex, up, down, remove] = row.children
      picker.setAttribute('aria-label', 'Pick color ' + (i + 1))
      hex.setAttribute('aria-label', 'Hex color ' + (i + 1))
      up.disabled = !i
      down.disabled = i === rows.length - 1
      remove.disabled = rows.length === 1
      for (const button of [up, down, remove]) {
        button.setAttribute('aria-label', button.title + ' ' + (i + 1))
      }
    })
  }

  isTaken (name, except = -1) {
    return this.palettes.some((p, i) => i !== except && p.name.toLowerCase() === name.toLowerCase())
  }

  invalid (field, message) {
    field.setAttribute('aria-invalid', 'true')
    this.ui['form-error'].textContent = message
    field.focus()
  }

  save () {
    const name = this.ui.name.value.trim()
    if (!name) return this.invalid(this.ui.name, 'Enter a palette name.')
    if (this.isTaken(name, this.editIndex)) return this.invalid(this.ui.name, 'Choose a different palette name.')
    const colors = []
    for (const field of this.ui.colors.querySelectorAll('input[type=text]')) {
      const color = normalize(field.value)
      if (!color) return this.invalid(field, 'Enter a hex color like #1789AB.')
      colors.push(color)
    }
    const next = [...this.palettes]
    const active = this.editIndex < 0 ? next.length : this.editIndex
    next[active] = { name, colors }
    this.commit(next, active, 'Palette saved.')
  }

  store (palettes, active) {
    localStorage.setItem(storageKey, JSON.stringify({
      palettes: palettes.slice(1),
      active: palettes[active].name
    }))
  }

  commit (palettes, active, message) {
    try {
      this.store(palettes, active)
    } catch {
      this.show('edit-form')
      this.ui['form-error'].textContent = 'Could not save. Allow browser storage and try again.'
      return
    }
    this.palettes = palettes
    this.active = active
    this.ui.error.textContent = ''
    this.ui.notice.textContent = message
    this.refresh()
    this.showLibrary()
    this.ui.list.focus()
  }

  download () {
    const { name, colors } = this.palettes[this.active]
    const data = JSON.stringify({ name, colors }, null, 2)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
    link.download = name + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
}

customElements.define('se-palette', SEPalette)
