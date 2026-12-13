const get = id => document.getElementById(id)
const storageKey = 'svg-edit.palettes'

function hex (value) {
  if (typeof value !== 'string') return null
  const digits = value.trim().replace(/^#/, '')
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(digits)) return null
  return '#' + (digits.length === 3 ? digits.replace(/./g, '$&$&') : digits).toUpperCase()
}

// A transfer contains just the name and the ordered, opaque sRGB swatches.
function readPalette (data) {
  if (typeof data?.name !== 'string' || !data.name.trim() || !Array.isArray(data.colors)) return null
  const colors = data.colors.map(hex)
  if (!colors.length || colors.includes(null)) return null
  return { name: data.name.trim(), colors }
}

export default class Palettes {
  constructor (panel) {
    this.editor = panel.editor
    this.panel = get('palettes_panel')
    this.toggle = get('palettes_toggle')
    this.dialog = get('palette_dialog')
    this.rows = get('palette_rows')
    this.choice = get('palette_choice')
    this.name = get('palette_name')
    this.list = []
    this.active = 0
    try {
      const saved = JSON.parse(this.editor.storage?.getItem(storageKey) || 'null')
      if (saved) {
        this.list = saved.palettes.map(readPalette).filter(Boolean)
        this.active = this.list[saved.active] ? saved.active : 0
      }
    } catch {
      this.message('Saved palettes could not be read on this device.')
    }

    this.toggle.onclick = () => this.show(this.panel.hidden)
    get('palettes_close').onclick = () => this.show(false)
    this.choice.onchange = () => {
      this.active = this.choice.selectedIndex
      this.message('')
      this.render()
      this.persist(this.list, this.active)
    }
    get('palette_new').onclick = () => this.edit(false)
    get('palette_edit').onclick = () => this.edit(true)
    get('palette_export').onclick = () => this.download()
    get('palette_import').onclick = () => get('palette_file').click()
    get('palette_file').onchange = e => {
      const file = e.target.files[0]
      e.target.value = ''
      if (file) this.importFile(file)
    }
    get('palette_add').onclick = () => this.add('').focus()
    get('palette_capture').onclick = () => this.capture()
    get('palette_cancel').onclick = () => this.dialog.close()
    get('palette_form').onsubmit = e => {
      e.preventDefault()
      this.save()
    }
    this.dialog.oninput = e => {
      e.target.removeAttribute('aria-invalid')
      get('palette_error').textContent = ''
    }
    document.addEventListener('keydown', e => {
      if (this.dialog.open || e.isComposing) return
      if (e.key === 'Escape' && !this.panel.hidden) {
        this.show(false)
        e.preventDefault()
      } else if (e.altKey && e.key.toLowerCase() === 'p') {
        this.show(this.panel.hidden)
        e.preventDefault()
      } else if (e.target.closest?.('.se-palettes, #palettes_toggle, #history_panel') && (e.ctrlKey || e.metaKey)) {
        const key = e.key.toLowerCase()
        if (key !== 'z' && key !== 'y') return
        e.preventDefault()
        if (key === 'y' || e.shiftKey) this.editor.topPanel.clickRedo()
        else this.editor.topPanel.clickUndo()
      }
    })
    this.render()
  }

  message (text) {
    get('palette_message').textContent = text
  }

  show (open) {
    this.panel.hidden = !open
    this.toggle.setAttribute('aria-expanded', open)
    if (!open) {
      this.toggle.focus({ preventScroll: true })
      const area = this.editor.workarea
      if (this.pan && area.scrollTop === this.pan.end) area.scrollTop = this.pan.start
      this.pan = null
      return
    }
    this.updateSelection()
    this.revealDrawing()
    const first = this.list.length ? this.choice : get('palette_new')
    first.focus({ preventScroll: true })
  }

  // Keep the drawing above the swatches on short screens, without changing zoom.
  revealDrawing () {
    if (this.panel.hidden) return
    const area = this.editor.workarea
    const bounds = this.panel.getBoundingClientRect()
    const drawing = get('svgcontent').getBoundingClientRect()
    if (drawing.right <= bounds.left || drawing.bottom <= bounds.top) return
    const available = drawing.top - area.getBoundingClientRect().top - 8
    const shift = Math.min(available, drawing.bottom - bounds.top + 18)
    if (shift > 0) {
      const start = this.pan?.start ?? area.scrollTop
      area.scrollTop += shift
      this.pan = { start, end: area.scrollTop }
    }
  }

  get selection () {
    return this.editor.svgCanvas.getSelectedElements().filter(el =>
      el && !['image', 'line', 'polyline', 'foreignObject'].includes(el.localName))
  }

  updateSelection () {
    if (this.panel.hidden) return
    const selected = this.selection
    const count = selected.length
    const target = get('palette_target')
    target.hidden = !this.list.length
    target.textContent = count ? 'Fill ' + count + (count === 1 ? ' shape' : ' shapes') : 'Select a shape'
    for (const button of get('palette_colors').children) {
      button.disabled = !count
      const match = count && selected.every(el => hex(el.getAttribute('fill')) === button.dataset.color)
      button.setAttribute('aria-pressed', !!match)
    }
  }

