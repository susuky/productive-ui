const { assert, path, launch, screens, sites, saveJSON, uniqueDir, state, glyph, repeat, download, open, enter, run, picture } = require('./support.cjs')
const dir = uniqueDir(process.argv[2])
const original = path.join(__dirname, 'orchard.svg')
const legacy = path.join(__dirname, 'old-orchard.svg')
const actions = [
  { id: 'almond', word: 'quince', pick: 2, fraction: 0.4, letter: 'V', action: 'save', modifier: 'Control', redo: '+y' },
  { id: 'apple', word: 'gala', pick: 3, fraction: 0.8, letter: 'T', action: 'as', modifier: 'Meta', redo: '+Shift+z' }
]
const runCase = async (browser, size, id, test) => run(browser, sites.app, size, dir, size[0] + '-' + id, test)
const near = (a, b) => assert(Math.abs(a - b) <= 1.25, 'Geometry ' + a + ' vs ' + b)
const text = (state, expected) => {
  assert.equal(state.line, expected)
  assert.equal(state.value, state.raw.replace(/[\r\n]/g, ''))
  assert.equal(state.mode, 'textedit')
  assert.equal(state.active, 'text')
}
const savedRange = (a, b) => {
  text(a, b.line)
  assert.deepEqual(a.range, b.range)
  assert.deepEqual(a.spans, b.spans)
  assert.equal(a.undo, b.undo)
}
const cases = []
;(async () => {
  for (const size of screens) {
    const browser = await launch()
    const todo = []
    try {
      const seed = size[0] + '-seed'
      cases.push(await runCase(browser, size, 'seed', async ({ e, row, out }) => {
        await open(e, original)
        await e.shape('crate')
        row.download = await download(e, path.join(out, 'source.svg'), 'as')
        assert.equal(row.download.name, 'orchard.svg')
      }))
      const sources = { compact: original, legacy, native: path.join(dir, seed, 'source.svg') }
      for (const [source, file] of Object.entries(sources)) {
        for (const action of actions) {
          const { id, word, pick, fraction, letter, modifier, redo } = action
          const name = source + '-' + id
          const test = await runCase(browser, size, name, async ({ e, p, cdp, row, out }) => {
            row.source = source
            row.action = action
            row.method = size[0] === 1440 ? 'mouse' : source === 'legacy' ? 'cdp' : source === 'native' ? 'locator' : 'touch'
            await open(e, file)
            const entered = source !== 'legacy'
            if (entered) await enter(e, 'lemon')
            else await e.act('#tool_text')
            row.before = await state(p, id)
            const pos = row.before.line.indexOf(word)
            const point = row.point = await glyph(p, id, pos + pick, fraction)
            const left = await glyph(p, id, pos)
            const right = await glyph(p, id, pos + word.length - 1)
            assert.equal(point.hit, id)
            const n = row.events.length
            if (row.method === 'locator') {
              const loc = p.locator('#svgcontent #' + id)
              const box = await loc.boundingBox()
              const position = { x: point.x - box.x, y: point.y - box.y }
              await loc.tap({ position })
              await loc.tap({ position })
            } else await repeat(p, cdp, point, row.method)
            row.picked = await state(p, id)
            await p.keyboard.type(letter)
            row.typed = await state(p, id)
            await p.keyboard.press(modifier + '+z')
            row.undone = await state(p, id)
            await picture(p, out, 'word-restored')
            await p.keyboard.press(modifier + redo)
            row.redone = await state(p, id)
            const expected = row.before.line.replace(word, letter)
            const tapEvents = row.events.slice(n)
            row.expected = expected
            assert.equal(row.picked.selected, word)
            assert.equal(row.picked.glyphsSelected, word.length)
            assert.equal(row.picked.undo, row.before.undo)
            near(row.picked.highlight[0], left.rect[0])
            near(row.picked.highlight[1], left.rect[1])
            near(row.picked.highlight[2], right.rect[0] + right.rect[2] - left.rect[0])
            near(row.picked.highlight[3], left.rect[3])
            assert.equal(tapEvents.filter(v => v.type === 'dblclick' && v.detail === 2).length, 1)
            if (size[0] < 600) assert.equal(tapEvents.filter(v => v.type === 'touchend' && v.trusted).length, 2)
            assert(tapEvents.some(v => v.type === 'beforeinput' && v.trusted && v.selected === word))
            text(row.typed, expected)
            assert.equal(row.typed.undo, row.before.undo + 1)
            savedRange(row.undone, row.picked)
            savedRange(row.redone, row.typed)
            row.downloads = [await download(e, path.join(out, 'first.svg'), action.action)]
            row.saved = await state(p, id)
            await p.keyboard.press(modifier + '+z')
            row.undoAfterSave = await state(p, id)
            await p.keyboard.press(modifier + redo)
            row.redoAfterSave = await state(p, id)
            await p.keyboard.type('oa')
            row.continued = await state(p, id)
            savedRange(row.saved, row.typed)
            savedRange(row.undoAfterSave, row.picked)
            savedRange(row.redoAfterSave, row.typed)
            text(row.continued, expected + 'oa')
            assert.equal(row.downloads[0].name, path.basename(file))
            row.downloads.push(await download(e, path.join(out, 'continued.svg'), action.action === 'save' ? 'as' : 'save'))
            assert.equal(row.downloads[1].name, path.basename(file))
            todo.push({ name, action, file: path.join(out, 'continued.svg'), expected: expected + 'oa' })
          })
          cases.push(test)
        }
      }
    } finally { await browser.close() }

    const fresh = await launch()
    try {
      for (const item of todo) {
        const { id } = item.action
        cases.push(await runCase(fresh, size, 'fresh-' + item.name, async ({ e, p, cdp, row, out }) => {
          row.file = item.file
          row.action = item.action
          await open(e, item.file)
          row.reopened = await state(p, id)
          assert.equal(row.reopened.line, item.expected)
          await enter(e, id)
          row.point = await glyph(p, 'lemon', 8, 0.25)
          await repeat(p, cdp, row.point, size[0] === 1440 ? 'mouse' : 'touch')
          row.picked = await state(p, 'lemon')
          await p.keyboard.type('B')
          row.typed = await state(p, 'lemon')
          await p.keyboard.press('Control+z')
          row.undone = await state(p, 'lemon')
          await p.keyboard.press('Control+Shift+z')
          row.redone = await state(p, 'lemon')
          assert.equal(row.picked.selected, 'citrus')
          text(row.typed, 'plump B')
          savedRange(row.undone, row.picked)
          savedRange(row.redone, row.typed)
          assert.equal((await state(p, id)).line, item.expected)
          await picture(p, out, 'reopened-edit')
          row.download = await download(e, path.join(out, 'fresh.svg'), 'as')
          assert.equal(row.download.name, 'continued.svg')
        }))
      }
    } finally { await fresh.close() }
  }
  const passed = cases.filter(r => r.passed).length
  saveJSON(path.join(dir, 'results.json'), { passed, total: cases.length, cases })
  console.log(passed + '/' + cases.length)
  if (passed !== cases.length || passed !== 39) process.exitCode = 1
})().catch(err => { console.error(err); process.exitCode = 1 })
