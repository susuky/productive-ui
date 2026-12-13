/* globals svgEditor */
import { panel } from './palettePanel.js'
const palette = [
  // Todo: Make into configuration item?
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
const builtin = { name: 'SVG-Edit', colors: palette.map(color => color.toUpperCase()) }

function hexColor (value) {
  if (typeof value !== 'string') return null
  const hex = value.trim().replace(/^#/, '').toUpperCase()
  if (/^[0-9A-F]{6}$/.test(hex)) return '#' + hex
  if (/^[0-9A-F]{3}$/.test(hex)) return '#' + [...hex].map(c => c + c).join('')
  return null
}

function parsePalette ({ name, colors }) {
  if (typeof name !== 'string' || !name.trim() || !Array.isArray(colors) || !colors.length) {
    throw new Error('Expected a named palette with colors.')
  }
  colors = colors.map(hexColor)
  if (colors.includes(null)) throw new Error('Invalid color.')
  return { name: name.trim(), colors }
}

export class SEPalette extends HTMLElement {
  constructor () {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.append(panel.content.cloneNode(true))
    this.$ = id => root.getElementById(id)
    const $ = this.$
    this.active = 0
    this.palettes = [builtin]
    try {
      const data = JSON.parse(localStorage.getItem(storageKey))
      if (data) {
        this.palettes.push(...data.palettes.map(parsePalette))
        this.active = this.palettes[data.active] ? data.active : 0
      }
    } catch {
      this.storageMessage = 'Saved palettes could not be read in this browser.'
    }

    const click = (id, callback) => $(id).addEventListener('click', callback)
    click('launcher', () => this.$('palette_popup').hidden ? this.showPopUp() : this.hidePopUp())
    click('close', () => this.hidePopUp())
    click('new', () => this.edit('new'))
    click('edit', () => this.edit('edit'))
    click('copy', () => this.edit('copy'))
    click('add', () => this.commitColor())
    click('done', () => this.selectColor(-1))
    click('remove', () => {
      this.draft.splice(this.editIndex, 1)
      this.selectColor(-1)
      $('hex').focus()
    })
    click('earlier', () => this.move(-1))
    click('later', () => this.move(1))
    click('cancel', () => this.browse())
    click('save', () => this.save())
    click('delete', () => {
      this.mode('confirm', 'Delete palette?')
      $('question').textContent = 'Remove “' + this.current.name + '” from this browser?'
      $('keep').focus()
    })
    click('keep', () => {
      this.mode('editor', 'Edit palette')
      $('delete').focus()
    })
    click('erase', () => {
      const next = this.palettes.filter((item, i) => i !== this.active)
      if (this.persist(next, Math.min(this.active, next.length - 1))) this.browse('Palette deleted')
    })
    click('export', () => this.download())
    click('import', () => $('file').click())
    $('file').addEventListener('change', async () => {
      const file = $('file').files[0]
      if (file) await this.importFile(file)
      $('file').value = ''
    })
    $('selector').addEventListener('change', () => {
      const index = $('selector').selectedIndex
      if (this.persist(this.palettes, index)) this.browse()
      else $('selector').selectedIndex = this.active
    })
    $('picker').addEventListener('input', () => {
      $('hex').value = $('picker').value.toUpperCase()
      this.notice('')
    })
    $('hex').addEventListener('input', () => {
      const value = hexColor($('hex').value)
      if (value) $('picker').value = value
      this.notice('')
    })
    $('name').addEventListener('input', () => this.notice(''))
    $('name').addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing) $('hex').focus()
    })
    $('hex').addEventListener('keydown', e => {
      if (e.key === 'Enter') this.commitColor()
    })
    root.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('palette_popup').hidden) {
        e.preventDefault()
        if (this.view === 'confirm') $('keep').click()
        else if (this.view === 'editor') this.browse()
        else this.hidePopUp()
      } else if (e.target.tagName === 'BUTTON' && (e.metaKey || e.ctrlKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault()
        if (e.key.toLowerCase() === 'y' || e.shiftKey) svgEditor.topPanel.clickRedo()
        else svgEditor.topPanel.clickUndo()
      }
    })
    for (const id of ['colors', 'draft']) {
      $(id).addEventListener('keydown', e => {
        const items = [...$(id).children]
        const cols = getComputedStyle($(id)).gridTemplateColumns.split(' ').length
        const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key]
        if (offset) {
          e.preventDefault()
          items[items.indexOf(e.target) + offset]?.focus()
        }
      })
    }
    this.syncViewport = () => {
      const popup = $('palette_popup')
      const viewport = window.visualViewport
      if (popup.hidden || !viewport) return
      const keyboard = window.innerHeight - viewport.height - viewport.offsetTop
      if (keyboard > 48) {
        popup.style.bottom = (keyboard + 6) + 'px'
        popup.style.maxHeight = (viewport.height - 12) + 'px'
        root.activeElement?.scrollIntoView({ block: 'nearest' })
      } else {
        popup.style.removeProperty('bottom')
        popup.style.removeProperty('max-height')
      }
    }
    this.onOutside = e => {
      if (!$('palette_popup').hidden && !e.composedPath().includes(this)) this.hidePopUp(false)
    }
  }

  init (i18next) {
    this.$('palette_holder').title = i18next.t('ui.palette_info')
    this.browse('', false)
  }

  connectedCallback () {
    document.addEventListener('pointerdown', this.onOutside, true)
    window.visualViewport?.addEventListener('resize', this.syncViewport)
  }

  disconnectedCallback () {
    document.removeEventListener('pointerdown', this.onOutside, true)
    window.visualViewport?.removeEventListener('resize', this.syncViewport)
  }

  get current () {
    return this.palettes[this.active]
  }

  mode (view, title) {
    this.view = view
    for (const name of ['browse', 'editor', 'confirm']) this.$(name).hidden = name !== view
    this.$('selection').hidden = view !== 'browse'
    this.$('heading').textContent = title
    this.$('palette_popup').scrollTop = 0
    this.notice('')
  }

  showPopUp () {
    const $ = this.$
    $('palette_popup').hidden = false
    this.syncViewport()
    $('palette_holder').inert = true
    $('launcher').setAttribute('aria-expanded', 'true')
    const selected = svgEditor.svgCanvas.getSelectedElements().filter(Boolean).length
    $('selection').textContent = selected ? selected + ' selected' : 'New shapes'
    if (this.storageMessage) this.notice(this.storageMessage, true)
    if (this.view === 'browse') $('selector').focus({ preventScroll: true })
    if (this.view === 'editor') $('name').focus({ preventScroll: true })
    if (this.view === 'confirm') $('keep').focus({ preventScroll: true })
  }

  hidePopUp (restoreFocus = true) {
    this.$('palette_popup').hidden = true
    this.$('palette_holder').inert = false
    this.$('launcher').setAttribute('aria-expanded', 'false')
    if (restoreFocus) this.$('launcher').focus({ preventScroll: true })
    else this.shadowRoot.activeElement?.blur()
  }

  notice (message, error = false) {
    const node = this.$('notice')
    node.classList.toggle('error', error)
    node.textContent = message
    if (message && !this.$('palette_popup').hidden) node.scrollIntoView({ block: 'nearest' })
  }

  persist (entries, active) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ palettes: entries.slice(1), active }))
    } catch {
      this.notice('Could not save. Allow site storage or free up browser space and try again.', true)
      return false
    }
    this.storageMessage = ''
    this.palettes = entries
    this.active = active
    return true
  }

  swatch (color, target, index) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'square'
    button.dataset.rgb = color
    if (color !== 'none') button.style.setProperty('--color', color)
    const label = color === 'none' ? 'No paint' : color
    const editing = target === 'draft'
    if (editing) {
      button.title = 'Edit ' + label
      button.setAttribute('aria-pressed', String(this.editIndex === index))
      button.addEventListener('click', () => this.selectColor(index))
    } else {
      button.title = 'Fill ' + label + ' · Shift-click for stroke'
      if (target === 'colors' && this.active) button.textContent = label
      if (target === 'strip') button.tabIndex = -1
      const apply = e => {
        e.preventDefault()
        const picker = e.shiftKey || e.type === 'contextmenu' ? 'stroke' : 'fill'
        this.dispatchEvent(new CustomEvent('change', { detail: { picker, color } }))
        // Reveal the entire drawing immediately, even on a short phone.
        this.hidePopUp(e.detail === 0 && e.type === 'click')
      }
      button.addEventListener('click', apply)
      button.addEventListener('contextmenu', apply)
    }
    button.setAttribute('aria-label', (editing ? 'Edit ' : 'Fill ') + label)
    return button
  }

  browse (message = '', focus = true) {
    this.mode('browse', 'Palettes')
    const $ = this.$
    $('selector').replaceChildren(...this.palettes.map(({ name }) => new Option(name)))
    $('selector').selectedIndex = this.active
    $('edit').hidden = !this.active
    $('copy').hidden = !!this.active
    $('colors').classList.toggle('default', !this.active)
    const colors = this.active ? this.current.colors : ['none', ...this.current.colors]
    $('colors').replaceChildren(...colors.map(color => this.swatch(color, 'colors')))
    $('js-se-palette').classList.toggle('custom', !!this.active)
    $('js-se-palette').replaceChildren(...colors.map(color => this.swatch(color, 'strip')))
    $('js-se-palette').scrollLeft = 0
    $('colors').scrollTop = 0
    $('launcher').title = 'Palettes · ' + this.current.name
    if (focus) $('selector').focus({ preventScroll: true })
    this.notice(message)
  }

  edit (action) {
    const $ = this.$
    this.creating = action !== 'edit'
    this.mode('editor', this.creating ? 'New palette' : 'Edit palette')
    this.draft = action === 'new' ? [] : this.current.colors.slice()
    $('name').value = this.creating ? '' : this.current.name
    $('delete').hidden = this.creating
    this.selectColor(-1)
    $('name').focus()
    $('name').select()
  }

  selectColor (index) {
    const $ = this.$
    this.editIndex = index
    const edit = index >= 0
    $('hex').value = edit ? this.draft[index] : ''
    if (edit) $('picker').value = this.draft[index]
    $('add').textContent = edit ? 'Update' : 'Add'
    $('add').setAttribute('aria-label', edit ? 'Update color' : 'Add color')
    $('color-label').textContent = edit ? 'Edit color ' + (index + 1) : 'Hex color'
    $('actions').hidden = !edit
    $('earlier').disabled = index === 0
    $('later').disabled = index === this.draft.length - 1
    $('count').textContent = this.draft.length === 1 ? '1 color' : this.draft.length + ' colors'
    $('draft').replaceChildren(...this.draft.map((c, i) => this.swatch(c, 'draft', i)))
    this.notice('')
    if (edit) {
      $('draft').children[index].focus({ preventScroll: true })
      $('draft').children[index].scrollIntoView({ block: 'nearest' })
    }
  }

  commitColor () {
    const $ = this.$
    const value = hexColor($('hex').value)
    if (!value) {
      this.notice('Enter a hex color such as #1C8F84.', true)
      $('hex').focus()
      return false
    }
    const duplicate = this.draft.indexOf(value)
    if (duplicate >= 0 && duplicate !== this.editIndex) {
      this.notice(value + ' is already in this palette.', true)
      $('hex').focus()
      return false
    }
    if (this.editIndex < 0) this.draft.push(value)
    else this.draft[this.editIndex] = value
    this.selectColor(-1)
    $('draft').scrollTop = $('draft').scrollHeight
    if (matchMedia('(pointer:fine)').matches) $('hex').focus()
    return true
  }

  move (step) {
    const target = this.editIndex + step
    const [color] = this.draft.splice(this.editIndex, 1)
    this.draft.splice(target, 0, color)
    this.selectColor(target)
  }

  save () {
    const $ = this.$
    const name = $('name').value.trim()
    const index = this.creating ? this.palettes.length : this.active
    if (!name || this.palettes.some((p, i) => i !== index && p.name.toLowerCase() === name.toLowerCase())) {
      this.notice(!name ? 'Enter a palette name.' : 'This name is in use. Choose another.', true)
      $('name').focus()
      return
    }
    if (($('hex').value.trim() || this.editIndex >= 0) && !this.commitColor()) return
    if (!this.draft.length) {
      this.notice('Add at least one color.', true)
      $('hex').focus()
      return
    }
    const entries = this.palettes.slice()
    entries[index] = { name, colors: this.draft.slice() }
    if (this.persist(entries, index)) this.browse('Saved in this browser')
  }

  download () {
    const data = JSON.stringify(this.current, null, 2) + '\n'
    const file = new Blob([data], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = this.current.name.replace(/[^\p{L}\p{N}_. -]+/gu, '_') + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  async importFile (file) {
    try {
      const item = parsePalette(JSON.parse(await file.text()))
      const base = item.name
      let number = 2
      while (this.palettes.some(p => p.name.toLowerCase() === item.name.toLowerCase())) {
        item.name = base + ' (' + number++ + ')'
      }
      if (this.persist([...this.palettes, item], this.palettes.length)) this.browse('Palette imported')
    } catch {
      this.notice('Choose a palette JSON file with a name and hex colors.', true)
    }
  }
}

customElements.define('se-palette', SEPalette)
