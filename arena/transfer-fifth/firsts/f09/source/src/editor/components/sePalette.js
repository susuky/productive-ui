/* globals svgEditor */
import styles from './sePalette.css?raw'
/* eslint-disable max-len */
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

const storageKey = 'svgedit.palettes'
const builtIn = { name: 'SVG-Edit', colors: palette }

function hex (text) {
  const match = /^#?([a-f\d]{6}|[a-f\d]{3})$/i.exec(text.trim())
  if (!match) return ''
  const value = match[1].toUpperCase()
  return '#' + (value.length === 3 ? value.replace(/./g, '$&$&') : value)
}

function isPalette (item) {
  return typeof item?.name === 'string' && item.name.trim() &&
    Array.isArray(item.colors) && item.colors.length > 0 &&
    item.colors.every(c => typeof c === 'string' && hex(c))
}

const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9"><path d="${path}"/></svg>`
const add = icon('M12 5v14M5 12h14')
const cross = icon('M6 6l12 12M6 18L18 6')
const template = document.createElement('template')
template.innerHTML = `
  <style>${styles}</style>
  <button id="toggle" class="palette_expand_btn" aria-expanded="false" aria-controls="palette_popup">
    ${icon('M12 3a9 9 0 1 0 0 18c2 0 3-1.6 2-3.2S14 15 16 15h2c5 0 4.2-12-6-12ZM7 12h.4M10 8h.4M15 8h.4M8 16h.4')}
    <span>Palettes<small id="active"></small></span>
    ${icon('M7 14l5-5 5 5')}
  </button>
  <div id="js-se-palette" role="group" aria-label="Quick colors"></div>
  <section id="palette_popup" hidden aria-label="Color palettes">
    <div id="browse">
      <header>
        <select id="choice" aria-label="Choose palette"></select>
        <button id="new" class="primary" aria-label="New palette">${add} New</button>
        <button id="close" aria-label="Close palettes" title="Close palettes">${cross}</button>
      </header>
      <div id="target"><span id="count"></span><output id="color"></output></div>
      <div id="swatches" role="group" aria-label="Palette colors"></div>
      <footer>
        <button id="edit">${icon('M4 16L16 4l4 4L8 20l-5 1zM13 7l4 4')} Edit</button>
        <button id="import" title="Import palette from JSON">${icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')} Import</button>
        <input hidden type="file" id="file" accept=".json,application/json">
        <button id="export" title="Export palette as JSON">${icon('M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5')} Export</button>
      </footer>
    </div>
    <form hidden id="draft" novalidate>
      <header><strong id="heading"></strong><button type="button" id="cancel">Cancel</button></header>
      <label for="name">Palette name</label>
      <input id="name" type="text" autocomplete="off" placeholder="Name this palette">
      <div id="listHeader"><label>Colors</label><button type="button" id="append">${add} Add color</button></div>
      <div id="rows" role="group" aria-label="Edit colors"></div>
      <footer>
        <button id="remove" type="button" class="danger">Delete</button>
        <button id="save" class="primary">Save palette</button>
      </footer>
    </form>
    <div id="confirm" hidden>
      <strong id="question"></strong>
      <footer><button id="keep">Cancel</button><button id="delete" class="danger">Delete palette</button></footer>
    </div>
    <div role="alert" id="error"></div>
    <div role="status" id="notice"></div>
  </section>
`

export class SEPalette extends HTMLElement {
  constructor () {
    super()
    this.attachShadow({ mode: 'open' }).append(template.content.cloneNode(true))
    this.get = id => this.shadowRoot.getElementById(id)
    this.all = [builtIn]
    this.index = 0
    this.panel = this.get('palette_popup')
    this.strip = this.get('js-se-palette')
    this.choice = this.get('choice')
    this.rows = this.get('rows')
    this.nameField = this.get('name')
  }

