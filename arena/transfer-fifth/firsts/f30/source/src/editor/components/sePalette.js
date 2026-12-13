import markup from '../panels/Palette.html'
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


const storageKey = 'svg-edit.palettes'
const original = { name: 'SVG-Edit', colors: palette.slice(1) }

function hex (value) {
  const digits = value.trim().replace(/^#/, '')
  if (!/^([a-f0-9]{3}|[a-f0-9]{6})$/i.test(digits)) return ''
  return '#' + (digits.length === 3 ? digits.replace(/./g, '$&$&') : digits).toUpperCase()
}

function readPalette ({ name, colors }) {
  if (typeof name !== 'string' || !name.trim() || !Array.isArray(colors) ||
      !colors.length || colors.some(c => typeof c !== 'string' || !hex(c))) {
    throw new Error('Invalid palette')
  }
  return { name: name.trim(), colors: colors.map(hex) }
}

export class SEPalette extends HTMLElement {
  constructor () {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = markup
    const get = this.get = id => root.getElementById(id)
    const on = (id, fn) => get(id).addEventListener('click', fn)
    this.saved = []
    this.active = original
    this.popup = get('palette_popup')
    on('open', () => {
      this.browse()
      this.popup.showModal()
      get('active').focus()
    })
    on('close', () => this.popup.close())
    this.popup.addEventListener('cancel', e => {
      if (!get('confirm').hidden || !get('editor').hidden) {
        e.preventDefault()
        if (!get('confirm').hidden) this.confirm(false)
        else this.browse()
      }
    })
    on('new', () => this.startEdit())
    on('edit', () => this.startEdit(this.active))
    on('cancel', () => this.browse())
    on('delete', () => this.confirm(true))
    on('keep', () => this.confirm(false))
    on('remove', () => {
      const rest = this.saved.filter(p => p !== this.active)
      this.store(rest, rest[0] || original, 'Palette deleted')
    })
    on('import', () => get('file').click())
    get('file').addEventListener('change', async ({ target }) => {
      const file = target.files[0]
      if (!file) return
      target.value = ''
      try {
        const p = readPalette(JSON.parse(await file.text()))
        const name = p.name
        for (let i = 2; this.byName(p.name); ++i) p.name = name + ' (' + i + ')'
        this.store([...this.saved, p], p, 'Palette imported')
      } catch {
        this.message('Choose a palette JSON file with a name and a list of hex colors.', true)
      }
    })
    on('export', () => {
      const link = document.createElement('a')
      const file = new Blob([JSON.stringify(this.active, null, 2)], { type: 'application/json' })
      link.href = URL.createObjectURL(file)
      link.download = this.active.name.replace(/[<>:"/\\|?*]/g, '_') + '.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    })
    get('active').addEventListener('change', e => {
      const selected = this.byName(e.target.value)
      this.store(this.saved, selected)
    })
    on('add', () => {
      const row = this.addRow(palette[(get('entries').childElementCount % 41) + 1])
      this.labelRows()
      row.querySelector('.hex').select()
      get('colors').scrollTop = get('colors').scrollHeight
    })
    get('editor').addEventListener('submit', event => {
      event.preventDefault()
      this.save()
    })
    for (const id of ['js-se-palette', 'swatches']) {
      const group = get(id)
      group.addEventListener('keydown', event => {
        const buttons = [...group.children]
        const index = buttons.indexOf(event.target)
        if (index === -1) return
        const columns = id === 'swatches' ? getComputedStyle(group).gridTemplateColumns.split(' ').length : buttons.length
        const next = {
          ArrowLeft: index - 1,
          ArrowRight: index + 1,
          ArrowUp: index - columns,
          ArrowDown: index + columns,
          Home: 0,
          End: buttons.length - 1
        }[event.key]
        if (typeof next !== 'number') return
        event.preventDefault()
        if (buttons[next]) {
          event.target.tabIndex = -1
          buttons[next].tabIndex = 0
          buttons[next].focus()
        }
      })
    }
    // Native input events stay in this component. The editor listens for paint changes.
    root.addEventListener('change', event => event.stopPropagation())
  }

  init (i18next, canvas) {
    this.canvas = canvas
    this.get('js-se-palette').title = i18next.t('ui.palette_info')
    try {
      const data = JSON.parse(localStorage.getItem(storageKey))
      if (data) {
        this.saved = data.palettes.map(readPalette)
        this.active = this.byName(data.active) || original
      }
    } catch {
      this.storageError = 'Saved palettes could not be opened.'
    }
    this.browse()
  }

  byName (name) {
    return [original, ...this.saved].find(p => p.name === name)
  }

  message (text = '', error = false) {
    const feedback = this.get('feedback')
    feedback.setAttribute('role', error ? 'alert' : 'status')
    feedback.textContent = text
  }

  store (palettes, active, notice) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ palettes, active: active.name }))
    } catch {
      this.message('Unable to save. Allow site storage or free up space and retry.', true)
      this.get('active').value = this.active.name
      return
    }
    this.saved = palettes
    this.active = active
    this.storageError = ''
    this.browse(notice)
  }

  browse (notice) {
    const get = this.get
    this.message(notice || this.storageError, !!this.storageError)
    get('library').hidden = get('new').hidden = false
    get('editor').hidden = get('confirm').hidden = true
    get('heading').textContent = 'Palettes'
    get('edit').hidden = this.active === original
    const select = get('active')
    select.replaceChildren(...[original, ...this.saved].map(p => new Option(p.name, p.name)))
    select.value = this.active.name
    get('open').title = 'Palettes · ' + this.active.name
    get('open').setAttribute('aria-label', 'Palettes')
    get('swatches').classList.toggle('custom', this.active !== original)
    const colors = this.active === original ? palette : this.active.colors
    for (const id of ['js-se-palette', 'swatches']) {
      const group = get(id)
      group.replaceChildren(...colors.map((value, index) => {
        const button = this.swatch(value)
        button.tabIndex = index === 0 ? 0 : -1
        return button
      }))
      group.scrollTop = group.scrollLeft = 0
    }
    this.updateSelection()
    if (this.popup.open) select.focus()
  }

  updateSelection () {
    if (!this.canvas) return
    const shapes = this.canvas.getSelectedElements().filter(Boolean)
    const current = shapes[0]?.getAttribute('fill')
    const fill = shapes.length
      ? shapes.every(el => el.getAttribute('fill') === current) && current
      : this.canvas.getColor('fill')
    this.get('target').textContent = shapes.length ? 'Fill · ' + shapes.length + ' selected' : 'Next fill'
    for (const button of this.shadowRoot.querySelectorAll('.square')) {
      const selected = fill && fill.toLowerCase() === button.dataset.rgb.toLowerCase()
      button.setAttribute('aria-pressed', String(Boolean(selected)))
    }
  }

  swatch (color) {
    const button = document.createElement('button')
    button.className = 'square'
    button.dataset.rgb = color
    button.style.setProperty('--color', color)
    button.setAttribute('aria-label', color === 'none' ? 'No fill' : 'Fill ' + color)
    button.title = (color === 'none' ? 'No paint' : color) + ' · Shift-click for stroke'
    const paint = event => {
      event.preventDefault()
      const picker = event.shiftKey || event.button === 2 ? 'stroke' : 'fill'
      this.dispatchEvent(new CustomEvent('change', { detail: { picker, color } }))
      if (this.popup.open) this.popup.close()
      this.updateSelection()
      if (event.detail) this.shadowRoot.activeElement?.blur()
    }
    button.addEventListener('click', paint)
    button.addEventListener('contextmenu', paint)
    return button
  }

  startEdit (palette) {
    const get = this.get
    this.editing = palette
    get('library').hidden = get('new').hidden = true
    get('editor').hidden = false
    get('delete').hidden = !palette
    get('heading').textContent = palette ? 'Edit palette' : 'New palette'
    this.message()
    get('name').value = palette?.name || ''
    get('entries').replaceChildren()
    const colors = palette?.colors || [hex(this.canvas.getColor('fill') || '') || '#185E94']
    colors.forEach(color => this.addRow(color))
    this.labelRows()
    get('name').focus()
    get('colors').scrollTop = 0
  }

  addRow (color) {
    const get = this.get
    const row = get('color-row').content.firstElementChild.cloneNode(true)
    const [picker, input] = row.querySelectorAll('input')
    picker.value = input.value = color
    picker.oninput = () => {
      input.value = picker.value.toUpperCase()
      input.removeAttribute('aria-invalid')
      this.message()
    }
    input.oninput = () => {
      const normalized = hex(input.value)
      if (normalized) picker.value = normalized
      input.removeAttribute('aria-invalid')
      this.message()
    }
    row.querySelector('.up').onclick = () => {
      row.previousElementSibling.before(row)
      this.labelRows()
      row.querySelector('.down').focus()
    }
    row.querySelector('.down').onclick = () => {
      row.nextElementSibling.after(row)
      this.labelRows()
      row.querySelector('.up').focus()
    }
    row.querySelector('.danger').onclick = () => {
      const next = row.nextElementSibling || row.previousElementSibling
      row.remove()
      this.labelRows()
      ;(next?.querySelector('.hex') || get('add')).focus()
    }
    get('entries').append(row)
    return row
  }

  labelRows () {
    const rows = [...this.get('entries').children]
    rows.forEach((row, i) => {
      const labels = ['Choose color ', 'Hex color ', 'Move up color ', 'Move down color ', 'Remove color ']
      Array.from(row.children).forEach((node, j) => node.setAttribute('aria-label', labels[j] + (i + 1)))
      row.querySelector('.up').disabled = i === 0
      row.querySelector('.down').disabled = i === rows.length - 1
    })
  }

  save () {
    const get = this.get
    const name = get('name').value.trim()
    const duplicate = this.byName(name)
    if (!name || (duplicate && duplicate !== this.editing)) {
      this.message(!name ? 'Enter a palette name.' : 'That name is in use. Choose a different name.', true)
      get('name').focus()
      return
    }
    const inputs = [...get('entries').querySelectorAll('.hex')]
    if (!inputs.length) {
      this.message('Add at least one color.', true)
      get('add').focus()
      return
    }
    const invalid = inputs.find(el => !hex(el.value))
    if (invalid) {
      this.message('Use a hex color such as #027A91 or #08F.', true)
      invalid.setAttribute('aria-invalid', 'true')
      invalid.focus()
      return
    }
    const p = { name, colors: inputs.map(el => hex(el.value)) }
    const next = [...this.saved]
    if (this.editing) next[next.indexOf(this.editing)] = p
    else next.push(p)
    this.store(next, p, 'Palette saved')
  }

  confirm (show) {
    this.get('editor').hidden = show
    this.get('confirm').hidden = !show
    this.get('confirm').querySelector('p').textContent = 'Delete “' + this.active.name + '” from this browser?'
    this.get(show ? 'keep' : 'delete').focus()
  }
}

customElements.define('se-palette', SEPalette)
