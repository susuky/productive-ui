const { launch, screens, editor, snapshot } = require('./editor.cjs')
const { strict: assert } = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const [, , site, output] = process.argv
if (!site || !output) throw new Error('Usage: node matched.cjs <dist/editor> <output>')
const sample = path.join(__dirname, '../public/samples/harbor.svg')
fs.mkdirSync(output, { recursive: true })
const log = { observations: {}, errors: [] }
;(async () => {
  const browser = await launch()
  try {
    for (const size of screens) {
      const run = await editor(browser, site, size, log.errors)
      await run.open(sample, 'mainsail')
      for (const state of ['open', 'selected']) {
        if (state === 'selected') await run.shape('mainsail')
        const key = 'harbor-' + state + '-' + size.join('x')
        const record = await snapshot(run.page)
        assert.deepEqual(record.selected, state === 'selected' ? ['mainsail'] : [])
        assert.equal(record.shapes.mainsail.fill, 'rgb(229, 93, 79)')
        log.observations[key] = record
        await run.page.screenshot({ path: path.join(output, key + '.png'), animations: 'disabled' })
        console.log(key, record.workarea, record.shapes.mainsail.screen)
      }
      await run.page.close()
    }
  } finally {
    fs.writeFileSync(path.join(output, 'matched.json'), JSON.stringify(log, null, 2) + '\n')
    await browser.close()
  }
})().catch(e => { console.error(e); process.exitCode = 1 })
