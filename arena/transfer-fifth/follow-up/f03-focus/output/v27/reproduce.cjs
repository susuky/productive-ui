const { assert, path, launch, screens, sites, saveJSON, uniqueDir, state, glyph, repeat, open, enter, run, picture } = require('./support.cjs')
const [site, folder] = process.argv.slice(2)
const dir = uniqueDir(folder)
;(async () => {
  const browser = await launch()
  const cases = []
  try {
    for (const size of screens) {
      const methods = size[0] === 1440 ? ['mouse'] : ['touch', 'cdp', 'mouse']
      for (const kind of methods) {
        const id = kind === 'cdp' ? 'apple' : 'almond'
        const word = kind === 'cdp' ? 'winter' : 'quince'
        const name = size[0] + '-' + kind
        cases.push(await run(browser, sites[site], size, dir, name, async ({ e, p, cdp, row, out }) => {
          await open(e, path.join(__dirname, 'old-orchard.svg'))
          row.entered = await enter(e, id)
          const pos = row.entered.line.indexOf(word)
          row.point = await glyph(p, id, pos + (kind === 'cdp' ? 1 : 3), 0.68)
          assert.equal(row.point.hit, id)
          const n = row.events.length
          await repeat(p, cdp, row.point, kind)
          row.picked = await state(p, id)
          await p.keyboard.type('X')
          row.typed = await state(p, id)
          await p.keyboard.press('Control+z')
          row.undone = await state(p, id)
          await p.keyboard.press('Control+y')
          row.redone = await state(p, id)
          row.expected = row.entered.line.replace(word, 'X')
          await picture(p, out, 'after-redo')
          const events = row.events.slice(n)
          if (kind !== 'mouse') assert.equal(events.filter(v => v.type === 'touchend' && v.trusted).length, 2)
          assert.equal(row.picked.selected, word)
          assert.equal(row.picked.glyphsSelected, word.length)
          assert.equal(row.typed.line, row.expected)
          assert.equal(row.typed.undo, row.entered.undo + 1)
          assert.equal(row.undone.line, row.entered.line)
          assert.deepEqual(row.undone.range, row.picked.range)
          assert.equal(row.redone.line, row.expected)
          assert.deepEqual(row.redone.range, row.typed.range)
        }))
      }
    }
  } finally { await browser.close() }
  const passed = cases.filter(r => r.passed).length
  saveJSON(path.join(dir, 'results.json'), { site, passed, total: cases.length, cases })
  console.log(passed + '/' + cases.length)
  if (passed !== cases.length) process.exitCode = 1
})().catch(err => { console.error(err); process.exitCode = 1 })
