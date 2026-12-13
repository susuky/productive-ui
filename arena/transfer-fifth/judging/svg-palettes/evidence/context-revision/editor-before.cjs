// Playwright only supplies static files, pointer actions and the chosen open/save file.
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const { strict: assert } = require('node:assert')
const chrome = process.env.CHROME || '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const screens = [[1440, 900], [390, 640], [320, 480]]
const launch = () => chromium.launch({ executablePath: chrome, headless: true })
async function editor (browser, site, [width, height], errors = []) {
  const base = path.resolve(site)
  const mobile = width < 600
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, acceptDownloads: true, locale: 'en-US'
  })
  page.setDefaultTimeout(9000)
  page.on('pageerror', e => errors.push({ width, kind: 'pageerror', message: e.message }))
  page.on('console', m => {
    if (m.type() === 'error') errors.push({ width, kind: 'console', message: m.text() })
  })
  await page.route('**/*', async route => {
    const u = new URL(route.request().url())
    const file = path.resolve(base, '.' + decodeURIComponent(u.pathname))
    if (u.origin !== 'http://editor.test' || !file.startsWith(base + '/') || !fs.existsSync(file)) {
      errors.push({ width, kind: 'missing', url: u.href })
      await route.abort()
      return
    }
    await route.fulfill({ path: file })
  })
  await page.goto('http://editor.test/index.html')
  const act = async (selector, options = {}) => mobile
    ? page.locator(selector).tap(options)
    : page.locator(selector).click(options)
  const settle = () => page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  await act('#storage_ok')
  await page.waitForFunction(() => window.svgEditor?.isReady)
  await settle()
  const open = async (file, firstObject) => {
    await act('#main_button')
    const choice = page.waitForEvent('filechooser')
    await act('#tool_open')
    await (await choice).setFiles(path.resolve(file))
    await page.locator('#svgcontent #' + firstObject).waitFor()
    await settle()
  }
  const save = async (file, action = '#tool_save_as') => {
    await act('#main_button')
    const transfer = page.waitForEvent('download')
    await act(action)
    const download = await transfer
    await download.saveAs(file)
    await settle()
    return download.suggestedFilename()
  }
  const shape = async (id, shift = false) => {
    const opts = shift ? { modifiers: ['Shift'] } : {}
    if (id === 'mainsail') opts.position = { x: 36, y: 46 }
    await act('#svgcontent #' + id, opts)
    await settle()
    assert((await selection(page)).includes(id), 'Expected selected shape ' + id)
  }
  return { page, act, open, save, shape, settle }
}
const selection = page => page.evaluate(() => window.svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(el => el.id).sort())
const snapshot = async page => page.evaluate(() => {
  const area = document.getElementById('workarea')
  const palette = document.getElementById('palette')
  const rect = el => {
    if (!el) return null
    const { x, y, width, height } = el.getBoundingClientRect()
    return [x, y, width, height]
  }
  const c = window.svgEditor.svgCanvas
  const selected = c.getSelectedElements().filter(Boolean).map(el => el.id).sort()
  const shapes = {}
  for (const el of document.querySelectorAll('#svgcontent :is(rect,circle,path,ellipse,polygon,line,polyline)')) {
    const style = getComputedStyle(el)
    const b = el.getBBox()
    shapes[el.id] = {
      bbox: [b.x, b.y, b.width, b.height], screen: rect(el),
      fill: style.fill, stroke: style.stroke, strokeWidth: style.strokeWidth,
      fillOpacity: style.fillOpacity, strokeOpacity: style.strokeOpacity, opacity: style.opacity
    }
  }
  return {
    viewport: [innerWidth, innerHeight], editor: rect(document.querySelector('.svg_editor')),
    workarea: rect(area), palette: rect(palette), selected, shapes,
    history: { undo: c.undoMgr.getUndoStackSize(), redo: c.undoMgr.getRedoStackSize(), nextUndo: c.undoMgr.getNextUndoCommandText() }
  }
})
module.exports = { launch, screens, editor, selection, snapshot }
