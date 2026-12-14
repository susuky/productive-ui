const { assert, path, launch, screens, sites, saveJSON, uniqueDir, state, glyph, repeat, download, open, run, picture } = require('./support.cjs')
const dir = uniqueDir(process.argv[2])
const cases = []
const line = 'almond'
const jobs = [
  ['as', 'Control+z', 'Control+y'],
  ['save', 'Meta+z', 'Meta+Shift+z'],
  ['as', 'Meta+z', 'Meta+y'],
  ['save', 'Control+z', 'Control+Shift+z'],
  ['as', 'Control+z', 'Control+y']
]
;(async () => {
  const browser = await launch()
  const freshCases = []
  try {
    for (const size of screens) {
      const test = await run(browser, sites.app, size, dir, String(size[0]), async ({ e, p, cdp, row, out }) => {
        await open(e, path.join(__dirname, 'old-orchard.svg'))
        await e.act('#tool_text')
        row.pt = await glyph(p, line, 9, 0.36)
        await repeat(p, cdp, row.pt, size[0] === 1440 ? 'mouse' : 'touch')
        row.picked = await state(p, line)
        assert.equal(row.picked.selected, 'quince')
        row.steps = []
        for (const [i, [action, undo, redo]] of jobs.entries()) {
          const step = { i, action, undo, redo }
          row.steps.push(step)
          step.before = await state(p, line)
          await p.keyboard.type('ABCDE'[i])
          step.typed = await state(p, line)
          const expected = 'silver ' + 'ABCDE'.slice(0, i + 1)
          assert.equal(step.typed.line, expected)
          assert.equal(step.typed.undo, step.before.undo + 1)
          step.download = await download(e, path.join(out, 'edit-' + i + '.svg'), action)
          await p.keyboard.press(undo)
          step.undone = await state(p, line)
          await p.keyboard.press(redo)
          step.redone = await state(p, line)
          assert.equal(step.download.name, 'old-orchard.svg')
          assert.equal(step.undone.line, step.before.line)
          assert.deepEqual(step.undone.range, step.before.range)
          assert.equal(step.undone.undo, step.before.undo)
          assert.deepEqual(step.redone.range, step.typed.range)
          assert.equal(step.redone.line, expected)
          assert.equal(step.redone.active, 'text')
        }
        await picture(p, out, 'five')
      })
      cases.push(test)
      if (test.passed) freshCases.push(size)
    }
  } finally { await browser.close() }
  const fresh = await launch()
  try {
    for (const size of freshCases) {
      cases.push(await run(fresh, sites.app, size, dir, 'fresh-' + size[0], async ({ e, p, row, out }) => {
        await open(e, path.join(dir, String(size[0]), 'edit-4.svg'))
        row.reopened = await state(p, line)
        assert.equal(row.reopened.line, 'silver ABCDE')
        await e.act('#tool_text')
        const pt = row.pt = await glyph(p, line, 11, 0.78)
        if (size[0] === 1440) await p.mouse.click(pt.x, pt.y)
        else await p.touchscreen.tap(pt.x, pt.y)
        await p.keyboard.type('F')
        row.typed = await state(p, line)
        assert.equal(row.typed.line, 'silver ABCDEF')
        row.download = await download(e, path.join(out, 'continued.svg'), 'save')
        assert.equal(row.download.name, 'edit-4.svg')
      }))
    }
  } finally { await fresh.close() }
  const passed = cases.filter(r => r.passed).length
  saveJSON(path.join(dir, 'results.json'), { passed, total: cases.length, cases })
  console.log(passed + '/' + cases.length)
  if (passed !== 6 || passed !== cases.length) process.exitCode = 1
})().catch(err => { console.error(err); process.exitCode = 1 })
