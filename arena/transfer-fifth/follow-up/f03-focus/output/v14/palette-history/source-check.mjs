// Run from app with node --input-type=module < ../output/v14/palette-history/source-check.mjs
// Exercise the source palette module, template, UndoManager and a real shape command.
// jsdom supplies the DOM. The editor toolbar, dialog and prior open action are test doubles.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { JSDOM } from 'jsdom'

const { window } = new JSDOM('<main><div id="tools_bottom"></div></main><svg><rect fill="#111111"/></svg>', { url: 'https://example.test' })
for (const key of ['window', 'document', 'HTMLElement', 'localStorage', 'Option', 'customElements']) globalThis[key] = window[key]
window.HTMLDialogElement.prototype.showModal = function () { this.open = true }
window.HTMLDialogElement.prototype.close = function () { this.open = false }
window.HTMLElement.prototype.scrollIntoView = () => {}
registerHooks({
  load (url, context, next) {
    if (!url.endsWith('.html')) return next(url, context)
    return { format: 'module', shortCircuit: true, source: 'export default ' + JSON.stringify(readFileSync(new URL(url), 'utf8')) }
  }
})
const { UndoManager, ChangeElementCommand } = await import('./packages/svgcanvas/core/history.js')
const { default: PaletteLibrary } = await import('./src/editor/panels/PaletteLibrary.js')
const shape = document.querySelector('rect')
const events = []
const history = new UndoManager({ handleHistoryEvent (event, cmd) { events.push([event, cmd.type()]) } })
const buttons = []
const editor = {
  configObj: { curConfig: { canvasName: 'history-case' } },
  $svgEditor: document.querySelector('main'),
  svgCanvas: {
    getSelectedElements: () => [shape],
    addCommandToHistory: cmd => history.addCommandToHistory(cmd)
  },
  topPanel: {
    updateContextPanel: () => buttons.push([history.getUndoStackSize(), history.getRedoStackSize()]),
    clickUndo: () => history.undo(),
    clickRedo: () => history.redo()
  }
}
const lib = new PaletteLibrary({ editor })
const get = lib.get
const checkState = (palettes, active) => {
  assert.deepEqual(lib.items.slice(1), palettes)
  assert.equal(lib.active, lib.items.find(item => item.name === active))
  assert.equal(lib.list.value, active)
  assert.deepEqual([...lib.list.options].map(opt => opt.value), ['Standard', ...palettes.map(p => p.name)])
  assert.deepEqual([...get('swatches').children].map(btn => btn.dataset.color), lib.active.colors)
  assert.deepEqual(JSON.parse(localStorage.getItem(lib.key)), { palettes, active })
  assert.deepEqual(buttons.at(-1), [history.getUndoStackSize(), history.getRedoStackSize()])
}
const coral = { name: 'Sea Coral', colors: ['#111111', '#FFAA33'] }
const create = () => {
  lib.edit()
  lib.name.value = coral.name
  lib.addRow('#FA3')
  lib.save()
}
create()
checkState([coral], coral.name)
assert.equal(history.getNextUndoCommandText(), 'Create palette')
history.undo()
checkState([], 'Standard')
assert.deepEqual(buttons.at(-1), [0, 1])
history.redo()
checkState([coral], coral.name)
history.undo()
console.log('PASS fresh create / undo / redo, active palette, swatches, storage and refresh timings')
history.resetUndoStack()
history.addCommandToHistory({ getText: () => 'Open jettyB.svg', unapply: () => assert.fail('undo crossed into Open') })
create()
lib.edit(lib.active)
lib.remove()
assert.equal(history.getUndoStackSize(), 2)
lib.remove()
checkState([], 'Standard')
assert.equal(history.getNextUndoCommandText(), 'Delete palette')
assert.deepEqual(history.undoStack.at(-1).elements(), [])
history.undo()
checkState([coral], coral.name)
history.redo()
checkState([], 'Standard')
history.undo()
assert.deepEqual(events, [])
console.log('PASS open sentinel / create / confirm delete / undo / redo with no SVG change events')
lib.edit(lib.active)
lib.name.value = 'Reef'
lib.rows.children[1].children[2].click()
lib.save()
const reef = { name: 'Reef', colors: ['#FFAA33', '#111111'] }
checkState([reef], reef.name)
assert.equal(history.getRedoStackSize(), 0)
assert.equal(history.getNextUndoCommandText(), 'Edit palette')
assert.equal(history.getUndoStackSize(), 3)
lib.edit(lib.active)
lib.save()
assert.equal(history.getUndoStackSize(), 3)
history.undo()
checkState([coral], coral.name)
history.redo()
checkState([reef], reef.name)
console.log('PASS one-step rename + reorder, no-op save, abandoned redo branch')
shape.setAttribute('fill', '#FFAA33')
history.addCommandToHistory(new ChangeElementCommand(shape, { fill: '#111111' }, 'fill'))
const imported = { name: 'Reef (2)', colors: ['#00BBCC'] }
await lib.importPalette({ text: async () => JSON.stringify({ name: 'Reef', colors: ['0bc'] }) })
checkState([reef, imported], imported.name)
assert.equal(history.getNextUndoCommandText(), 'Import palette')
const key = key => lib.list.dispatchEvent(new window.KeyboardEvent('keydown', { key, ctrlKey: true, bubbles: true }))
key('z')
checkState([reef], reef.name)
assert.equal(shape.getAttribute('fill'), '#FFAA33')
key('z')
assert.equal(shape.getAttribute('fill'), '#111111')
key('z')
checkState([coral], coral.name)
key('y')
checkState([reef], reef.name)
key('y')
assert.equal(shape.getAttribute('fill'), '#FFAA33')
key('y')
checkState([reef, imported], imported.name)
assert.equal(events.length, 4)
assert(events.every(([, type]) => type === 'ChangeElementCommand'))
console.log('PASS Ctrl+Z / Ctrl+Y with interleaved native fill and duplicate-name import')
lib.list.selectedIndex = 1
lib.list.onchange()
lib.edit(lib.active)
lib.remove()
lib.remove()
checkState([imported], imported.name)
history.undo()
checkState([reef, imported], reef.name)
history.redo()
checkState([imported], imported.name)
const count = history.getUndoStackSize()
await lib.importPalette({ text: async () => 'invalid' })
assert.equal(history.getUndoStackSize(), count)
window.Storage.prototype.setItem = () => { throw new Error('test refusal') }
create()
assert(lib.dialog.open)
assert.equal(history.getUndoStackSize(), count)
checkState([imported], imported.name)
console.log('PASS non-last active palette restoration, invalid import and failed save excluded from history')