  render () {
    const current = this.list[this.active]
    get('palettes_title').hidden = !!current
    for (const id of ['palette_choice', 'palette_edit', 'palette_export', 'palette_colors', 'palette_target']) {
      get(id).hidden = !current
    }
    get('palette_new').classList.toggle('pal-primary', !current)
    get('palette_new').querySelector('span').textContent = current ? 'New' : 'New palette'
    if (!current) return
    this.choice.replaceChildren(...this.list.map(p => new window.Option(p.name)))
    this.choice.selectedIndex = this.active
    this.choice.title = current.name
    const strip = get('palette_colors')
    strip.replaceChildren(...current.colors.map(color => {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.color = color
      button.style.setProperty('--swatch', color)
      button.textContent = color
      button.setAttribute('aria-label', 'Fill selection with ' + color)
      button.title = 'Fill selection with ' + color
      button.onclick = () => {
        if (!this.selection.length) return
        this.message('')
        get('palette').dispatchEvent(new CustomEvent('change', {
          detail: { picker: 'fill', color, saved: true }
        }))
        this.updateSelection()
      }
      return button
    }))
    strip.scrollTop = strip.scrollLeft = 0
    this.updateSelection()
    this.revealDrawing()
  }

  edit (existing) {
    this.editIndex = existing ? this.active : -1
    const draft = this.list[this.editIndex]
    get('palette_heading').textContent = existing ? 'Edit palette' : 'New palette'
    this.name.value = draft?.name || ''
    this.name.removeAttribute('aria-invalid')
    this.rows.replaceChildren()
    get('palette_error').textContent = ''
    get('palette_capture').hidden = !this.selectedColors().length
    for (const color of draft?.colors || ['']) this.add(color)
    this.dialog.showModal()
    this.dialog.querySelector('.pal-fields').scrollTop = 0
    this.name.select()
  }

  selectedColors () {
    return [...new Set(this.selection.map(el => hex(el.getAttribute('fill'))).filter(Boolean))]
  }

  capture () {
    const colors = this.selectedColors()
    const current = Array.from(this.rows.querySelectorAll('input[type=text]'), input => hex(input.value))
    if (current.length === 1 && !this.rows.querySelector('input[type=text]').value) this.rows.replaceChildren()
    for (const color of colors) {
      if (!current.includes(color)) this.add(color).focus()
    }
    get('palette_capture').hidden = true
  }

  add (color) {
    const row = get('palette_color_row').content.firstElementChild.cloneNode(true)
    const [picker, input] = row.querySelectorAll('input')
    input.value = color
    if (color) picker.value = color
    picker.oninput = () => {
      input.value = hex(picker.value)
      input.removeAttribute('aria-invalid')
    }
    input.oninput = () => {
      const value = hex(input.value)
      if (value) picker.value = value
    }
    const [up, down, remove] = row.querySelectorAll('button')
    const move = before => {
      this.rows.insertBefore(row, before)
      this.numberRows()
      input.focus()
    }
    up.onclick = () => move(row.previousElementSibling)
    down.onclick = () => move(row.nextElementSibling.nextElementSibling)
    remove.onclick = () => {
      const neighbor = row.nextElementSibling || row.previousElementSibling
      row.remove()
      this.numberRows()
      get('palette_error').textContent = ''
      const focus = neighbor ? neighbor.querySelector('input[type=text]') : get('palette_add')
      focus.focus()
    }
    this.rows.append(row)
    this.numberRows()
    return input
  }

  numberRows () {
    Array.from(this.rows.children).forEach((row, i, all) => {
      const labels = ['Pick color', 'HEX color', 'Move color up', 'Move color down', 'Remove color']
      row.querySelectorAll('input, button').forEach((el, j) => {
        el.setAttribute('aria-label', labels[j] + ' ' + (i + 1))
      })
      row.querySelector('.pal-up').disabled = !i
      row.querySelector('.pal-down').disabled = i === all.length - 1
    })
  }

  persist (palettes, active) {
    try {
      this.editor.storage.setItem(storageKey, JSON.stringify({ palettes, active }))
      this.list = palettes
      this.active = active
      return true
    } catch {
      const error = 'Could not save. Allow browser storage or free space, then try again.'
      if (this.dialog.open) get('palette_error').textContent = error
      else this.message(error)
      return false
    }
  }

  save () {
    const fail = (field, message) => {
      get('palette_error').textContent = message
      field.setAttribute('aria-invalid', 'true')
      field.focus()
    }
    const name = this.name.value.trim()
    if (!name) return fail(this.name, 'Enter a palette name.')
    if (this.list.some((p, i) => i !== this.editIndex && p.name.toLowerCase() === name.toLowerCase())) {
      return fail(this.name, 'A palette already has this name. Choose another.')
    }
    const colors = []
    for (const input of this.rows.querySelectorAll('input[type=text]')) {
      const color = hex(input.value)
      if (!color) return fail(input, 'Enter a HEX color such as #168677.')
      colors.push(color)
    }
    if (!colors.length) return fail(get('palette_add'), 'Add a color first.')
    const next = this.list.slice()
    const index = this.editIndex < 0 ? next.length : this.editIndex
    next[index] = { name, colors }
    if (!this.persist(next, index)) return
    this.dialog.close()
    this.message('')
    this.render()
    const focus = get('palette_colors').querySelector('button:enabled') || this.choice
    focus.focus({ preventScroll: true })
    get('palette_target').textContent = this.selection.length ? 'Saved · ' + this.selection.length + ' selected' : 'Saved · Select a shape'
  }

  download () {
    const palette = this.list[this.active]
    const blob = new Blob([JSON.stringify(palette, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = palette.name.replace(/[/\\:*?"<>|]/g, '-') + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  }

  async importFile (file) {
    let palette
    try {
      palette = readPalette(JSON.parse(await file.text()))
    } catch {}
    if (!palette) {
      this.message('Choose a JSON palette with a name and a list of HEX colors.')
      return
    }
    const original = palette.name
    let number = 2
    while (this.list.some(p => p.name.toLowerCase() === palette.name.toLowerCase())) {
      palette.name = original + ' (' + number++ + ')'
    }
    if (this.persist([...this.list, palette], this.list.length)) {
      this.message('')
      this.render()
      this.choice.focus()
    }
  }
}
