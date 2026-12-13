/* globals svgEditor */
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

const builtIn = { name: 'SVG-Edit', colors: palette }
const storageKey = 'svg-edit.palettes.v1'

function normalizeColor (text) {
  const raw = text.trim().replace(/^#/, '')
  if (raw === 'none') return 'none'
  if (!/^([a-f0-9]{3}|[a-f0-9]{6})$/i.test(raw)) return ''
  return '#' + (raw.length === 3 ? raw.replace(/./g, '$&$&') : raw).toUpperCase()
}

const template = document.createElement('template')
template.innerHTML = `
<style>
:host { font: 14px/1.35 system-ui, sans-serif; color: #192d34; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
button, input, select { font: inherit; color: inherit; border: 1px solid #c1cdd1; border-radius: 7px; background: white; padding: 0 10px; min-height: 36px; min-width: 0; }
button, select, input[type=color] { cursor: pointer; }
button { font-weight: 600; white-space: nowrap; touch-action: manipulation; }
button:hover { background: #edf4f5; }
button:active { background: #d9ebed; }
button.primary { color: white; background: #08695f; border-color: #08695f; }
button.primary:hover { background: #00584e; }
:focus-visible { outline: 3px solid #128bde; outline-offset: 1px; }
h2, h3, p { margin: 0; }
h2 { font-size: 18px; font-weight: 650; letter-spacing: -.4px; }
h3, label { font-size: 13px; font-weight: 600; }
.row { display: flex; align-items: center; gap: 8px; }
.grow { min-width: 0; flex: 1; }
.stack { display: grid; gap: 12px; grid-template-columns: minmax(0,1fr); }
.icon { background: transparent; border-color: transparent; font-size: 23px; font-weight: 400; min-width: 34px; padding: 0; }
.plain { background: transparent; border-color: transparent; padding-inline: 6px; }
.danger { color: #ad2c22; }
#launch {
  margin-left: auto; display: flex; align-items: center; justify-content: center;
  gap: 6px; flex: 0 0 108px; min-height: 32px; padding: 0 6px; font-size: 13px;
  border: 1px solid #fff5; background: #263d43; color: white;
}
#launch:hover, #launch[aria-expanded=true] { background: #11292f; }
#brand { display: flex; align-items: center; width: 17px; height: 16px; gap: 1px; transform: skew(-9deg); }
#brand > i { flex: 1; height: 14px; border-radius: 1px; }
#brand > i:nth-child(1) { background: #ff8861; }
#brand > i:nth-child(2) { background: #ffce52; }
#brand > i:nth-child(3) { background: #53d9c1; }
#strip { display: flex; flex: 1; min-width: 0; overflow-x: auto; margin: 0 7px 0 auto; scrollbar-width: none; }
#strip .square { min-height: 23px; width: 17px; flex: 0 1 17px; min-width: 11px; border-radius: 0; padding: 0; box-shadow: inset 0 0 0 1px #0001; }
#strip .square:first-child { margin-left: auto; border-radius: 4px 0 0 4px; }
#strip .square:last-child { border-radius: 0 4px 4px 0; }
#strip.short .square { flex-basis: 35px; }
.square {
  display: block; width: 100%; height: 40px; border: 0; padding: 0;
  border-radius: 6px; box-shadow: inset 0 0 0 1px #172b3030;
}
.square:hover, #strip .square:hover, #strip .square:focus-visible {
  box-shadow: inset 0 0 0 2px white, inset 0 0 0 4px #193740;
}
.square[data-rgb=none] { background: linear-gradient(135deg,#fff 46%,#da3a31 47% 53%,#fff 54%); }
dialog {
  margin: 0; position: fixed; inset: auto 12px 48px auto;
  width: min(368px, calc(100vw - 16px)); max-width: none; max-height: calc(100dvh - 64px);
  padding: 16px; border: 1px solid #becdd1; border-radius: 13px;
  color: #192d34; background: #fff; box-shadow: 0 8px 32px #10293044, 0 1px 4px #142c3033;
  overscroll-behavior: contain;
}
dialog::backdrop { background: transparent; }
#editor::backdrop { background: #13262d47; }
select { font-weight: 600; text-overflow: ellipsis; }
#colors { display: grid; grid-template-columns: repeat(7,minmax(0,1fr)); gap: 6px; margin: -4px; padding: 4px; max-height: 38dvh; overflow: auto; }
#colors.custom { grid-template-columns: repeat(3,minmax(0,1fr)); gap: 8px; }
#colors.custom button { display: grid; width: 100%; padding: 0; border: none; gap: 4px; font: 12px/1.6 ui-monospace,monospace; }
#colors.custom .square { height: 46px; }
#value { max-width: 115px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#current { font-size: 13px; font-variant-numeric: tabular-nums; display: flex; align-items: center; gap: 7px; }
#preview { height: 17px; width: 17px; border-radius: 4px; box-shadow: inset 0 0 0 1px #0002; }
.actions { padding-top: 10px; border-top: 1px solid #dee6e8; }
.actions button:last-child { margin-left: auto; }
#name { display: block; margin-top: 5px; width: 100%; font-weight: 400; font-size: 15px; }
input[type=color] { width: 40px; height: 38px; padding: 2px; }
input[type=color]::-webkit-color-swatch-wrapper { padding: 1px; }
input[type=color]::-webkit-color-swatch { border-radius: 4px; border: 0; }
.hex { flex: 1; min-width: 0; font: 15px ui-monospace,monospace; }
#entries { max-height: 36dvh; overflow: auto; padding: 4px; margin: -4px; gap: 6px; }
#entries:empty, [role=alert]:empty, #message:empty { display: none; }
[role=alert] { color: #ac3023; font-size: 13px; }
#message { color: #09695a; font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
[aria-invalid=true] { border-color: #b42318; }
@media (max-width: 610px) {
  :host(:not([custom])) #strip { display: none; }
  #strip { gap: 3px; }
  #strip .square, #strip .square:first-child, #strip .square:last-child {
    min-width: 38px; min-height: 38px; border-radius: 5px;
    box-shadow: inset 0 0 0 1px #ffffff82;
  }
  #launch { min-height: 40px; }
  dialog { right: 8px; bottom: 54px; padding: 12px; max-height: calc(100dvh - 62px); }
  #editor { bottom: 8px; max-height: calc(100dvh - 16px); }
  .stack { gap: 10px; }
  .row { gap: 6px; }
  input, select, #name, .hex { font-size: 16px; }
  button, input, select { min-height: 40px; }
  #colors { grid-template-columns: repeat(6,minmax(0,1fr)); }
  #entries { max-height: 31dvh; }
}
</style>
<div id="strip"></div>
<button type="button" id="launch" aria-haspopup="dialog" aria-expanded="false">
  <span id="brand" aria-hidden="true"><i></i><i></i><i></i></span>Palettes
  <svg aria-hidden="true" width="10" height="6" viewBox="0 0 10 6"><path d="M1 5L5 1L9 5" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>
</button>
<dialog id="browser" aria-labelledby="heading">
  <div class="stack">
    <div class="row">
      <h2 id="heading" class="grow">Palettes</h2>
      <button class="primary" id="new" aria-label="New palette">+ New</button>
      <button class="icon" id="close" aria-label="Close palettes">×</button>
    </div>
    <div class="row">
      <select class="grow" aria-label="Active palette" id="choice"></select>
      <button id="edit">Edit</button>
    </div>
    <p id="message" role="status"></p>
    <div class="row"><h3 class="grow" id="target"></h3><span id="current"><i id="preview"></i><span id="value"></span></span></div>
    <div id="colors" role="group" aria-label="Swatches"></div>
    <p id="importError" role="alert"></p>
    <div class="row actions">
      <input id="file" type="file" accept=".json,application/json" hidden>
      <button id="import">Import</button>
      <button id="export">Export JSON</button>
    </div>
  </div>
</dialog>
<dialog id="editor" aria-labelledby="formTitle">
  <form class="stack" novalidate>
    <h2 id="formTitle"></h2>
    <label>Palette name<input id="name" autocomplete="off" placeholder="Name your palette"></label>
    <h3>Colors</h3>
    <div class="stack" id="entries"></div>
    <div id="addRow" class="row">
      <input type="color" value="#137C76" aria-label="Pick a new color" id="picker">
      <input id="hex" class="hex" aria-label="New hex color" autocomplete="off" placeholder="#RRGGBB" spellcheck="false">
      <button id="add" type="button">Add color</button>
    </div>
    <p id="error" role="alert"></p>
    <div class="row actions">
      <button id="delete" type="button" class="plain danger">Delete</button>
      <span class="grow"></span>
      <button class="plain" type="button" id="cancel">Cancel</button>
      <button class="primary" id="save">Save palette</button>
    </div>
  </form>
</dialog>
`

export class SEPalette extends HTMLElement {
  constructor () {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.append(template.content.cloneNode(true))
    const get = id => root.getElementById(id)
    this.get = get
    this.canvas = svgEditor.svgCanvas
    let state
    try { state = JSON.parse(localStorage.getItem(storageKey)) } catch {}
    this.palettes = [builtIn, ...(state?.palettes || [])]
    this.active = this.palettes[state?.active] ? state.active : 0

    const panel = get('browser')
    const editor = get('editor')
    get('launch').onclick = () => this.open()
    get('close').onclick = () => panel.close()
    panel.onclose = () => {
      get('launch').setAttribute('aria-expanded', 'false')
      get('message').textContent = ''
      get('importError').textContent = ''
    }
    panel.onclick = event => {
      if (event.target !== panel) return
      const bounds = panel.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) panel.close()
    }
    const grid = get('colors')
    grid.onkeydown = event => {
      const items = Array.from(grid.children)
      const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length
      const index = items.indexOf(event.target)
      const next = {
        ArrowRight: index + 1, ArrowLeft: index - 1,
        ArrowDown: index + columns, ArrowUp: index - columns,
        Home: 0, End: items.length - 1
      }[event.key]
      if (next === undefined) return
      event.preventDefault()
      if (items[next]) {
        event.target.tabIndex = -1
        items[next].tabIndex = 0
        items[next].focus()
      }
    }
    get('choice').onchange = e => {
      this.active = e.target.selectedIndex
      this.refresh()
      this.persist()
    }
    get('new').onclick = () => this.edit(false)
    get('edit').onclick = () => this.edit(true)
    get('export').onclick = () => this.exportPalette()
    get('import').onclick = () => get('file').click()
    get('file').onchange = event => this.importPalette(event.target)
    get('cancel').onclick = () => editor.close()
    editor.onclose = () => this.open()
    const hex = get('hex')
    this.linkPicker(get('picker'), hex)
    get('add').onclick = () => this.addColor()
    hex.onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault()
        this.addColor()
      }
    }
    const form = root.querySelector('form')
    form.oninput = event => {
      event.target.removeAttribute('aria-invalid')
      get('error').textContent = ''
      get('delete').textContent = 'Delete'
    }
    form.onsubmit = event => {
      event.preventDefault()
      this.save()
    }
    get('delete').onclick = () => {
      if (get('delete').textContent === 'Delete') {
        get('delete').textContent = 'Delete?'
        return
      }
      const items = this.palettes.filter((item, i) => i !== this.active)
      this.commit(items, 0, 'Palette deleted')
    }
    this.refresh()
  }

  connectedCallback () {
    this.toggleAttribute('custom', !!this.active)
  }

  init (i18next) {
    this.get('strip').title = i18next.t('ui.palette_info')
  }

  get current () { return this.palettes[this.active] }

  open () {
    const get = this.get
    const selection = this.canvas.getSelectedElements().filter(Boolean)
    get('target').textContent = selection.length ? `Fill · ${selection.length} selected` : 'Default fill'
    const fills = new Set(selection.map(el => el.getAttribute('fill') || '#000000'))
    const fill = fills.size > 1 ? 'Mixed' : selection.length ? [...fills][0] : this.canvas.getColor('fill')
    get('value').textContent = fill?.startsWith('url(') ? 'Gradient' : fill
    get('preview').hidden = fill === 'Mixed'
    get('preview').style.background = normalizeColor(fill || '') || 'transparent'
    const swatches = Array.from(get('colors').children)
    const current = swatches.find(button => button.dataset.rgb.toLowerCase() === fill?.toLowerCase())
    for (const button of swatches) {
      button.tabIndex = button === (current || swatches[0]) ? 0 : -1
    }
    get('launch').setAttribute('aria-expanded', 'true')
    get('browser').showModal()
    get('colors').scrollTop = 0
  }

  refresh (message = '') {
    const get = this.get
    get('message').textContent = message
    get('importError').textContent = ''
    get('choice').replaceChildren(...this.palettes.map((p, i) => new Option(p.name, i)))
    get('choice').selectedIndex = this.active
    get('edit').textContent = this.active ? 'Edit' : 'Duplicate'
    // Host attributes are set after construction, when the element is connected.
    if (this.isConnected) this.toggleAttribute('custom', !!this.active)
    get('launch').title = 'Palettes · ' + this.current.name
    const preview = get('brand').children
    for (let i = 0; i < preview.length; i++) {
      preview[i].style.background = this.active ? this.current.colors[i % this.current.colors.length] : ''
    }
    const colors = this.current.colors
    get('strip').classList.toggle('short', colors.length < 12)
    get('strip').replaceChildren(...colors.map(color => this.swatch(color, true)))
    get('strip').scrollLeft = 0
    get('colors').classList.toggle('custom', !!this.active)
    get('colors').replaceChildren(...colors.map((color, index) => {
      const button = this.swatch(color, false)
      button.tabIndex = index ? -1 : 0
      return button
    }))
    get('colors').scrollTop = 0
  }

  swatch (color, strip) {
    const button = document.createElement('button')
    button.dataset.rgb = color
    const label = color === 'none' ? 'No paint' : color.toUpperCase()
    button.setAttribute('aria-label', 'Fill ' + label)
    button.title = label + ' · Shift-click for stroke'
    const sample = (!strip && this.active) ? document.createElement('span') : button
    sample.className = 'square'
    sample.dataset.rgb = color
    if (color !== 'none') sample.style.backgroundColor = color
    if (sample !== button) button.append(sample, label)
    if (strip) button.tabIndex = -1
    const apply = event => {
      event.preventDefault()
      const picker = event.shiftKey || event.button === 2 ? 'stroke' : 'fill'
      this.dispatchEvent(new CustomEvent('change', { detail: { picker, color } }))
      if (!strip) this.get('browser').close()
      this.get('message').textContent = ''
      if (event.detail) this.shadowRoot.activeElement?.blur()
    }
    button.onclick = apply
    button.oncontextmenu = apply
    return button
  }

  persist (items = this.palettes, active = this.active) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ palettes: items.slice(1), active }))
      return true
    } catch {
      this.get(this.get('editor').open ? 'error' : 'importError').textContent =
        'Could not save. Allow storage for this site and try again.'
      return false
    }
  }

  commit (items, active, message) {
    if (!this.persist(items, active)) return
    this.palettes = items
    this.active = active
    this.refresh(message)
    this.get('editor').close()
  }

  edit (copy) {
    const get = this.get
    this.editing = copy && this.active
    get('browser').close()
    get('formTitle').textContent = this.editing ? 'Edit palette' : 'New palette'
    get('name').value = this.editing ? this.current.name : copy ? 'SVG-Edit copy' : ''
    get('delete').hidden = !this.editing
    get('delete').textContent = 'Delete'
    get('entries').replaceChildren()
    get('hex').value = ''
    const currentFill = normalizeColor(this.canvas.getColor('fill') || '')
    get('picker').value = currentFill.startsWith('#') ? currentFill : '#137C76'
    get('error').textContent = ''
    this.shadowRoot.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'))
    if (copy) this.current.colors.forEach(color => this.entry(color))
    get('editor').showModal()
    get('name').select()
  }

  linkPicker (picker, hex) {
    picker.oninput = () => {
      hex.value = picker.value.toUpperCase()
      hex.removeAttribute('aria-invalid')
    }
    hex.oninput = () => {
      const valid = normalizeColor(hex.value)
      if (valid.startsWith('#')) picker.value = valid
    }
  }

  entry (color) {
    const entries = this.get('entries')
    const row = document.createElement('div')
    row.className = 'row'
    row.innerHTML = `<input type="color" aria-label="Edit color">
      <input class="hex" autocomplete="off" spellcheck="false" aria-label="Hex color">
      <button type="button" class="icon" title="Remove color" aria-label="Remove color">×</button>`
    const [picker, hex, remove] = row.children
    hex.value = color
    if (color !== 'none') picker.value = color
    this.linkPicker(picker, hex)
    remove.onclick = () => {
      row.remove()
      this.get('error').textContent = ''
      this.get('delete').textContent = 'Delete'
    }
    entries.append(row)
  }

  invalid (input, message) {
    this.get('error').textContent = message
    input.setAttribute('aria-invalid', 'true')
    input.focus()
  }

  addColor () {
    const get = this.get
    const input = get('hex')
    const color = normalizeColor(input.value || get('picker').value)
    if (!color) return this.invalid(input, 'Enter a hex color such as #137C76.')
    this.entry(color)
    input.value = ''
    get('entries').scrollTop = get('entries').scrollHeight
    get('error').textContent = ''
    get('delete').textContent = 'Delete'
    input.focus()
  }

  save () {
    const get = this.get
    const name = get('name').value.trim()
    if (!name) return this.invalid(get('name'), 'Enter a palette name.')
    if (this.palettes.some((p, i) => p.name.toLowerCase() === name.toLowerCase() && !(this.editing && i === this.active))) {
      return this.invalid(get('name'), 'Choose a different name. This one is in use.')
    }
    const colors = []
    const fields = [...get('entries').querySelectorAll('.hex')]
    if (get('hex').value.trim()) fields.push(get('hex'))
    for (const input of fields) {
      const color = normalizeColor(input.value)
      if (!color) return this.invalid(input, 'Enter a hex color such as #137C76.')
      colors.push(color)
    }
    if (!colors.length) return this.invalid(get('hex'), 'Add at least one color.')
    const items = this.palettes.slice()
    const index = this.editing ? this.active : items.length
    items[index] = { name, colors }
    this.commit(items, index, 'Palette saved')
  }

  exportPalette () {
    const link = document.createElement('a')
    const data = new Blob([JSON.stringify(this.current, null, 2)], { type: 'application/json' })
    link.href = URL.createObjectURL(data)
    link.download = this.current.name + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  async importPalette (input) {
    const file = input.files[0]
    if (!file) return
    input.value = ''
    let colors, name
    try {
      const data = JSON.parse(await file.text())
      name = data.name.trim()
      colors = data.colors.map(normalizeColor)
      if (!name || !colors.length || colors.includes('')) throw new Error()
    } catch {
      this.get('importError').textContent = 'Choose a palette JSON file with a name and valid hex colors.'
      return
    }
    const original = name
    let n = 2
    while (this.palettes.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      name = `${original} (${n++})`
    }
    const items = [...this.palettes, { name, colors }]
    this.commit(items, items.length - 1, 'Palette imported')
  }
}

customElements.define('se-palette', SEPalette)