  init (i18next) {
    for (const group of [this.strip, this.get('swatches')]) {
      group.addEventListener('keydown', event => {
        const buttons = [...group.children]
        const at = buttons.indexOf(event.target)
        const cols = group === this.strip ? buttons.length : 7
        const next = {
          ArrowLeft: at - 1,
          ArrowRight: at + 1,
          ArrowUp: at - cols,
          ArrowDown: at + cols,
          Home: 0,
          End: buttons.length - 1
        }[event.key]
        if (next === undefined) return
        event.preventDefault()
        if (!buttons[next]) return
        event.target.tabIndex = -1
        buttons[next].tabIndex = 0
        buttons[next].focus()
      })
    }
    this.strip.title = i18next.t('ui.palette_info')
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))
      if (saved?.items?.every(isPalette)) {
        this.all.push(...saved.items)
        if (this.all[saved.active]) this.index = saved.active
      }
    } catch {
      this.error('Could not read saved palettes. You can still import a palette.')
    }
    const click = (id, fn) => this.get(id).addEventListener('click', fn)
    click('toggle', () => this.toggle(this.panel.hidden))
    click('close', () => this.toggle(false))
    click('new', () => this.edit(true))
    click('edit', () => this.edit(false))
    click('cancel', () => this.show('browse', 'choice'))
    click('append', () => this.addRow(this.seedColor(), true))
    click('export', () => this.download())
    click('import', () => this.get('file').click())
    click('remove', () => {
      this.get('question').textContent = `Delete “${this.all[this.index].name}”?`
      this.show('confirm', 'keep')
    })
    click('keep', () => this.show('draft', 'remove'))
    click('delete', () => {
      const items = this.all.filter((_, i) => i !== this.index)
      if (this.commit(items, 0)) this.show('browse', 'choice', 'Palette deleted')
    })
    this.choice.onchange = () => {
      this.index = Number(this.choice.value)
      this.error('')
      if (!this.commit(this.all, this.index, 'Palette switched for this session only. Browser storage is unavailable.')) this.render()
    }
    this.get('file').onchange = e => this.importFile(e.target)
    this.get('draft').onsubmit = e => {
      e.preventDefault()
      this.save()
    }
    this.shadowRoot.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !this.panel.hidden) {
        e.preventDefault()
        if (!this.get('confirm').hidden) this.show('draft', 'remove')
        else this.toggle(false)
      }
      if (!this.panel.hidden || e.target.matches('input,select')) return
      if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault()
        if (e.shiftKey || e.key.toLowerCase() === 'y') svgEditor.topPanel.clickRedo()
        else svgEditor.topPanel.clickUndo()
      }
    })
    document.addEventListener('pointerdown', e => {
      if (!this.panel.hidden && !e.composedPath().includes(this)) this.toggle(false, false)
    })
    this.render()
  }

  toggle (open, focus = true) {
    this.panel.hidden = !open
    this.get('toggle').setAttribute('aria-expanded', open)
    this.strip.inert = open
    if (open) {
      this.sync()
      this.get('notice').textContent = ''
      if (!this.get('draft').hidden) this.nameField.focus()
      else if (!this.get('confirm').hidden) this.get('keep').focus()
      else this.choice.focus()
    } else if (focus) this.get('toggle').focus({ preventScroll: true })
  }

  show (section, focus, message = '') {
    for (const id of ['browse', 'draft', 'confirm']) this.get(id).hidden = section !== id
    this.error('')
    this.get('notice').textContent = message
    this.panel.scrollTop = 0
    this.get(focus).focus({ preventScroll: true })
  }

  error (message) {
    this.get('notice').textContent = ''
    this.get('error').textContent = message
    if (message) this.get('error').scrollIntoView({ block: 'nearest' })
  }

  commit (items, active, failure = 'Could not save. Allow browser storage or free up space and try again.') {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ items: items.slice(1), active }))
    } catch {
      this.error(failure)
      return false
    }
    this.all = items
    this.index = active
    this.render()
    return true
  }

  render () {
    const active = this.all[this.index]
    this.choice.replaceChildren(...this.all.map(({ name }, i) => new Option(name, i, false, this.index === i)))
    this.choice.title = active.name
    this.strip.classList.toggle('custom', !!this.index)
    this.get('active').textContent = this.index ? active.name : ''
    this.get('toggle').title = `Palettes · ${active.name}`
    this.get('edit').hidden = !this.index
    for (const parent of [this.strip, this.get('swatches')]) {
      parent.replaceChildren(...active.colors.map((color, i) => this.swatch(color, i)))
      parent.scrollTo(0, 0)
    }
    this.sync()
  }

  sync () {
    const canvas = svgEditor.svgCanvas
    const targets = canvas.getSelectedElements().filter(Boolean)
    const fills = new Set(targets.map(el => el.getAttribute('fill') || '#000000'))
    const fill = targets.length ? (fills.size > 1 ? 'Mixed' : [...fills][0]) : canvas.getColor('fill')
    this.fill = hex(fill || '') || fill
    this.get('count').textContent = targets.length ? `Fill · ${targets.length} selected` : 'Fill · Next shape'
    this.get('color').textContent = this.fill?.startsWith('url(') ? 'Gradient' : this.fill
    for (const btn of this.shadowRoot.querySelectorAll('.square')) {
      const pressed = btn.dataset.rgb.toUpperCase() === this.fill?.toUpperCase()
      btn.setAttribute('aria-pressed', pressed)
    }
  }

  swatch (color, index) {
    const btn = document.createElement('button')
    btn.className = 'square'
    btn.tabIndex = index === 0 ? 0 : -1
    btn.dataset.rgb = color
    const name = color === 'none' ? 'No paint' : color.toUpperCase()
    btn.title = `${name} · Fill (Shift for stroke)`
    btn.setAttribute('aria-label', `Fill ${name}`)
    if (color !== 'none') btn.style.backgroundColor = color
    const paint = e => {
      e.preventDefault()
      const picker = e.shiftKey || e.type === 'contextmenu' ? 'stroke' : 'fill'
      this.dispatchEvent(new CustomEvent('change', { detail: { picker, color } }))
      this.sync()
      if (!this.panel.hidden) this.toggle(false)
      if (e.detail || e.type === 'contextmenu') this.shadowRoot.activeElement?.blur()
    }
    btn.onclick = paint
    btn.oncontextmenu = paint
    return btn
  }

  seedColor () {
    return hex(this.fill || '') || '#2874BF'
  }

  edit (create) {
    this.creating = create
    const current = this.all[this.index]
    this.get('heading').textContent = create ? 'New palette' : 'Edit palette'
    this.get('remove').hidden = create
    this.nameField.value = create ? '' : current.name
    this.rows.replaceChildren()
    const colors = create ? [this.seedColor()] : current.colors
    colors.forEach(color => this.addRow(color))
    this.show('draft', 'name')
    this.nameField.select()
  }

  addRow (color, focus = false) {
    const row = document.createElement('div')
    row.className = 'row'
    row.innerHTML = `
      <input type="color" aria-label="Choose color">
      <input type="text" aria-label="Hex color" placeholder="#RRGGBB" spellcheck="false" autocomplete="off">
      <button type="button" aria-label="Move color up" title="Move up">${icon('M6 15l6-6 6 6')}</button>
      <button type="button" aria-label="Remove color" title="Remove color">${cross}</button>`
    const [sample, code, up, remove] = row.children
    sample.value = code.value = color
    sample.oninput = () => {
      code.value = sample.value.toUpperCase()
      code.removeAttribute('aria-invalid')
    }
    code.oninput = () => {
      const value = hex(code.value)
      if (value) sample.value = value
      code.setAttribute('aria-invalid', !value)
    }
    code.onblur = () => { code.value = hex(code.value) || code.value }
    up.onclick = () => {
      if (row.previousElementSibling) row.previousElementSibling.before(row)
      if (row.previousElementSibling) up.focus()
      else code.focus()
    }
    remove.onclick = () => {
      const near = row.nextElementSibling || row.previousElementSibling
      row.remove()
      if (near) near.children[1].focus()
      else this.get('append').focus()
    }
    this.rows.append(row)
    if (focus) {
      code.focus()
      code.select()
    }
  }

  save () {
    const name = this.nameField.value.trim()
    const inputs = [...this.rows.querySelectorAll('input[type=text]')]
    const bad = inputs.find(input => !hex(input.value))
    const index = this.creating ? this.all.length : this.index
    if (!name || this.all.some((p, i) => p.name === name && i !== index)) {
      this.error(!name ? 'Enter a palette name.' : 'Choose a different name. This one is already saved.')
      this.nameField.focus()
      return
    }
    if (!inputs.length || bad) {
      this.error(bad ? 'Enter a hex color such as #126CAB.' : 'Add at least one color.')
      const target = bad || this.get('append')
      target.focus()
      return
    }
    const items = [...this.all]
    items[index] = { name, colors: inputs.map(input => hex(input.value)) }
    if (this.commit(items, index)) this.show('browse', 'choice', `Saved “${name}” in this browser`)
  }

  download () {
    const { name, colors } = this.all[this.index]
    const content = JSON.stringify({ name, colors: colors.filter(c => c !== 'none') }, null, 2)
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = name.replace(/[\\/:*?"<>|]/g, '-') + '.json'
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    this.error('')
    this.get('notice').textContent = `Exported ${anchor.download}`
  }

  async importFile (input) {
    const file = input.files[0]
    if (!file) return
    input.value = ''
    let item
    try {
      item = JSON.parse(await file.text())
    } catch {}
    if (!isPalette(item)) {
      this.error('Choose a palette JSON file with a name and a list of hex colors.')
      return
    }
    const original = item.name.trim()
    let name = original
    let n = 2
    while (this.all.some(p => p.name === name)) name = `${original} (${n++})`
    if (this.commit([...this.all, { name, colors: item.colors.map(hex) }], this.all.length)) {
      this.show('browse', 'choice', `Imported “${name}”`)
    }
  }
}

customElements.define('se-palette', SEPalette)
