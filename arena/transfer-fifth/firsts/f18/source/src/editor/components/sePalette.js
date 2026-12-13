/* globals svgEditor */
import styles from './palette.css?inline'
import paletteHtml from '../templates/palette.html'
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

const template = document.createElement('template')
template.innerHTML = '<style>' + styles + '</style>' + paletteHtml

// Normalize complete values only. A partially typed color stays in its field.
function hex (input) {
  const value = input.trim().replace(/^#/, '').toUpperCase()
  if (/^[0-9A-F]{6}$/.test(value)) return '#' + value
  if (/^[0-9A-F]{3}$/.test(value)) return '#' + value.replace(/./g, '$&$&')
  return null
}

function validPalette (item) {
  return typeof item?.name === 'string' && item.name.trim() &&
    Array.isArray(item.colors) && item.colors.length &&
    item.colors.every(color => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color))
}

const defaults = { name: 'SVG-Edit', colors: palette }

export class SEPalette extends HTMLElement {
  constructor () {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.append(template.content.cloneNode(true))
    const byId = id => root.getElementById(id)
    this.get = byId
    this.popup = byId('palette_popup')
    this.chooser = byId('chooser')
    this.editor = byId('editor')
    this.nameInput = byId('name')
    this.rows = byId('rows')
    this.items = []
    this.index = -1
    this.storageKey = 'svgedit-palettes-' + svgEditor.configObj.curConfig.canvasName
    const onClick = (id, fn) => byId(id).addEventListener('click', fn)
    onClick('open', () => this.toggle(this.popup.hidden))
    onClick('close', () => this.toggle(false))
    onClick('new', () => this.edit(-1))
    onClick('edit', () => this.edit(this.index))
    onClick('add', () => this.addRow(this.currentFill(), true))
    onClick('cancel', () => this.editor.close())
    onClick('delete', () => this.removePalette())
    onClick('import', () => byId('file').click())
    onClick('export', () => this.exportPalette())
    byId('file').addEventListener('change', event => this.importPalette(event.target))
    this.chooser.addEventListener('change', () => {
      this.index = Number(this.chooser.value)
      this.message('')
      this.render()
      try {
        this.store(this.items, this.index)
      } catch {
        this.message('The active palette could not be remembered.', true)
      }
    })
    this.editor.querySelector('form').addEventListener('submit', event => {
      event.preventDefault()
      this.save()
    })
    this.editor.addEventListener('input', event => {
      this.get('errors').textContent = ''
      event.target.removeAttribute('aria-invalid')
    })
    this.editor.addEventListener('keydown', event => event.stopPropagation())
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !this.popup.hidden) {
        event.preventDefault()
        this.toggle(false)
      }
    })
    this.observer = new ResizeObserver(() => this.layout())
  }

  init (i18next) {
    this.get('palette_holder').title = i18next.t('ui.palette_info')
    try {
      const saved = JSON.parse(svgEditor.storage?.getItem(this.storageKey) || 'null')
      if (Array.isArray(saved?.items) && saved.items.every(validPalette)) {
        this.items = saved.items
        this.index = this.items[saved.active] ? saved.active : -1
      }
    } catch {
      this.message('Could not read the palettes saved in this browser.', true)
    }
    this.render()
    this.observer.observe(this.popup)
  }

  disconnectedCallback () {
    this.observer.disconnect()
  }

  get active () { return this.items[this.index] || defaults }

  currentFill () {
    const canvas = svgEditor.svgCanvas
    const selected = canvas.getSelectedElements().find(Boolean)
    return hex(selected?.getAttribute('fill') || canvas.getColor('fill') || '') || '#0B7774'
  }

  layout () {
    const work = svgEditor.workarea
    if (!work) return
    const height = work.clientHeight
    svgEditor.$svgEditor.style.setProperty('--palette-height', this.popup.offsetHeight + 'px')
    // Keep the same drawing point centered when the phone's shelf opens.
    const delta = height - work.clientHeight
    if (delta) {
      work.scrollTop += delta / 2
      if (svgEditor.svgCanvas.contentW * svgEditor.svgCanvas.getZoom() <= work.clientWidth &&
          svgEditor.svgCanvas.contentH * svgEditor.svgCanvas.getZoom() <= work.clientHeight) {
        svgEditor.updateCanvas(true)
      }
    }
  }

  toggle (open) {
    this.popup.hidden = !open
    this.get('open').setAttribute('aria-expanded', String(open))
    this.layout()
    if (open) {
      this.syncSelection()
      this.chooser.focus({ preventScroll: true })
    } else {
      this.get('open').focus({ preventScroll: true })
    }
  }

  message (value, error = false) {
    const notice = this.get('notice')
    notice.textContent = value
    notice.classList.toggle('error', error)
    if (value && error) notice.scrollIntoView({ block: 'nearest' })
    clearTimeout(this.noticeTimer)
    if (!error && value) this.noticeTimer = setTimeout(() => { notice.textContent = '' }, 2400)
  }

  render () {
    this.chooser.replaceChildren(...[defaults, ...this.items].map((item, i) => new Option(item.name, i - 1)))
    this.chooser.value = this.index
    this.chooser.title = this.active.name
    this.get('edit').hidden = this.get('export').hidden = this.index < 0
    this.get('open').title = 'Palettes (Alt+P) · ' + this.active.name
    this.swatches(this.get('js-se-palette'), true)
    this.swatches(this.get('swatches'), false)
    this.syncSelection()
  }

  swatches (holder, quick) {
    const buttons = this.active.colors.map((color, i) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.rgb = color
      const label = color === 'none' ? 'No paint' : color
      button.title = label + ' · Fill (Shift-click for stroke)'
      button.setAttribute('aria-label', 'Fill · ' + label)
      button.tabIndex = i ? -1 : 0
      if (color !== 'none') button.style.setProperty('--color', color)
      if (!quick && this.index >= 0) {
        button.className = 'custom'
        button.append(document.createElement('span'), color)
      } else {
        button.className = 'square'
      }
      const apply = event => {
        event.preventDefault()
        const picker = event.shiftKey || event.button === 2 ? 'stroke' : 'fill'
        this.dispatchEvent(new CustomEvent('change', { detail: { picker, color } }))
        this.message('')
      }
      button.addEventListener('click', apply)
      button.addEventListener('contextmenu', event => {
        if (event.button === 2) apply(event)
        else event.preventDefault()
      })
      button.addEventListener('keydown', event => {
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1, Home: -i, End: buttons.length - i - 1 }[event.key]
        if (step === undefined) return
        event.preventDefault()
        const next = buttons[(i + step + buttons.length) % buttons.length]
        button.tabIndex = -1
        next.tabIndex = 0
        next.focus()
      })
      return button
    })
    holder.replaceChildren(...buttons)
    holder.scrollLeft = 0
    holder.scrollTop = 0
  }

  syncSelection () {
    const canvas = svgEditor.svgCanvas
    const selected = canvas.getSelectedElements().filter(Boolean)
    const count = selected.length
    const colors = new Set(selected.map(el => (el.getAttribute('fill') || '#000000').toUpperCase()))
    const fill = count ? (colors.size === 1 && [...colors][0]) : canvas.getColor('fill')?.toUpperCase()
    const scope = this.get('scope')
    scope.textContent = count ? count + ' selected' : 'Next fill'
    if (count && colors.size > 1) scope.title = 'Mixed fills'
    else scope.title = fill || ''
    for (const button of this.shadowRoot.querySelectorAll('button[data-rgb]')) {
      button.setAttribute('aria-pressed', String(button.dataset.rgb.toUpperCase() === fill))
    }
  }

  edit (index) {
    this.editing = index
    this.get('heading').textContent = index < 0 ? 'New palette' : 'Edit palette'
    this.nameInput.value = this.items[index]?.name || ''
    this.nameInput.removeAttribute('aria-invalid')
    this.get('delete').hidden = index < 0
    this.get('errors').textContent = ''
    this.get('add').removeAttribute('aria-invalid')
    this.rows.replaceChildren()
    const colors = this.items[index]?.colors || [this.currentFill()]
    colors.forEach(color => this.addRow(color, false))
    this.updateRows()
    this.editor.showModal()
    this.editor.scrollTop = this.rows.scrollTop = 0
    this.nameInput.select()
  }

  addRow (color, focus) {
    this.get('errors').textContent = ''
    this.get('add').removeAttribute('aria-invalid')
    const row = this.get('row').content.firstElementChild.cloneNode(true)
    const picker = row.querySelector('.picker')
    const field = row.querySelector('.hex')
    field.value = picker.value = color
    picker.addEventListener('input', () => {
      field.value = picker.value.toUpperCase()
      field.removeAttribute('aria-invalid')
      this.preview()
    })
    field.addEventListener('input', () => {
      const value = hex(field.value)
      if (value) picker.value = value
      this.preview()
    })
    field.addEventListener('blur', () => {
      const value = hex(field.value)
      if (value) field.value = value
      else field.setAttribute('aria-invalid', 'true')
    })
    row.querySelector('.remove').onclick = () => {
      const next = row.nextElementSibling || row.previousElementSibling
      row.remove()
      this.updateRows()
      const target = next?.querySelector('.hex') || this.get('add')
      target.focus()
    }
    for (const dir of ['up', 'down']) {
      row.querySelector('.' + dir).onclick = () => {
        if (dir === 'up') row.previousElementSibling.before(row)
        else row.nextElementSibling.after(row)
        this.updateRows()
        const next = row.querySelector('.' + dir)
        if (next.disabled) field.focus()
        else next.focus()
      }
    }
    this.rows.append(row)
    if (focus) {
      this.updateRows()
      field.focus()
      field.select()
    }
  }

  updateRows () {
    Array.from(this.rows.children).forEach((row, i) => {
      const n = i + 1
      row.querySelector('.up').disabled = i === 0
      row.querySelector('.down').disabled = n === this.rows.children.length
      row.querySelector('.picker').setAttribute('aria-label', 'Pick color ' + n)
      row.querySelector('.hex').setAttribute('aria-label', 'Hex color ' + n)
      row.querySelector('.remove').setAttribute('aria-label', 'Remove color ' + n)
      row.querySelector('.up').setAttribute('aria-label', 'Move color ' + n + ' up')
      row.querySelector('.down').setAttribute('aria-label', 'Move color ' + n + ' down')
    })
    this.preview()
  }

  preview () {
    this.get('preview').replaceChildren(...Array.from(this.rows.querySelectorAll('.hex'), field => {
      const segment = document.createElement('span')
      segment.style.backgroundColor = hex(field.value) || 'transparent'
      return segment
    }))
  }

  store (items, active) {
    svgEditor.storage.setItem(this.storageKey, JSON.stringify({ items, active }))
  }

  commit (items, active, message) {
    try {
      this.store(items, active)
    } catch {
      const reason = 'Could not save in this browser. Free some local storage and try again.'
      if (this.editor.open) this.get('errors').textContent = reason
      else this.message(reason, true)
      return
    }
    this.items = items
    this.index = active
    if (this.editor.open) this.editor.close()
    this.render()
    this.message(message)
    this.chooser.focus({ preventScroll: true })
  }

  save () {
    const invalid = (field, message) => {
      field.setAttribute('aria-invalid', 'true')
      this.get('errors').textContent = message
      field.focus()
    }
    const name = this.nameInput.value.trim()
    if (!name) return invalid(this.nameInput, 'Enter a palette name.')
    if (this.nameTaken(name, this.editing)) return invalid(this.nameInput, 'This name is in use. Choose another name.')
    const fields = Array.from(this.rows.querySelectorAll('.hex'))
    if (!fields.length) return invalid(this.get('add'), 'Add at least one color.')
    const bad = fields.find(field => !hex(field.value))
    if (bad) return invalid(bad, 'Enter a hex color such as #087F8C.')
    const items = this.items.slice()
    const index = this.editing < 0 ? items.length : this.editing
    items[index] = { name, colors: fields.map(field => hex(field.value)) }
    this.commit(items, index, 'Palette saved')
  }

  nameTaken (name, except = -1) {
    const match = item => item.name.toLowerCase() === name.toLowerCase()
    return match(defaults) || this.items.some((item, i) => i !== except && match(item))
  }

  removePalette () {
    if (!window.confirm('Delete “' + this.active.name + '” from this browser?')) return
    const items = this.items.filter((_, i) => i !== this.index)
    this.commit(items, Math.min(this.index, items.length - 1), 'Palette deleted')
  }

  exportPalette () {
    const data = { format: 'svg-edit-palette', version: 1, ...this.active }
    const file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.download = this.active.name.replace(/[\\/:*?"<>|]/g, '-') + '.json'
    link.href = URL.createObjectURL(file)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  async importPalette (input) {
    const file = input.files[0]
    if (!file) return
    input.value = ''
    let data
    try {
      data = JSON.parse(await file.text())
      if (data?.format !== 'svg-edit-palette' || data.version !== 1 || !validPalette(data)) throw new Error()
    } catch {
      this.message('Choose a valid SVG-Edit palette JSON file.', true)
      return
    }
    const base = data.name.trim()
    let name = base
    let n = 2
    while (this.nameTaken(name)) name = base + ' (' + n++ + ')'
    const items = [...this.items, { name, colors: data.colors }]
    this.commit(items, items.length - 1, 'Palette imported')
  }
}

customElements.define('se-palette', SEPalette)
