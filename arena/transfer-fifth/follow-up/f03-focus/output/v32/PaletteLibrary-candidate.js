import markup from './PaletteLibrary.html'
import { palette } from '../components/sePalette.js'

const standard = { name: 'Standard', colors: palette.slice(1).map(color => color.toUpperCase()) }
const hex = value => {
  if (typeof value !== 'string') return null
  const digits = value.trim().replace(/^#/, '').toUpperCase()
  if (/^[0-9A-F]{3}$/.test(digits)) return '#' + digits.split('').map(c => c + c).join('')
  return /^[0-9A-F]{6}$/.test(digits) ? '#' + digits : null
}

const parsePalette = data => {
  if (typeof data?.name !== 'string' || !data.name.trim() || !Array.isArray(data.colors) || !data.colors.length) return null
  const colors = data.colors.map(hex)
  return colors.every(Boolean) ? { name: data.name.trim(), colors } : null
}

const showMessage = (node, text = '') => {
  node.textContent = text
  node.hidden = !text
}

export default class PaletteLibrary {
  constructor (panel) {
    this.panel = panel
    this.canvas = panel.editor.svgCanvas
    this.key = 'svgedit-' + panel.editor.configObj.curConfig.canvasName + '-palettes'
    const root = panel.editor.$svgEditor
    const template = document.createElement('template')
    template.innerHTML = markup
    root.append(template.content.cloneNode(true))
    this.get = id => root.querySelector('#palette-' + id)
    const get = this.get
    this.toggle = get('toggle')
    this.dock = get('dock')
    this.dialog = get('dialog')
    this.list = get('list')
    this.rows = get('rows')
    this.name = get('name')
    this.items = [standard]
    this.active = standard
    try {
      const stored = this.storageEnabled() ? JSON.parse(localStorage.getItem(this.key)) : null
      if (stored) {
        const saved = stored.palettes.map(parsePalette)
        if (saved.includes(null)) throw new Error()
        this.items.push(...saved)
        this.active = this.items.find(p => p.name === stored.active) || standard
      }
    } catch {
      showMessage(get('error'), 'Could not load saved palettes. Check browser storage.')
    }

    root.querySelector('#tools_bottom').prepend(this.toggle)
    this.toggle.onclick = () => this.open(this.dock.hidden)
    get('new').onclick = () => this.edit()
    get('edit').onclick = () => this.edit(this.active)
    get('multi').onclick = () => {
      if (!this.canvas.additiveSelection) panel.editor.leftPanel.clickSelect()
      this.setMulti(!this.canvas.additiveSelection)
    }
    get('import').onclick = () => get('file').click()
    get('file').onchange = e => {
      const file = e.target.files[0]
      e.target.value = ''
      if (file) this.importPalette(file)
    }
    get('export').onclick = () => this.exportPalette()
    this.list.onchange = () => {
      this.active = this.items[this.list.selectedIndex]
      this.drawSwatches()
      if (this.items.length > 1) this.persist(this.items, this.active)
    }
    get('add').onclick = () => this.addRow(this.fillColor(), true)
    get('cancel').onclick = () => this.dialog.close()
    get('delete').onclick = () => this.remove()
    this.dialog.querySelector('form').onsubmit = e => {
      e.preventDefault()
      this.save()
    }
    this.dialog.oninput = e => {
      e.target.removeAttribute('aria-invalid')
      get('delete').textContent = 'Delete palette'
      showMessage(get('message'))
    }
    const strip = get('swatches')
    strip.onkeydown = e => {
      let target
      if (e.key === 'ArrowRight') target = e.target.nextElementSibling
      if (e.key === 'ArrowLeft') target = e.target.previousElementSibling
      if (e.key === 'Home') target = strip.firstElementChild
      if (e.key === 'End') target = strip.lastElementChild
      if (target) {
        e.preventDefault()
        target.focus()
      }
    }
    strip.addEventListener('wheel', e => {
      if (e.deltaX || e.ctrlKey || e.shiftKey || strip.scrollWidth <= strip.clientWidth) return
      e.preventDefault()
      strip.scrollLeft += e.deltaY
    }, { passive: false })
    this.dock.onkeydown = e => {
      if (e.key === 'Escape') this.open(false)
    }
    document.addEventListener('keydown', e => {
      if (this.dialog.open || e.target.matches('input,textarea,[contenteditable]')) return
      if (e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault()
        e.stopImmediatePropagation()
        this.open(this.dock.hidden)
      }
      if (!(e.ctrlKey || e.metaKey) || (!this.dock.contains(e.target) && e.target !== this.toggle && !e.target.closest('#history_panel'))) return
      const key = e.key.toLowerCase()
      if (key !== 'z' && key !== 'y') return
      e.preventDefault()
      const top = panel.editor.topPanel
      if (key === 'y' || e.shiftKey) top.clickRedo()
      else top.clickUndo()
    }, true)
    this.refresh()
  }

  open (visible) {
    this.dock.hidden = !visible
    this.toggle.setAttribute('aria-expanded', visible)
    if (visible) {
      this.updateSelection()
      this.list.focus({ preventScroll: true })
    } else {
      this.setMulti(false)
      this.toggle.focus({ preventScroll: true })
    }
  }

  storageEnabled () {
    const choice = this.panel.editor.storagePreference
    if (choice) return choice !== 'noPrefsOrContent'
    return new URL(top.location).searchParams.get('storagePrompt') !== 'false' ||
      /(?:^|;\s*)svgeditstore=(?:prefsAndContent|prefsOnly)/.test(document.cookie)
  }

  setMulti (active) {
    this.canvas.additiveSelection = active
    this.get('multi').setAttribute('aria-pressed', active)
  }

  fillColor () {
    const first = this.canvas.getSelectedElements().find(Boolean)
    return hex(first?.getAttribute('fill')) || hex(this.canvas.getColor('fill')) || '#167A80'
  }

  updateSelection () {
    if (this.dock.hidden) return
    const selection = this.canvas.getSelectedElements().filter(Boolean)
    const message = selection.length ? 'Fill · ' + selection.length + ' selected' : 'Select a shape'
    const scope = this.get('scope')
    if (scope.textContent !== message) scope.textContent = message
    const fills = selection.map(el => hex(el.getAttribute('fill')))
    for (const swatch of this.get('swatches').children) {
      swatch.setAttribute('aria-disabled', !selection.length)
      swatch.setAttribute('aria-pressed', !!fills.length && fills.every(fill => fill === swatch.dataset.color))
    }
  }

  refresh () {
    this.list.replaceChildren(...this.items.map(item => new Option(item.name, item.name)))
    this.list.value = this.active.name
    this.drawSwatches()
  }

  drawSwatches () {
    const strip = this.get('swatches')
    this.get('edit').textContent = this.active === standard ? 'Copy' : 'Edit'
    strip.replaceChildren(...this.active.colors.map(color => {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.color = color
      button.style.setProperty('--swatch', color)
      button.textContent = color
      button.title = 'Fill with ' + color + ' · Shift for stroke'
      button.setAttribute('aria-label', 'Fill with ' + color)
      button.onclick = event => {
        if (button.getAttribute('aria-disabled') === 'true') {
          this.get('scope').textContent = 'Select first'
          return
        }
        this.panel.applySwatch(event.shiftKey ? 'stroke' : 'fill', color)
        this.updateSelection()
      }
      return button
    }))
    strip.scrollLeft = 0
    this.updateSelection()
  }

  edit (item) {
    this.editing = item === standard ? null : item
    this.get('heading').textContent = this.editing ? 'Edit palette' : 'New palette'
    this.name.value = item === standard ? 'Standard copy' : item?.name || ''
    this.name.removeAttribute('aria-invalid')
    this.get('delete').hidden = !this.editing
    this.get('delete').textContent = 'Delete palette'
    this.get('add').removeAttribute('aria-invalid')
    showMessage(this.get('message'))
    this.rows.replaceChildren()
    const colors = item?.colors || [this.fillColor()]
    colors.forEach(color => this.addRow(color))
    this.labelRows()
    this.dialog.showModal()
    this.dialog.scrollTop = 0
    this.name.focus()
    this.name.select()
  }

  addRow (color, focus = false) {
    const row = this.get('row').content.firstElementChild.cloneNode(true)
    const [picker, input, up, down, remove] = row.children
    picker.value = input.value = color
    picker.oninput = () => {
      input.value = picker.value.toUpperCase()
      input.removeAttribute('aria-invalid')
    }
    input.oninput = () => {
      const value = hex(input.value)
      if (value) picker.value = value
    }
    input.onblur = () => {
      const value = hex(input.value)
      if (value) input.value = value
    }
    const move = (before, after, source) => {
      this.rows.insertBefore(before, after)
      this.labelRows()
      const target = source.disabled ? input : source
      target.focus()
      row.scrollIntoView({ block: 'nearest' })
    }
    up.onclick = () => move(row, row.previousElementSibling, up)
    down.onclick = () => move(row.nextElementSibling, row, down)
    remove.onclick = () => {
      const neighbor = row.nextElementSibling || row.previousElementSibling
      row.remove()
      this.labelRows()
      showMessage(this.get('message'))
      ;(neighbor?.children[1] || this.get('add')).focus()
    }
    this.rows.append(row)
    if (focus) {
      showMessage(this.get('message'))
      this.get('add').removeAttribute('aria-invalid')
      this.labelRows()
      input.focus()
      input.select()
      input.scrollIntoView({ block: 'nearest' })
    }
  }

  labelRows () {
    Array.from(this.rows.children).forEach((row, index, rows) => {
      const n = index + 1
      const labels = ['Pick color ' + n, 'Hex color ' + n, 'Move color ' + n + ' up', 'Move color ' + n + ' down', 'Remove color ' + n]
      Array.from(row.children).forEach((el, i) => {
        el.setAttribute('aria-label', labels[i])
        el.title = labels[i]
      })
      row.children[2].disabled = index === 0
      row.children[3].disabled = index === rows.length - 1
    })
  }

  error (input, message) {
    showMessage(this.get('message'), message)
    input.setAttribute('aria-invalid', 'true')
    input.focus()
  }

  save () {
    const name = this.name.value.trim()
    if (!name) return this.error(this.name, 'Enter a palette name.')
    if (this.items.some(item => item !== this.editing && item.name.toLowerCase() === name.toLowerCase())) {
      return this.error(this.name, 'This name is in use. Choose a different name.')
    }
    const colors = []
    for (const row of this.rows.children) {
      const input = row.children[1]
      const value = hex(input.value)
      if (!value) return this.error(input, 'Use 3 or 6 hex digits, like #167A80.')
      colors.push(value)
    }
    if (!colors.length) return this.error(this.get('add'), 'Add at least one color.')
    if (this.editing?.name === name && this.editing.colors.join() === colors.join()) {
      this.dialog.close()
      this.list.focus({ preventScroll: true })
      return
    }
    const palette = { name, colors }
    const items = [...this.items]
    items[this.editing ? items.indexOf(this.editing) : items.length] = palette
    this.commit(items, palette, this.editing ? 'Edit palette' : 'Create palette')
  }

  remove () {
    const button = this.get('delete')
    if (button.textContent === 'Delete palette') {
      button.textContent = 'Confirm delete'
      return
    }
    const items = this.items.filter(item => item !== this.editing)
    this.commit(items, items[items.length - 1], 'Delete palette')
  }

  persist (items, active) {
    try {
      if (this.storageEnabled()) {
        localStorage.setItem(this.key, JSON.stringify({ palettes: items.slice(1), active: active.name }))
      }
      showMessage(this.get('error'))
      return true
    } catch {
      showMessage(this.get(this.dialog.open ? 'message' : 'error'), 'Could not save. Allow browser storage or free up space and retry.')
      return false
    }
  }

  showPalettes (items, active) {
    this.items = items
    this.active = active
    this.refresh()
    this.panel.editor.topPanel.updateContextPanel()
  }

  commit (items, active, text) {
    if (!this.persist(items, active)) return
    const previousItems = this.items
    const previousActive = this.active
    // Palette edits replace items. Replay them without the SVG change events
    // that clear the drawing selection and mark the document as modified.
    const restore = (items, active) => {
      this.persist(items, active)
      this.showPalettes(items, active)
    }
    this.canvas.addCommandToHistory({
      type: () => 'PaletteCommand',
      getText: () => text,
      elements: () => [],
      apply: () => restore(items, active),
      unapply: () => restore(previousItems, previousActive)
    })
    this.showPalettes(items, active)
    if (this.dialog.open) this.dialog.close()
    this.list.focus({ preventScroll: true })
  }

  exportPalette () {
    const json = JSON.stringify(this.active, null, 2)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    link.download = this.active.name + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  async importPalette (file) {
    let item
    try {
      item = parsePalette(JSON.parse(await file.text()))
    } catch {}
    if (!item) {
      showMessage(this.get('error'), 'Choose a palette JSON file with a name and hex colors.')
      return
    }
    const original = item.name
    let n = 2
    while (this.items.some(p => p.name.toLowerCase() === item.name.toLowerCase())) {
      item.name = original + ' (' + n++ + ')'
    }
    this.commit([...this.items, item], item, 'Import palette')
  }
}
