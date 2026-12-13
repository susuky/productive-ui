const palette = [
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

const builtin = { name: 'SVG-Edit', colors: palette }
const storageKey = 'svgedit.palettes'
const hexColor = value => {
  if (typeof value !== 'string') return null
  let hex = value.trim().replace(/^#/, '')
  if (hex.length === 3) hex = [...hex].map(c => c + c).join('')
  return /^[\da-f]{6}$/i.test(hex) ? '#' + hex.toUpperCase() : null
}

const fromFile = data => {
  const name = typeof data?.name === 'string' && data.name.trim()
  if (!name || !Array.isArray(data.colors) || !data.colors.length) throw new Error()
  const colors = data.colors.map(hexColor)
  if (colors.includes(null)) throw new Error()
  return { name, colors }
}

const template = document.createElement('template')
template.innerHTML = `
  <button type="button" id="pal-toggle" aria-controls="palette_popup" aria-expanded="false">
    <span id="pal-title">Palettes</span>
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2 8 6 4 10 8" fill="none" stroke="currentColor" stroke-width="2"/>
    </svg>
  </button>
  <div id="js-se-palette" role="group" aria-label="Quick fill"></div>
  <section id="palette_popup" aria-label="Color palettes" hidden>
    <div id="pal-browser">
      <div class="pal-row">
        <select aria-label="Active palette" id="pal-list"></select>
        <button id="pal-new" class="pal-primary" aria-label="New palette">+ New</button>
        <button id="pal-close" class="pal-icon" aria-label="Close palettes" title="Close palettes">×</button>
      </div>
      <div id="pal-grid" class="pal-grid" role="group" aria-label="Apply fill"></div>
      <div class="pal-row pal-tools">
        <button id="pal-edit" aria-label="Edit palette">Edit</button>
        <button id="pal-export" aria-label="Export palette" title="Export JSON">Export</button>
        <button id="pal-import" aria-label="Import palette" title="Import JSON">Import</button>
        <input type="file" hidden id="pal-file" accept=".json,application/json">
        <span id="pal-target"></span>
      </div>
    </div>
    <div id="pal-editor" hidden>
      <div class="pal-row">
        <strong id="pal-heading"></strong>
        <button id="pal-cancel">Cancel</button>
        <button id="pal-save" class="pal-primary" aria-label="Save palette">Save</button>
      </div>
      <input id="pal-name" type="text" placeholder="Palette name" aria-label="Palette name" autocomplete="off">
      <div id="pal-draft" class="pal-grid" role="group" aria-label="Edit swatches"></div>
      <div class="pal-row">
        <input id="pal-color" type="color" aria-label="Choose color" title="Choose color">
        <input id="pal-hex" type="text" autocomplete="off" spellcheck="false" placeholder="#RRGGBB" aria-label="Hex color">
        <button id="pal-add" class="pal-primary">Add</button>
      </div>
      <div class="pal-row" id="pal-actions">
        <button id="pal-left" class="pal-icon" title="Move left" aria-label="Move left">←</button>
        <button id="pal-right" class="pal-icon" title="Move right" aria-label="Move right">→</button>
        <button id="pal-remove" aria-label="Remove swatch">Remove</button>
        <button id="pal-delete" class="pal-danger" aria-label="Delete palette">Delete palette</button>
      </div>
      <div id="pal-confirm" class="pal-row" hidden>
        <strong>Delete palette?</strong>
        <button id="pal-keep">Keep</button>
        <button id="pal-yes" class="pal-danger">Delete</button>
      </div>
    </div>
    <div id="pal-status" role="status"></div>
  </section>`

export class SEPalette extends HTMLElement {
  init (i18next, editor) {
    this.editor = editor
    this.canvas = editor.svgCanvas
    this.replaceChildren(template.content.cloneNode(true))
    this.get = id => this.querySelector('#pal-' + id)
    const get = this.get
    const on = (id, fn) => get(id).addEventListener('click', fn)
    this.panel = this.querySelector('#palette_popup')
    this.strip = this.querySelector('#js-se-palette')
    this.strip.title = i18next.t('ui.palette_info')
    this.items = [builtin]
    this.active = 0
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey))
      if (stored) {
        this.items.push(...stored.palettes.map(fromFile))
        const idx = this.items.findIndex(p => p.name === stored.active)
        if (idx >= 0) this.active = idx
      }
    } catch {
      this.message('Could not read saved palettes. Check browser storage.', true)
    }
    this.renderPalette()
    on('toggle', () => this.toggle(this.panel.hidden))
    on('close', () => this.toggle(false))
    on('new', () => this.edit(-1))
    on('edit', () => this.edit(this.active))
    on('save', () => this.save())
    on('cancel', () => this.finish())
    on('add', () => this.commitColor())
    on('remove', () => {
      this.draft.splice(this.index, 1)
      this.selectColor(Math.min(this.index, this.draft.length - 1))
    })
    on('left', () => this.move(-1))
    on('right', () => this.move(1))
    on('delete', () => this.confirmDelete(true))
    on('keep', () => this.confirmDelete(false))
    on('yes', () => {
      const items = this.items.filter((_, i) => i !== this.editing)
      if (this.persist(items, 0)) {
        this.finish()
        this.message('Palette deleted')
      }
    })
    on('export', () => this.download())
    on('import', () => get('file').click())
    get('file').addEventListener('change', async e => {
      const [file] = e.target.files
      if (!file) return
      e.target.value = ''
      try {
        const imported = fromFile(JSON.parse(await file.text()))
        const base = imported.name
        let n = 2
        while (this.taken(imported.name)) imported.name = base + ' (' + n++ + ')'
        if (this.persist([...this.items, imported], this.items.length)) {
          this.message('Imported ' + imported.name)
          get('list').focus()
        }
      } catch {
        this.message('Choose a palette JSON file with a name and hex colors.', true)
      }
    })
    get('list').addEventListener('change', e => {
      this.active = Number(e.target.value)
      this.message('')
      this.renderPalette()
      this.persist(this.items, this.active)
    })
    get('hex').addEventListener('input', e => {
      this.message('')
      const color = hexColor(e.target.value)
      if (color) get('color').value = color
    })
    get('color').addEventListener('input', e => {
      this.message('')
      get('hex').value = e.target.value.toUpperCase()
    })
    this.addEventListener('keydown', e => {
      if (e.isComposing) return
      if (e.target.matches('.square, .pal-more') && ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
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
      } else if (e.key === 'Escape' && !this.panel.hidden) {
        e.preventDefault()
        if (this.draft) this.finish()
        else this.toggle(false)
      } else if (e.key === 'Enter' && e.target === get('hex')) {
        e.preventDefault()
        this.commitColor()
      } else if (e.key === 'Enter' && e.target === get('name')) {
        e.preventDefault()
        get('hex').focus()
      } else if (!/^(INPUT|SELECT)$/.test(e.target.tagName) && (e.ctrlKey || e.metaKey)) {
        const key = e.key.toLowerCase()
        if (key !== 'z' && key !== 'y') return
        e.preventDefault()
        const redo = key === 'y' || e.shiftKey
        document.getElementById(redo ? 'tool_redo' : 'tool_undo').click()
      }
    })
    this.outside = e => {
      if (!this.panel.hidden && !this.contains(e.target)) this.toggle(false, false)
    }
    document.addEventListener('pointerdown', this.outside)
    this.panelSize = new ResizeObserver(() => this.keepDrawingVisible())
    this.panelSize.observe(this.panel)
  }

  disconnectedCallback () {
    document.removeEventListener('pointerdown', this.outside)
    this.panelSize?.disconnect()
  }

  // Fit the drawing above the phone panel by temporarily scrolling the
  // existing workarea. The document scale and selection remain unchanged.
  keepDrawingVisible () {
    if (this.panel.hidden || window.innerWidth > 600) return
    const area = this.editor.workarea
    const top = area.getBoundingClientRect().top
    const bottom = this.panel.getBoundingClientRect().top
    const selected = this.canvas.getSelectedElements().filter(Boolean)
    const boxes = (selected.length ? selected : [this.canvas.getSvgContent()]).map(el => el.getBoundingClientRect())
    const y = Math.min(...boxes.map(b => b.top))
    const end = Math.max(...boxes.map(b => b.bottom))
    if (end - y > bottom - top - 20) return
    const shift = Math.max(0, Math.min(y - top - 10, end - bottom + 14))
    if (shift > 0) {
      this.originalScroll ??= area.scrollTop
      area.scrollTop += shift
    }
  }

  toggle (open, focus = true) {
    this.panel.hidden = !open
    this.get('toggle').setAttribute('aria-expanded', String(open))
    if (open) {
      this.syncSelection()
    } else {
      if (this.originalScroll !== undefined) {
        this.editor.workarea.scrollTop = this.originalScroll
        this.originalScroll = undefined
      }
      if (!this.draft) this.message('')
    }
    if (focus) this.get(open ? (this.draft ? 'name' : 'list') : 'toggle').focus({ preventScroll: true })
  }

  message (value, error = false) {
    const status = this.get('status')
    status.classList.toggle('pal-danger', error)
    status.textContent = value
  }

  persist (items, active) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ palettes: items.slice(1), active: items[active].name }))
    } catch {
      this.message('Could not save. Check browser storage and try again.', true)
      return false
    }
    this.items = items
    this.active = active
    this.renderPalette()
    return true
  }

  taken (name) {
    return this.items.some((p, i) => i !== this.editing && p.name.toLowerCase() === name.toLowerCase())
  }

  renderPalette () {
    const current = this.items[this.active]
    const get = this.get
    get('list').replaceChildren(...this.items.map((p, i) => new Option(p.name, i)))
    get('list').value = String(this.active)
    get('title').textContent = this.active ? current.name : 'Palettes'
    get('toggle').setAttribute('aria-label', 'Palettes · ' + current.name)
    get('toggle').title = 'Palettes · ' + current.name
    get('edit').hidden = get('export').hidden = !this.active
    this.strip.classList.toggle('pal-default', !this.active)
    for (const container of [this.strip, get('grid')]) {
      container.replaceChildren(...current.colors.map((color, i) => {
        const btn = this.swatch(color, 'Fill')
        btn.tabIndex = i === 0 ? 0 : -1
        const apply = e => {
          e.preventDefault()
          const picker = e.shiftKey || e.type === 'contextmenu' ? 'stroke' : 'fill'
          this.dispatchEvent(new CustomEvent('swatch', { detail: { picker, color } }))
          this.syncSelection()
          if (!this.panel.hidden) this.toggle(false)
          if (e.detail > 0) document.activeElement.blur()
        }
        btn.addEventListener('click', apply)
        btn.addEventListener('contextmenu', apply)
        return btn
      }))
      container.scrollTop = container.scrollLeft = 0
    }
    this.syncSelection()
  }

  swatch (color, action) {
    const btn = document.createElement('button')
    btn.className = 'square'
    btn.dataset.rgb = color
    if (color !== 'none') btn.style.backgroundColor = color
    const label = color === 'none' ? 'No paint' : color.toUpperCase()
    btn.setAttribute('aria-label', action + ' ' + label)
    btn.title = action === 'Fill' ? label + ' · Shift-click for stroke' : label
    return btn
  }

  syncSelection () {
    if (!this.canvas) return
    const selected = this.canvas.getSelectedElements().filter(Boolean)
    const fills = selected.map(el => (el.getAttribute('fill') || '#000000').toUpperCase())
    const fill = !selected.length ? this.canvas.getColor('fill') : fills.every(f => f === fills[0]) && fills[0]
    const label = selected.length ? selected.length + ' selected' : 'Next fill'
    this.get('target').textContent = label
    this.get('target').title = selected.map(el => el.id).join(', ')
    if (!this.draft && !this.panel.hidden) this.get('grid').setAttribute('aria-label', 'Apply fill · ' + label)
    for (const btn of this.querySelectorAll('#js-se-palette button, #pal-grid button')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.rgb.toUpperCase() === String(fill).toUpperCase()))
    }
  }

  edit (index) {
    this.editing = index
    const item = this.items[index]
    this.draft = item ? item.colors.slice() : []
    this.get('editor').hidden = false
    this.get('browser').hidden = true
    this.get('heading').textContent = item ? 'Edit palette' : 'New palette'
    this.get('name').value = item?.name || ''
    this.get('delete').hidden = !item
    this.get('confirm').hidden = true
    this.selectColor(item ? 0 : -1)
    this.get('name').focus()
    this.get('name').select()
  }

  finish () {
    this.draft = this.editing = null
    this.get('editor').hidden = true
    this.get('browser').hidden = false
    this.message('')
    this.get('list').focus()
  }

  confirmDelete (show) {
    this.get('confirm').hidden = !show
    this.get('actions').hidden = show
    this.get(show ? 'keep' : 'delete').focus()
  }

  selectColor (index) {
    const get = this.get
    this.index = index
    this.message('')
    const buttons = this.draft.map((color, i) => {
      const btn = this.swatch(color, 'Edit')
      btn.setAttribute('aria-pressed', String(i === index))
      btn.tabIndex = i === index ? 0 : -1
      btn.addEventListener('click', () => {
        if (!this.flushColor()) return
        this.selectColor(i)
        get('hex').focus()
        get('hex').select()
      })
      return btn
    })
    const add = document.createElement('button')
    add.textContent = '+'
    add.tabIndex = index === -1 ? 0 : -1
    add.className = 'pal-more'
    add.title = 'Add swatch'
    add.setAttribute('aria-label', 'Add swatch')
    add.setAttribute('aria-pressed', String(index === -1))
    add.addEventListener('click', () => {
      if (this.flushColor()) {
        this.selectColor(-1)
        get('hex').focus()
      }
    })
    get('draft').replaceChildren(...buttons, add)
    const current = this.canvas.getSelectedElements().filter(Boolean)[0]
    get('color').value = this.draft[index] || hexColor(current?.getAttribute('fill')) || '#187B81'
    get('hex').value = this.draft[index] || ''
    get('hex').placeholder = get('color').value.toUpperCase()
    get('add').textContent = index < 0 ? 'Add' : 'Update'
    get('actions').hidden = index < 0 && this.editing < 0
    get('confirm').hidden = true
    for (const id of ['left', 'right', 'remove']) get(id).hidden = index < 0
    get('left').disabled = index === 0
    get('right').disabled = index === this.draft.length - 1
    if (index < 0) get('draft').scrollTop = get('draft').scrollHeight
    else buttons[index].scrollIntoView({ block: 'nearest' })
  }

  flushColor (explicit = false) {
    const raw = this.get('hex').value.trim()
    if (!raw && this.index < 0 && !explicit) return true
    const color = hexColor(!raw && explicit && this.index < 0 ? this.get('color').value : raw)
    if (!color) {
      this.message('Enter a hex color like #008C95.', true)
      this.get('hex').focus()
      return false
    }
    if (this.index < 0) this.draft.push(color)
    else this.draft[this.index] = color
    return true
  }

  commitColor () {
    if (this.flushColor(true)) {
      this.selectColor(-1)
      this.get('hex').focus()
    }
  }

  move (direction) {
    if (!this.flushColor()) return
    const next = this.index + direction
    this.draft.splice(next, 0, this.draft.splice(this.index, 1)[0])
    this.selectColor(next)
  }

  save () {
    const name = this.get('name').value.trim()
    if (!name || this.taken(name)) {
      this.message(name ? 'Choose another name. This one is in use.' : 'Enter a palette name.', true)
      this.get('name').focus()
      return
    }
    if (!this.flushColor()) return
    if (!this.draft.length) {
      this.message('Add a color to save this palette.', true)
      this.get('hex').focus()
      return
    }
    const items = this.items.slice()
    const active = this.editing < 0 ? items.length : this.editing
    items[active] = { name, colors: this.draft.slice() }
    this.selectColor(-1)
    if (this.persist(items, active)) {
      this.finish()
      this.message('Saved ' + name)
    }
  }

  download () {
    const data = this.items[this.active]
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    link.href = url
    link.download = data.name.replace(/[\\/:*?"<>|]/g, '-') + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

customElements.define('se-palette', SEPalette)
