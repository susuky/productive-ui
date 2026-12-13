/* globals svgEditor */
/* eslint-disable max-len */
import paletteCSS from './palettes.css?raw'
import paletteHTML from '../templates/palettes.html'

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

const template = document.createElement('template')
template.innerHTML = '<style>' + paletteCSS + '</style>' + paletteHTML
const standard = { name: 'SVG-Edit', colors: palette }

// A palette file contains just its name and its ordered list of color values.
function colorValue (input) {
  if (input === 'none') return input
  if (typeof input !== 'string') return null
  const hex = input.trim().replace(/^#/, '')
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null
  const full = hex.length === 3 ? [...hex].map(c => c + c).join('') : hex
  return '#' + full.toUpperCase()
}

function isPalette (value) {
  return typeof value?.name === 'string' && value.name.trim() &&
    Array.isArray(value.colors) && value.colors.length && value.colors.every(colorValue)
}

export class SEPalette extends HTMLElement {
  constructor () {
    super()
    this.attachShadow({ mode: 'open' }).append(template.content.cloneNode(true))
    const get = id => this.shadowRoot.getElementById(id)
    this.get = get
    this.trigger = this.shadowRoot.querySelector('.palette_expand_btn')
    this.strip = get('js-se-palette')
    this.dialog = get('palette_popup')
    this.select = get('palette-select')
    this.rows = get('rows')
    this.nameField = get('palette-name')
    this.palettes = [standard]
    this.active = 0
    this.key = 'svgedit-palettes-' + svgEditor.configObj.curConfig.canvasName
    this.restore()
    this.renderStrip()

    this.trigger.addEventListener('click', () => {
      this.showLibrary()
      this.dialog.showModal()
      this.trigger.setAttribute('aria-expanded', 'true')
    })
    this.dialog.addEventListener('close', () => this.trigger.setAttribute('aria-expanded', 'false'))
    this.dialog.addEventListener('click', e => {
      if (e.target !== this.dialog || this.get('library').hidden) return
      const bounds = this.dialog.getBoundingClientRect()
      if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) this.dialog.close()
    })
    this.dialog.addEventListener('cancel', e => {
      if (get('library').hidden) {
        e.preventDefault()
        if (!get('confirmation').hidden) this.backToEditor()
        else this.showLibrary()
      }
    })
    get('close').addEventListener('click', () => this.dialog.close())
    this.select.addEventListener('change', () => {
      this.active = this.select.selectedIndex
      this.renderStrip()
      this.showLibrary()
      this.persist(this.palettes, this.active)
    })
    get('new').addEventListener('click', () => {
      const fill = colorValue(svgEditor.svgCanvas.getColor('fill'))
      this.editPalette({ name: '', colors: [fill && fill !== 'none' ? fill : '#2B3C45'] })
    })
    get('edit').addEventListener('click', () => this.editPalette(this.current, this.active))
    get('import').addEventListener('click', () => get('file').click())
    get('file').addEventListener('change', async e => {
      const file = e.target.files[0]
      if (!file) return
      e.target.value = ''
      try {
        const data = JSON.parse(await file.text())
        if (!isPalette(data)) throw new Error()
        this.editPalette({ name: data.name.trim(), colors: data.colors.map(colorValue) }, 0, 'Import palette')
      } catch {
        this.error('Choose a palette JSON file with a name and a list of hex colors.')
      }
    })
    get('export').addEventListener('click', () => this.exportPalette())
    get('editor').addEventListener('input', e => {
      e.target.removeAttribute('aria-invalid')
      this.error('')
    })
    get('add').addEventListener('click', () => {
      const row = this.addColor('#2B3C45')
      this.updateRows()
      const hex = row.querySelector('.hex')
      hex.focus()
      hex.select()
    })
    get('editor').addEventListener('submit', e => {
      e.preventDefault()
      this.savePalette()
    })
    get('cancel').addEventListener('click', () => this.showLibrary())
    get('remove').addEventListener('click', () => {
      this.showView('confirmation', 'Delete palette?')
      get('confirmation').querySelector('p').textContent = 'Delete “' + this.current.name + '” from this browser?'
      get('back').focus()
    })
    get('back').addEventListener('click', () => this.backToEditor())
    get('delete').addEventListener('click', () => {
      const palettes = this.palettes.slice()
      palettes.splice(this.active, 1)
      this.commit(palettes, Math.min(this.active, palettes.length - 1))
    })
  }

  init (i18next) {
    this.strip.title = i18next.t('ui.palette_info')
  }

  get current () {
    return this.palettes[this.active]
  }

  restore () {
    try {
      const saved = JSON.parse(svgEditor.storage.getItem(this.key))
      if (saved && Array.isArray(saved.palettes)) {
        this.palettes.push(...saved.palettes.filter(isPalette))
        if (Number.isInteger(saved.active) && this.palettes[saved.active]) this.active = saved.active
      }
    } catch {
      // The built-in palette is available with storage turned off.
    }
  }

  persist (palettes, active) {
    try {
      svgEditor.storage.setItem(this.key, JSON.stringify({ palettes: palettes.slice(1), active }))
      return true
    } catch {
      this.error('Could not save in this browser. Check site storage and try again.')
      return false
    }
  }

  commit (palettes, active) {
    if (!this.persist(palettes, active)) return
    this.palettes = palettes
    this.active = active
    this.renderStrip()
    this.showLibrary()
  }

  exportPalette () {
    const blob = new Blob([JSON.stringify(this.current, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.download = this.current.name.replace(/[\\/:*?"<>|]/g, '-') + '.json'
    link.href = URL.createObjectURL(blob)
    this.dialog.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  error (text, field) {
    this.get('error').textContent = text
    if (field) {
      field.setAttribute('aria-invalid', 'true')
      field.focus()
    }
  }

  showView (view, heading) {
    this.error('')
    this.get('heading').textContent = heading
    for (const id of ['library', 'editor', 'confirmation']) {
      this.get(id).hidden = id !== view
    }
    this.get('library-tools').hidden = view !== 'library'
    this.dialog.classList.toggle('editing', view !== 'library')
    this.dialog.scrollTop = 0
  }

  showLibrary () {
    this.showView('library', 'Palettes')
    this.select.replaceChildren(...this.palettes.map((item, index) => new Option(item.name, index)))
    this.select.selectedIndex = this.active
    this.select.title = this.current.name
    this.get('edit').textContent = this.active ? 'Edit' : 'Copy'
    this.get('edit').title = this.active ? 'Edit palette' : 'Make an editable copy'
    const selection = svgEditor.svgCanvas.getSelectedElements().filter(Boolean)
    const count = selection.length
    this.get('fill-target').textContent = count ? 'Fill ' + count + ' selected ' + (count === 1 ? 'shape' : 'shapes') : 'Fill for new shapes'
    const fills = selection.map(el => colorValue(el.getAttribute('fill')))
    const fill = count ? fills[0] : colorValue(svgEditor.svgCanvas.getColor('fill'))
    this.renderColors(this.get('swatches'), fills.every(value => value === fill) ? fill : null)
    if (this.dialog.open) this.select.focus()
  }

  renderStrip () {
    this.trigger.title = 'Palettes · ' + this.current.name
    this.strip.classList.toggle('default', !this.active)
    this.renderColors(this.strip)
    this.strip.scrollLeft = 0
  }

  renderColors (parent, fill) {
    const buttons = this.current.colors.map((color, index) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'square'
      button.dataset.rgb = color
      const label = color === 'none' ? 'No paint' : color.toUpperCase()
      button.title = label + ' · Shift-click for stroke'
      button.setAttribute('aria-label', label)
      if (parent !== this.strip) button.setAttribute('aria-pressed', String(colorValue(color) === fill))
      button.style.setProperty('--swatch', color)
      button.tabIndex = index ? -1 : 0
      const apply = e => {
        e.preventDefault()
        const picker = e.shiftKey || e.type === 'contextmenu' ? 'stroke' : 'fill'
        this.dispatchEvent(new CustomEvent('change', { detail: { picker, color } }))
        if (this.dialog.open) this.dialog.close()
      }
      button.addEventListener('click', apply)
      button.addEventListener('contextmenu', apply)
      button.addEventListener('keydown', e => {
        const columns = parent === this.strip ? 1 : getComputedStyle(parent).gridTemplateColumns.split(' ').length
        const next = {
          ArrowRight: index + 1,
          ArrowLeft: index - 1,
          ArrowUp: index - columns,
          ArrowDown: index + columns,
          Home: 0,
          End: buttons.length - 1
        }[e.key]
        if (next === undefined) return
        e.preventDefault()
        if (buttons[next]) {
          parent.querySelector('[tabindex="0"]').tabIndex = -1
          buttons[next].tabIndex = 0
          buttons[next].focus()
        }
      })
      return button
    })
    parent.replaceChildren(...buttons)
  }

  editPalette (palette, editing = 0, title) {
    this.editing = editing
    this.showView('editor', title || (editing ? 'Edit palette' : 'New palette'))
    this.get('remove').hidden = !editing
    this.nameField.value = palette === standard ? 'SVG-Edit copy' : palette.name
    this.nameField.removeAttribute('aria-invalid')
    this.rows.replaceChildren()
    for (const color of palette.colors) this.addColor(color)
    this.updateRows()
    this.get('fields').scrollTop = 0
    this.nameField.focus()
    this.nameField.select()
  }

  backToEditor () {
    this.showView('editor', 'Edit palette')
    this.get('remove').focus()
  }

  addColor (color) {
    const row = this.get('color-template').content.firstElementChild.cloneNode(true)
    const hex = row.querySelector('.hex')
    const picker = row.querySelector('input[type=color]')
    hex.value = color
    picker.value = color === 'none' ? '#ffffff' : color
    picker.addEventListener('input', () => {
      hex.value = colorValue(picker.value)
      hex.removeAttribute('aria-invalid')
    })
    hex.addEventListener('input', () => {
      const value = colorValue(hex.value)
      if (value && value !== 'none') picker.value = value
    })
    row.querySelector('.up').addEventListener('click', () => {
      row.previousElementSibling.before(row)
      this.updateRows()
      row.querySelector('.hex').focus()
    })
    row.querySelector('.down').addEventListener('click', () => {
      row.nextElementSibling.after(row)
      this.updateRows()
      row.querySelector('.hex').focus()
    })
    row.querySelector('.remove').addEventListener('click', () => {
      const sibling = row.nextElementSibling || row.previousElementSibling
      row.remove()
      this.updateRows()
      const focus = sibling ? sibling.querySelector('.hex') : this.get('add')
      focus.focus()
    })
    this.rows.append(row)
    return row
  }

  updateRows () {
    this.error('')
    Array.from(this.rows.children).forEach((row, index) => {
      const n = index + 1
      row.querySelector('input[type=color]').setAttribute('aria-label', 'Pick color ' + n)
      row.querySelector('.hex').setAttribute('aria-label', 'Hex color ' + n)
      row.querySelector('.up').disabled = !index
      row.querySelector('.down').disabled = n === this.rows.childElementCount
      for (const button of row.querySelectorAll('button')) button.setAttribute('aria-label', button.title + ' ' + n)
    })
  }

  savePalette () {
    const name = this.nameField.value.trim()
    if (!name) return this.error('Enter a palette name.', this.nameField)
    if (this.palettes.some((item, i) => (!this.editing || i !== this.editing) && item.name.toLowerCase() === name.toLowerCase())) {
      return this.error('That name is in use. Choose another name.', this.nameField)
    }
    const colors = []
    for (const input of this.rows.querySelectorAll('.hex')) {
      const color = colorValue(input.value)
      if (!color) return this.error('Use a hex color such as #2B3C45.', input)
      colors.push(color)
    }
    if (!colors.length) return this.error('Add at least one color.', this.get('add'))
    const palettes = this.palettes.slice()
    const active = this.editing || palettes.length
    palettes[active] = { name, colors }
    this.commit(palettes, active)
  }
}

customElements.define('se-palette', SEPalette)
