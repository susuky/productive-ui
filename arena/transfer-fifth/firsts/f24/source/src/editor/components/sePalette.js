/* globals svgEditor */
import markup from './sePalette.html?raw'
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

const template = document.createElement('template')
template.innerHTML = markup
const original = { name: 'SVG-Edit', colors: palette }
const key = 'svgedit.palettes.v1'

// Accept shorthand during entry, store portable six-digit sRGB.
function normalize (raw) {
  if (typeof raw !== 'string') return ''
  const hex = raw.trim().toUpperCase()
  if (hex === 'NONE') return 'none'
  if (!/^#?([0-9A-F]{3}|[0-9A-F]{6})$/.test(hex)) return ''
  const digits = hex.replace('#', '')
  return '#' + (digits.length === 3 ? digits.replace(/./g, '$&$&') : digits)
}

function parsePalette (source) {
  if (typeof source?.name !== 'string' || !source.name.trim() || !Array.isArray(source.colors)) return null
  const colors = source.colors.map(normalize)
  return colors.length && colors.every(Boolean) ? { name: source.name.trim(), colors } : null
}

export class SEPalette extends HTMLElement {
  constructor () {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.append(template.content.cloneNode(true))
    this.el = Object.fromEntries(Array.from(root.querySelectorAll('[id]'), node => [node.id, node]))
    this.strip = this.el['js-se-palette']
    this.items = [original]
    this.index = 0
    this.draft = false
    const ui = this.el
    ui.launch.onclick = () => this.open(ui.palette_popup.hidden)
    ui.close.onclick = () => this.open(false)
    ui.list.onchange = () => {
      this.index = ui.list.selectedIndex
      this.message('')
      this.showColors()
      this.persist(this.items, this.index)
    }
    ui.new.onclick = () => this.edit({ name: '', colors: [this.currentColor()] })
    ui.modify.onclick = () => {
      const current = this.items[this.index]
      if (this.index) this.edit(current, this.index)
      else this.edit({ ...current, name: this.freeName(current.name) })
    }
    ui.cancel.onclick = () => this.browse('')
    ui.edit.onsubmit = e => {
      e.preventDefault()
      this.save()
    }
    ui.add.onclick = () => {
      const field = this.addRow(this.currentColor())
      this.labelRows()
      this.message('')
      field.focus()
      field.select()
    }
    ui.remove.onclick = () => {
      ui.question.textContent = 'Delete “' + this.items[this.editIndex].name + '”?'
      ui.delete.hidden = false
      ui.keep.focus()
    }
    ui.keep.onclick = () => {
      ui.delete.hidden = true
      ui.remove.focus()
    }
    ui.confirm.onclick = () => {
      const remaining = this.items.filter((item, i) => i !== this.editIndex)
      if (this.persist(remaining, 0)) this.browse('Palette deleted')
    }
    ui.export.onclick = () => this.download()
    ui.import.onclick = () => ui.file.click()
    ui.file.onchange = () => this.loadFile(ui.file.files[0])
    ui.file.onclick = () => { ui.file.value = '' }
    ui.name.oninput = () => {
      ui.name.removeAttribute('aria-invalid')
      this.message('')
    }
    root.addEventListener('keydown', e => this.onKey(e))
    // A native form change is not an editor paint event.
    root.addEventListener('change', e => e.stopPropagation())
  }

  init (i18next) {
    this.strip.title = i18next.t('ui.palette_info')
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (saved) {
        this.items.push(...saved.palettes.map(parsePalette).filter(Boolean))
        const current = this.items.findIndex(item => item.name === saved.active)
        this.index = Math.max(current, 0)
      }
    } catch {
      this.message('Local palettes unavailable. Check browser storage.', true)
    }
    this.showColors()
  }

  persist (items, index) {
    try {
      localStorage.setItem(key, JSON.stringify({ palettes: items.slice(1), active: items[index].name }))
    } catch {
      this.message('Could not save. Allow browser storage or free space and try again.', true)
      return false
    }
    this.index = index
    this.items = items
    return true
  }

  message (text, error = false) {
    this.el.notice.textContent = text
    this.el.notice.classList.toggle('error', error)
  }

  open (visible) {
    const ui = this.el
    ui.palette_popup.hidden = !visible
    ui.launch.setAttribute('aria-expanded', String(visible))
    if (!visible) {
      ui.launch.focus({ preventScroll: true })
      if (!this.draft) this.message('')
      return
    }
    this.updateSelection()
    const target = this.draft ? ui.name : ui.list
    target.focus({ preventScroll: true })
  }

  onKey (e) {
    if (e.isComposing) return
    const { target, key } = e
    const ui = this.el
    if (key === 'Escape' && !ui.palette_popup.hidden) {
      e.preventDefault()
      if (!ui.delete.hidden) ui.keep.click()
      else this.open(false)
    }
    if (target.matches('input,select')) return
    if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(key.toLowerCase())) {
      e.preventDefault()
      const redo = key.toLowerCase() === 'y' || e.shiftKey
      document.getElementById(redo ? 'tool_redo' : 'tool_undo').click()
    }
    if (!target.matches('.square')) return
    const group = target.parentElement
    const colors = Array.from(group.children)
    const current = colors.indexOf(target)
    const columns = group === ui.swatches ? getComputedStyle(group).gridTemplateColumns.split(' ').length : 1
    const next = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      ArrowDown: current + columns,
      ArrowUp: current - columns,
      Home: 0,
      End: colors.length - 1
    }[key]
    if (next === undefined) return
    e.preventDefault()
    if (colors[next]) colors[next].focus()
  }

  showColors () {
    const ui = this.el
    const active = this.items[this.index]
    ui.list.replaceChildren(...this.items.map(item => new Option(item.name)))
    ui.list.selectedIndex = this.index
    ui.list.title = active.name
    ui.modify.textContent = this.index ? 'Edit' : 'Copy'
    ui.modify.title = this.index ? 'Edit palette' : 'Edit a copy of the built-in palette'
    ui.launch.title = 'Palettes · ' + active.name
    for (const container of [this.strip, ui.swatches]) {
      container.replaceChildren()
      container.scrollTop = container.scrollLeft = 0
      active.colors.forEach((color, i) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'square'
        button.dataset.rgb = color
        button.style.setProperty('--swatch', color)
        button.tabIndex = i ? -1 : 0
        const label = color === 'none' ? 'No paint' : color.toUpperCase()
        button.setAttribute('aria-label', 'Fill ' + label)
        button.title = label + ' · Shift for stroke'
        button.onclick = e => this.paint(color, e.shiftKey)
        button.oncontextmenu = e => {
          e.preventDefault()
          if (e.pointerType !== 'touch') this.paint(color, true)
        }
        button.onfocus = () => {
          const previous = container.querySelector('[tabindex="0"]')
          if (previous) previous.tabIndex = -1
          button.tabIndex = 0
          this.readColor(color)
        }
        button.onblur = () => this.updateSelection()
        button.onmouseenter = () => this.readColor(color)
        button.onmouseleave = () => this.updateSelection()
        container.append(button)
      })
    }
    this.updateSelection()
  }

  paint (color, stroke) {
    const picker = stroke ? 'stroke' : 'fill'
    this.dispatchEvent(new CustomEvent('change', { detail: { picker, color } }))
    this.message('')
    this.updateSelection()
  }

  currentColor () {
    const canvas = svgEditor.svgCanvas
    const selected = canvas.getSelectedElements().find(Boolean)
    const value = normalize(selected?.getAttribute('fill') || canvas.getColor('fill'))
    return value && value !== 'none' ? value : '#307EA8'
  }

  readColor (value) {
    const color = normalize(value)
    this.el.value.textContent = color || value
    this.el.sample.hidden = !color || color === 'none'
    this.el.sample.style.backgroundColor = color || 'transparent'
  }

  updateSelection () {
    const canvas = svgEditor.svgCanvas
    const selected = canvas.getSelectedElements().filter(Boolean)
    const fills = new Set(selected.map(el => el.getAttribute('fill') || '#000000'))
    const first = selected.length ? [...fills][0] : canvas.getColor('fill')
    const fill = fills.size > 1 ? 'Mixed' : normalize(first) || 'Custom'
    this.el.target.textContent = selected.length ? selected.length + ' selected' : 'New shapes'
    this.readColor(fill)
    for (const button of this.el.swatches.children) {
      const pressed = normalize(button.dataset.rgb) === fill
      button.setAttribute('aria-pressed', String(pressed))
    }
  }

  edit (item, index = -1) {
    const ui = this.el
    this.draft = true
    this.editIndex = index
    ui.browse.hidden = true
    ui.edit.hidden = false
    ui.delete.hidden = true
    ui.remove.hidden = index === -1
    ui.name.value = item.name
    ui.name.removeAttribute('aria-invalid')
    ui.rows.replaceChildren()
    item.colors.forEach(color => this.addRow(color))
    this.labelRows()
    this.message('')
    ui.name.focus()
    ui.name.select()
  }

  browse (message) {
    const ui = this.el
    this.draft = false
    ui.edit.hidden = true
    ui.delete.hidden = true
    ui.browse.hidden = false
    this.showColors()
    this.message(message)
    ui.list.focus({ preventScroll: true })
  }

  addRow (color) {
    const ui = this.el
    const row = ui.row.content.firstElementChild.cloneNode(true)
    const [picker, field, up, down, drop] = row.children
    const sync = () => {
      const value = normalize(field.value)
      if (value && value !== 'none') picker.value = value
      picker.classList.toggle('none', value === 'none')
      field.removeAttribute('aria-invalid')
      this.message('')
    }
    picker.oninput = () => {
      field.value = picker.value.toUpperCase()
      sync()
    }
    field.oninput = sync
    field.onchange = () => { field.value = normalize(field.value) || field.value.trim() }
    field.value = color
    sync()
    const move = backwards => {
      if (backwards) row.previousElementSibling.before(row)
      else row.nextElementSibling.after(row)
      this.labelRows()
      field.focus()
    }
    up.onclick = () => move(true)
    down.onclick = () => move(false)
    drop.onclick = () => {
      const neighbor = row.nextElementSibling || row.previousElementSibling
      row.remove()
      this.labelRows()
      this.message('')
      const next = neighbor ? neighbor.querySelector('.drop') : ui.add
      next.focus()
    }
    ui.rows.append(row)
    return field
  }

  labelRows () {
    const { rows } = this.el
    Array.from(rows.children).forEach((row, i) => {
      const n = i + 1
      const names = ['Pick color ' + n, 'Hex color ' + n, 'Move color ' + n + ' up', 'Move color ' + n + ' down', 'Remove color ' + n]
      Array.from(row.children).forEach((control, j) => {
        control.setAttribute('aria-label', names[j])
        control.title = names[j]
      })
      row.querySelector('.up').disabled = !i
      row.querySelector('.down').disabled = n === rows.childElementCount
    })
  }

  exists (name, skip) {
    return this.items.some((item, i) => i !== skip && item.name.toLowerCase() === name.toLowerCase())
  }

  freeName (name) {
    let candidate = name
    let n = 2
    while (this.exists(candidate)) candidate = name + ' (' + n++ + ')'
    return candidate
  }

  save () {
    const ui = this.el
    const name = ui.name.value.trim()
    const invalid = (field, reason) => {
      this.message(reason, true)
      field.setAttribute('aria-invalid', 'true')
      field.focus()
    }
    if (!name) return invalid(ui.name, 'Name this palette first.')
    if (this.exists(name, this.editIndex)) return invalid(ui.name, 'That palette name is taken. Choose another.')
    const colors = []
    for (const field of ui.rows.querySelectorAll('input[type=text]')) {
      const value = normalize(field.value)
      if (!value) return invalid(field, 'Enter a hex color like #407CAB or choose a color.')
      colors.push(value)
    }
    if (!colors.length) {
      this.message('Add at least one color.', true)
      ui.add.focus()
      return
    }
    const next = [...this.items]
    const index = this.editIndex < 0 ? next.length : this.editIndex
    next[index] = { name, colors }
    if (this.persist(next, index)) this.browse('Saved · ' + colors.length + (colors.length === 1 ? ' color' : ' colors'))
  }

  download () {
    const item = this.items[this.index]
    const blob = new Blob([JSON.stringify(item, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = item.name.replace(/[:/\\?*"<>|]/g, '-') + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    this.message('')
  }

  async loadFile (file) {
    if (!file) return
    try {
      const parsed = parsePalette(JSON.parse(await file.text()))
      if (!parsed) throw new Error('Invalid palette')
      parsed.name = this.freeName(parsed.name)
      this.edit(parsed)
      this.message('Save palette to add these colors to this browser.')
    } catch {
      this.message('Choose palette JSON with a name and a list of hex colors.', true)
    }
  }
}

customElements.define('se-palette', SEPalette)
