/* globals svgEditor */
import paletteMarkup from '../panels/PalettePanel.html'
import paletteCss from './sePalette.css?inline'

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

const defaultPalette = { name: 'Default', colors: palette }
const storageKey = 'svgedit-color-palettes'
const template = document.createElement('template')
template.innerHTML = '<style>' + paletteCss + '</style>' + paletteMarkup

function hexColor (value) {
  const hex = value.trim().replace(/^#/, '').toUpperCase()
  if (/^[A-F0-9]{3}$/.test(hex)) return '#' + [...hex].map(c => c + c).join('')
  if (/^[A-F0-9]{6}$/.test(hex)) return '#' + hex
  return null
}

function readPalette (data) {
  if (typeof data?.name !== 'string' || !data.name.trim() ||
      !Array.isArray(data.colors) || !data.colors.length) return null
  const colors = data.colors.map(c => c === 'none' ? c : typeof c === 'string' && hexColor(c))
  if (!colors.every(Boolean)) return null
  return { name: data.name.trim(), colors }
}

export class SEPalette extends HTMLElement {
  constructor () {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.append(template.content.cloneNode(true))
    this.ui = Object.fromEntries([...root.querySelectorAll('[id]')].map(el => [el.id, el]))
    const ui = this.ui
    this.palettes = [defaultPalette]
    this.active = 0
    this.popup = ui.palette_popup
    this.strip = ui['js-se-palette']
    this.nameField = ui['palette-name']
    this.list = ui['palette-list']
    this.restore()
    this.render()

    const click = (id, run) => ui[id].addEventListener('click', run)
    click('open-palettes', () => this.showPopUp())
    click('close', () => this.hidePopUp())
    click('new-palette', () => this.editPalette(-1))
    click('edit', () => this.editPalette(this.active))
    click('cancel', () => this.browse())
    click('export', () => this.exportPalette())
    click('import', () => ui['palette-file'].click())
    ui['palette-file'].addEventListener('change', e => this.importPalette(e.target))
    this.list.addEventListener('change', () => {
      this.active = this.list.selectedIndex
      this.render()
      this.notice('')
      try {
        if (this.palettes.length > 1) this.store(this.palettes, this.active)
      } catch {
        this.notice('Could not remember the current palette.', true)
      }
    })
    click('delete', () => {
      ui['delete-question'].textContent = 'Delete “' + this.current.name + '”?'
      ui['confirm-delete'].hidden = false
      ui.library.querySelector('footer').hidden = true
      ui.keep.focus()
    })
    click('keep', () => {
      this.resetDelete()
      ui.delete.focus()
    })
    click('remove-palette', () => {
      const next = this.palettes.filter((item, i) => i !== this.active)
      this.commit(next, 0, 'Palette deleted.')
    })

    ui.hex.addEventListener('input', () => {
      const color = hexColor(ui.hex.value)
      if (color) ui.picker.value = color
      this.notice('')
    })
    ui.picker.addEventListener('input', () => {
      ui.hex.value = ui.picker.value.toUpperCase()
      this.notice('')
    })
    this.nameField.addEventListener('input', () => this.notice(''))
    ui.editor.addEventListener('submit', e => {
      e.preventDefault()
      this.save()
    })
    this.nameField.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault()
        ui.hex.focus()
      }
    })
    ui.hex.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault()
        this.addColor()
      }
    })
    click('add-color', () => this.addColor())
    click('reset', () => this.editColor(-1))
    click('remove', () => {
      this.draft.splice(this.selected, 1)
      this.editColor(-1)
      ui.hex.focus()
    })
    click('back', () => this.moveColor(-1))
    click('forward', () => this.moveColor(1))
    this.popup.addEventListener('cancel', e => {
      if (!ui.editor.hidden) {
        e.preventDefault()
        this.browse()
      }
    })
    this.popup.addEventListener('click', e => {
      if (e.target !== this.popup || !ui.editor.hidden) return
      const box = this.popup.getBoundingClientRect()
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) {
        this.hidePopUp()
      }
    })
    this.popup.addEventListener('close', () => ui['open-palettes'].setAttribute('aria-expanded', 'false'))
    root.addEventListener('keydown', e => {
      if (e.target.matches('input, select')) return
      if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase()) && ui.editor.hidden) {
        e.preventDefault()
        const redo = e.key.toLowerCase() === 'y' || e.shiftKey
        document.getElementById(redo ? 'tool_redo' : 'tool_undo').click()
        this.updateTarget()
      }
      if (e.target.matches('.square')) this.navigateColors(e)
    })
  }

  init (i18next) {
    this.ui.palette_holder.title = i18next.t('ui.palette_info')
  }

  get current () {
    return this.palettes[this.active]
  }

  restore () {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))
      if (!saved) return
      this.palettes.push(...saved.palettes.map(readPalette).filter(Boolean))
      if (this.palettes[saved.active]) this.active = saved.active
    } catch {
      this.notice('Could not read saved palettes on this device.', true)
    }
  }

  store (palettes, active) {
    localStorage.setItem(storageKey, JSON.stringify({ palettes: palettes.slice(1), active }))
  }

  commit (palettes, active, message) {
    try {
      this.store(palettes, active)
    } catch {
      this.notice('Could not save. Allow local storage or free up space, then try again.', true)
      return
    }
    this.palettes = palettes
    this.active = active
    this.render()
    this.browse(message)
  }

  notice (message, error = false, field = null) {
    this.shadowRoot.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid')
    this.ui.notice.classList.toggle('error', error)
    this.ui.notice.textContent = message
    if (field) {
      field.setAttribute('aria-invalid', 'true')
      field.setAttribute('aria-describedby', 'notice')
      field.focus()
    }
    if (message && this.popup.open) this.ui.notice.scrollIntoView({ block: 'nearest' })
  }

  showPopUp () {
    this.ui['open-palettes'].setAttribute('aria-expanded', 'true')
    this.popup.showModal()
    this.browse()
  }

  hidePopUp () {
    this.popup.close()
    this.ui['open-palettes'].focus({ preventScroll: true })
  }

  resetDelete () {
    this.ui['confirm-delete'].hidden = true
    this.ui.library.querySelector('footer').hidden = false
  }

  browse (message = '') {
    this.ui['palette-heading'].textContent = 'Palettes'
    this.ui.editor.hidden = true
    this.ui.library.hidden = false
    this.ui['new-palette'].hidden = false
    this.resetDelete()
    this.updateTarget()
    this.notice(message)
    this.list.focus({ preventScroll: true })
    this.popup.scrollTop = 0
  }

  updateTarget () {
    const n = svgEditor.svgCanvas.getSelectedElements().filter(Boolean).length
    this.ui.target.textContent = n ? 'Fill ' + n + (n === 1 ? ' shape' : ' shapes') : 'Fill for new shapes'
  }

  reflectFill (canvas) {
    const selection = canvas.getSelectedElements().filter(Boolean)
    const fill = selection[0]?.getAttribute('fill')?.toUpperCase()
    const same = fill && selection.every(el => el.getAttribute('fill')?.toUpperCase() === fill)
    for (const group of [this.strip, this.ui.colors]) {
      for (const button of group.children) {
        const match = !!same && button.dataset.rgb.toUpperCase() === fill
        button.setAttribute('aria-pressed', String(match))
      }
    }
  }

  render () {
    this.resetDelete()
    this.list.replaceChildren(...this.palettes.map(({ name }, i) => new Option(name, String(i))))
    this.list.selectedIndex = this.active
    this.ui.edit.hidden = this.ui.delete.hidden = !this.active
    this.ui['open-palettes'].title = 'Palettes · ' + this.current.name
    this.strip.classList.toggle('custom', !!this.active)
    this.swatches(this.strip, this.current.colors)
    this.swatches(this.ui.colors, this.current.colors)
    this.reflectFill(svgEditor.svgCanvas)
    this.ui.count.textContent = this.current.colors.length + (this.current.colors.length === 1 ? ' color' : ' colors')
  }

  swatches (container, colors) {
    const editing = container === this.ui.draft
    container.replaceChildren(...colors.map((color, index) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'square'
      button.dataset.rgb = color
      button.style.setProperty('--color', color)
      const label = color === 'none' ? 'No paint' : color.toUpperCase()
      button.title = editing ? 'Edit ' + label : label + ' · Click to fill, Shift-click for stroke'
      button.setAttribute('aria-label', (editing ? 'Edit ' : 'Fill ') + label)
      button.tabIndex = index === 0 ? 0 : -1
      if (editing) {
        button.setAttribute('aria-pressed', String(this.selected === index))
        button.addEventListener('click', () => {
          this.editColor(index)
          this.ui.hex.focus()
          this.ui.hex.select()
        })
      } else {
        const apply = e => {
          e.preventDefault()
          const picker = e.shiftKey || e.button === 2 ? 'stroke' : 'fill'
          this.dispatchEvent(new CustomEvent('change', { detail: { picker, color } }))
          if (this.popup.open) this.hidePopUp()
          const chosen = this.strip.children[index]
          chosen.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          if (e.detail === 0) chosen.focus({ preventScroll: true })
        }
        button.addEventListener('click', apply)
        button.addEventListener('contextmenu', apply)
      }
      return button
    }))
    container.scrollLeft = container.scrollTop = 0
  }

  navigateColors (event) {
    const button = event.target
    const group = button.parentElement
    const items = [...group.children]
    const columns = group === this.strip ? 1 : getComputedStyle(group).gridTemplateColumns.split(' ').length
    const current = items.indexOf(button)
    const index = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current - columns,
      ArrowDown: current + columns,
      Home: 0,
      End: items.length - 1
    }[event.key]
    if (index === undefined) return
    event.preventDefault()
    if (!items[index]) return
    button.tabIndex = -1
    items[index].tabIndex = 0
    items[index].focus()
  }

  editPalette (index) {
    const palette = this.palettes[index]
    this.editing = index
    this.draft = [...(palette?.colors || [])]
    this.nameField.value = palette?.name || ''
    this.ui['palette-heading'].textContent = palette ? 'Edit palette' : 'New palette'
    this.ui['new-palette'].hidden = this.ui.library.hidden = true
    this.ui.editor.hidden = false
    this.editColor(-1)
    this.nameField.focus()
    this.nameField.select()
  }

  editColor (index) {
    const ui = this.ui
    const editing = index !== -1
    this.selected = index
    ui.hex.value = editing ? this.draft[index] : ''
    ui.picker.value = hexColor(ui.hex.value) || hexColor(svgEditor.svgCanvas.getColor('fill') || '') || '#287F92'
    ui.hex.placeholder = ui.picker.value.toUpperCase()
    ui['edit-index'].textContent = editing ? 'Editing color ' + (index + 1) : ''
    ui['add-color'].textContent = editing ? 'Update' : 'Add color'
    ui['color-tools'].hidden = !editing
    ui.back.disabled = index <= 0
    ui.forward.disabled = index === this.draft.length - 1
    ui['edit-hint'].textContent = this.draft.length ? 'Select a color to edit' : 'Add your first color'
    ui['edit-count'].textContent = this.draft.length || ''
    this.swatches(ui.draft, this.draft)
    if (editing) ui.draft.children[index].scrollIntoView({ block: 'nearest' })
    this.notice('')
  }

  moveColor (step) {
    const from = this.selected
    const to = from + step
    const value = this.ui.hex.value
    this.draft.splice(to, 0, this.draft.splice(from, 1)[0])
    this.editColor(to)
    this.ui.hex.value = value
  }

  addColor () {
    const field = this.ui.hex
    const color = hexColor(field.value)
    if (!color) {
      this.notice('Enter a hex color like #287F92 or #2A9.', true, field)
      return false
    }
    if (this.selected < 0) this.draft.push(color)
    else this.draft[this.selected] = color
    this.editColor(-1)
    this.ui.draft.scrollTop = this.ui.draft.scrollHeight
    if (!matchMedia('(pointer: coarse)').matches) field.focus()
    return true
  }

  save () {
    const name = this.nameField.value.trim()
    if (!name) return this.notice('Enter a palette name.', true, this.nameField)
    if (this.palettes.some((p, i) => i !== this.editing && p.name.toLowerCase() === name.toLowerCase())) {
      return this.notice('This name is already in use. Choose another.', true, this.nameField)
    }
    const value = this.ui.hex.value.trim()
    if ((value || this.selected >= 0) && value !== this.draft[this.selected] && !this.addColor()) return
    if (!this.draft.length) return this.notice('Add a color to save this palette.', true, this.ui.hex)
    const next = [...this.palettes]
    const index = this.editing < 0 ? next.length : this.editing
    next[index] = { name, colors: this.draft }
    this.commit(next, index, 'Palette saved on this device.')
  }

  exportPalette () {
    const blob = new Blob([JSON.stringify(this.current, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = this.current.name.replace(/[\\/:*?"<>|]/g, '-') + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    this.notice('Use Import on another device to open this JSON file.')
  }

  async importPalette (input) {
    const file = input.files[0]
    if (!file) return
    input.value = ''
    let palette
    try {
      palette = readPalette(JSON.parse(await file.text()))
    } catch {}
    if (!palette) return this.notice('Choose a palette JSON file with a name and a list of hex colors.', true)
    const original = palette.name
    let suffix = 2
    while (this.palettes.some(p => p.name.toLowerCase() === palette.name.toLowerCase())) {
      palette.name = original + ' (' + suffix++ + ')'
    }
    this.commit([...this.palettes, palette], this.palettes.length, 'Palette imported and saved.')
  }
}

customElements.define('se-palette', SEPalette)
