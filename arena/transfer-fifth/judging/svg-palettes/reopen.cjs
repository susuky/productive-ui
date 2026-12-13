// Targeted storage check on the unmodified SVG-Edit build.
const { strict: assert } = require('node:assert')
const path = require('node:path')
const { launch, screens, editor, editorContext, openEditorPage } = require('./editor.cjs')
const site = path.join(__dirname, '../build/dist/editor')
const errors = []
const records = []
async function record (run, label, prompt = run.storagePrompt) {
  const page = run.page
  const shape = page.locator('#svgcontent #mainsail')
  const fill = await shape.count() ? await shape.evaluate(el => getComputedStyle(el).fill) : null
  records.push({ label, url: page.url(), storagePrompt: prompt, mainsail: fill })
}
;(async () => {
  const browser = await launch()
  try {
    const a = await editorContext(browser, site, screens[0], errors)
    const first = await openEditorPage(a)
    await first.open(path.join(__dirname, '../public/samples/harbor.svg'), 'mainsail')
    await record(first, 'A: open harbor.svg')
    await first.page.reload()
    await record(first, 'A: reload', await first.ready())
    await first.page.close()
    assert.equal(a.pages().length, 0)
    const second = await openEditorPage(a)
    await record(second, 'A: new tab after closing only tab')
    await a.close()
    const fresh = await editor(browser, site, screens[0], errors)
    await record(fresh, 'B: fresh context')
    assert.deepEqual(records.map(row => row.storagePrompt), [true, false, false, true])
    const red = 'rgb(229, 93, 79)'
    assert.deepEqual(records.map(row => row.mainsail), [red, red, red, null])
    assert.deepEqual(errors, [])
  } finally {
    console.log(JSON.stringify({ records, errors }, null, 2))
    await browser.close()
  }
})().catch(e => { console.error(e); process.exitCode = 1 })
