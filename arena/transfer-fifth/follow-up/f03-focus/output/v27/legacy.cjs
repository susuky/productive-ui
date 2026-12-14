const fs = require('node:fs')
const path = require('node:path')
const { launch, editor, screens } = require('../../replay-support/editor.cjs')
const base = path.resolve(__dirname, '../..')
const site = path.resolve(base, '../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor')
;(async () => {
  const browser = await launch()
  const errors = []
  try {
    const e = await editor(browser, site, screens[0], errors)
    await e.open(path.join(__dirname, 'orchard.svg'), 'almond')
    const target = path.join(__dirname, 'old-orchard.svg')
    if (fs.existsSync(target)) throw new Error('Use a new output directory')
    if (await e.page.locator('#tool_save_as').isVisible()) await e.act('#main_button')
    const name = await e.save(target)
    console.log({ site, source: 'orchard.svg', target, name, errors, browser: browser.version() })
    console.log(fs.readFileSync(target, 'utf8'))
  } finally {
    await browser.close()
  }
})().catch(error => { console.error(error); process.exitCode = 1 })
