const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { launch, editor, screens, selection, snapshot } = require('../../replay-support/editor.cjs')
const base = path.resolve(__dirname, '../..')
const sites = { v27: path.join(base, '../../../../../docs/arena/candidates/fifth-f03-corrected'), app: path.join(base, 'app/dist/editor') }
const saveJSON = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
const uniqueDir = name => {
  const dir = path.join(__dirname, name)
  fs.mkdirSync(dir, { recursive: false })
  return dir
}
const trace = async (p, events) => {
  p.on('console', m => { if (m.text().startsWith('touch27:')) events.push(JSON.parse(m.text().slice(8))) })
  await p.evaluate(() => {
    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mousemove', 'mouseup', 'click', 'dblclick', 'keydown', 'beforeinput', 'input', 'focusin', 'focusout']) {
      window.addEventListener(type, ev => {
        const input = document.getElementById('text')
        const pt = ev.changedTouches?.[0] ?? ev
        const entry = {
          t: ev.timeStamp, type, trusted: ev.isTrusted, detail: ev.detail,
          target: ev.target.id || ev.target.localName, active: document.activeElement.id,
          x: pt.clientX, y: pt.clientY, shift: ev.shiftKey, key: ev.key, data: ev.data,
          inputType: ev.inputType, range: [input.selectionStart, input.selectionEnd, input.selectionDirection],
          selected: input.value.slice(input.selectionStart, input.selectionEnd),
          mode: window.svgEditor.svgCanvas.getMode()
        }
        console.debug('touch27:' + JSON.stringify(entry))
      }, true)
    }
  })
}
const state = async (p, id) => p.evaluate(id => {
  const canvas = window.svgEditor.svgCanvas
  const el = document.querySelector('#svgcontent #' + id)
  const t = el.closest('text')
  const input = document.getElementById('text')
  const path = document.getElementById('text_selectblock')
  const rect = el => {
    if (!el) return null
    const { x, y, width, height } = el.getBoundingClientRect()
    return [x, y, width, height]
  }
  return {
    mode: canvas.getMode(), active: document.activeElement.id, value: input.value,
    range: [input.selectionStart, input.selectionEnd, input.selectionDirection],
    selected: input.value.slice(input.selectionStart, input.selectionEnd),
    line: el.textContent, raw: t.textContent, xml: t.outerHTML,
    spans: [...t.children].map(x => [x.id, x.textContent, x.getAttribute('x'), x.getAttribute('y'), x.getAttribute('dy'), x.getAttribute('fill')]),
    glyphsSelected: (path?.getAttribute('d')?.match(/M/g) || []).length,
    highlight: rect(path), cursor: rect(document.getElementById('text_cursor')),
    undo: canvas.undoMgr.getUndoStackSize(), redo: canvas.undoMgr.getRedoStackSize()
  }
}, id)
const glyph = async (p, id, index, fraction = 0.35) => p.evaluate(({ id, index, fraction }) => {
  const node = document.querySelector('#svgcontent #' + id)
  const m = node.getScreenCTM()
  const r = node.getExtentOfChar(index)
  const a = node.getStartPositionOfChar(index)
  const b = node.getEndPositionOfChar(index)
  const c = new DOMPoint(a.x + (b.x - a.x) * fraction, r.y + r.height / 2).matrixTransform(m)
  const tl = new DOMPoint(a.x, r.y).matrixTransform(m)
  const br = new DOMPoint(b.x, r.y + r.height).matrixTransform(m)
  const x = Math.round(c.x)
  const y = Math.round(c.y)
  return { id, index, fraction, char: node.textContent[index], x, y, hit: document.elementFromPoint(x, y)?.id, rect: [tl.x, tl.y, br.x - tl.x, br.y - tl.y] }
}, { id, index, fraction })
const tap = async (p, pt) => p.viewportSize().width < 600 ? p.touchscreen.tap(pt.x, pt.y) : p.mouse.click(pt.x, pt.y)
const repeat = async (p, cdp, pt, kind, count = 2) => {
  const { x, y } = pt
  if (kind === 'mouse') return p.mouse.click(x, y, { clickCount: count })
  if (kind === 'cdp') return cdp.send('Input.synthesizeTapGesture', { x, y, tapCount: count, gestureSourceType: 'touch' })
  for (let i = 0; i < count; i++) await p.touchscreen.tap(x, y)
}
async function drag (p, cdp, a, b) {
  if (p.viewportSize().width > 600) {
    await p.mouse.move(a.x, a.y)
    await p.mouse.down()
    await p.mouse.move(b.x, b.y, { steps: 6 })
    return p.mouse.up()
  }
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }]
  })
  await touch('touchStart', a.x, a.y)
  for (let i = 1; i <= 6; i++) await touch('touchMove', a.x + (b.x - a.x) * i / 6, a.y + (b.y - a.y) * i / 6)
  await touch('touchEnd')
}
const download = async (e, file, action) => {
  await e.page.locator('#tool_save').waitFor({ state: 'hidden' })
  await e.act('#main_button')
  const command = action === 'save' ? '#tool_save' : '#tool_save_as'
  await e.page.locator(command).waitFor({ state: 'visible' })
  const [d] = await Promise.all([e.page.waitForEvent('download'), e.act(command)])
  await d.saveAs(file)
  return { file: path.basename(file), name: d.suggestedFilename(), action }
}
const open = async (e, file) => {
  await e.open(file, 'almond')
  if (await e.page.locator('#tool_save_as').isVisible()) await e.page.keyboard.press('Escape')
  await e.page.locator('#tool_open').waitFor({ state: 'hidden' })
  await e.page.waitForFunction(() => {
    const menu = document.getElementById('main_button').shadowRoot.querySelector('#MenuButton')
    return menu.closeFinished && menu.shadowRoot.querySelector('#popup').closeFinished
  })
}
const enter = async (e, id) => {
  await e.act('#tool_text')
  await e.act('#svgcontent #' + id)
  const s = await state(e.page, id)
  assert.equal(s.mode, 'textedit')
  assert.equal(s.active, 'text')
  return s
}
const picture = (p, out, name) => p.screenshot({ path: path.join(out, name + '.png'), caret: 'initial' })
const run = async (browser, site, size, dir, name, test) => {
  const out = path.join(dir, name)
  fs.mkdirSync(out)
  const row = { name, viewport: size, browser: browser.version(), site, started: new Date().toISOString(), errors: [], events: [] }
  const e = await editor(browser, site, size, row.errors)
  const p = e.page
  const cdp = await p.context().newCDPSession(p)
  try {
    await trace(p, row.events)
    assert.deepEqual(await p.evaluate(() => [innerWidth, innerHeight]), size)
    await test({ e, p, cdp, row, out })
    assert.deepEqual(row.errors, [])
    row.passed = true
  } catch (err) {
    row.error = String(err.stack || err)
    row.passed = false
    await picture(p, out, 'error').catch(() => {})
  } finally {
    row.finished = new Date().toISOString()
    saveJSON(path.join(out, 'trace.json'), row)
    await p.context().close()
  }
  console.log(name, row.passed, row.picked?.selected, row.typed?.line, row.error?.split('\n').slice(0, 7).join(' ') || '')
  return { name, passed: row.passed, errors: row.errors, error: row.error }
}
module.exports = { fs, path, assert, launch, editor, screens, selection, snapshot, sites, saveJSON, uniqueDir, state, glyph, tap, repeat, drag, download, open, enter, picture, run }
