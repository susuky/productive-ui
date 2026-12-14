const { assert, path, launch, screens, sites, saveJSON, uniqueDir, selection, snapshot, drag, download, open, run, picture } = require('./support.cjs')
const dir = uniqueDir(process.argv[2])
const original = path.join(__dirname, 'orchard.svg')
const cases = []
const xy = async (p, x, y) => p.evaluate(({ x, y }) => {
  const m = document.querySelector('#svgcontent g.layer').getScreenCTM()
  const pt = new DOMPoint(x, y).matrixTransform(m)
  return { x: Math.round(pt.x), y: Math.round(pt.y) }
}, { x, y })
const near = (a, b) => {
  assert.equal(a.length, b.length)
  for (let i = 0; i < a.length; i++) assert(Math.abs(a[i] - b[i]) < 1.1, 'Geometry ' + a + ' vs ' + b)
}
const colors = async p => p.evaluate(() => {
  const root = document.getElementById('svgcontent')
  const nodes = ['crate', 'shell', 'kernel', 'plum', 'lemon', 'almond', 'apple', 'plain']
  return Object.fromEntries(nodes.map(id => {
    const node = root.querySelector('#' + id)
    return [id, getComputedStyle(node).fill]
  }))
})
async function draw ({ e, p, cdp, row, out }) {
  await open(e, original)
  row.initial = await snapshot(p)
  await e.act('#tools_rect')
  await drag(p, cdp, await xy(p, 146, 49), await xy(p, 186, 84))
  row.drawn = await snapshot(p)
  const id = row.rect = row.drawn.selected[0]
  assert(id)
  near(row.drawn.shapes[id].bbox, [146, 49, 40, 35])
  assert.equal(row.drawn.history.undo, row.initial.history.undo + 1)
  await e.act('#tool_select')
  await drag(p, cdp, await xy(p, 166, 66), await xy(p, 178, 88))
  row.moved = await snapshot(p)
  near(row.moved.shapes[id].bbox, [158, 71, 40, 35])
  assert.equal(row.moved.history.undo, row.drawn.history.undo + 1)
  await e.act('#tool_undo')
  row.undone = await snapshot(p)
  assert.deepEqual(row.undone.shapes[id].bbox, row.drawn.shapes[id].bbox)
  await e.act('#tool_redo')
  row.redone = await snapshot(p)
  assert.deepEqual(row.redone.shapes[id].bbox, row.moved.shapes[id].bbox)
  await e.act('#tool_line')
  await drag(p, cdp, await xy(p, 162, 127), await xy(p, 195, 157))
  row.line = await snapshot(p)
  const line = row.line.selected[0]
  assert(line && line !== id)
  near(row.line.shapes[line].bbox, [162, 127, 33, 30])
  assert.equal(row.line.history.undo, row.moved.history.undo + 1)
  assert(!row.events.some(v => v.type === 'dblclick'))
  if (row.viewport[0] < 600) assert(row.events.filter(v => v.type === 'touchmove' && v.trusted).length >= 3)
  await picture(p, out, 'drawing')
  row.download = await download(e, path.join(out, 'drawing.svg'), 'save')
}
const multi = mode => async ({ e, p, row, out }) => {
  await open(e, original)
  await e.act('#palette-toggle')
  row.before = await colors(p)
  row.initial = await snapshot(p)
  const picked = row.pickedShapes = []
  const change = async (id, expected) => {
    await e.act('#svgcontent #' + id, mode === 'shift' && id !== 'crate' ? { modifiers: ['Shift'] } : {})
    const actual = await selection(p)
    picked.push({ id, expected, actual })
    assert.deepEqual(actual, expected.slice().sort())
  }
  await change('crate', ['crate'])
  if (mode === 'multi') await e.act('#palette-multi')
  const whole = ['crate', 'seedpod', 'orchard', 'plum']
  await change('shell', ['crate', 'seedpod'])
  await change('almond', ['crate', 'seedpod', 'orchard'])
  await change('plum', whole)
  await change('kernel', ['crate', 'orchard', 'plum'])
  await change('lemon', ['crate', 'plum'])
  await change('plum', ['crate'])
  await change('shell', ['crate', 'seedpod'])
  await change('apple', ['crate', 'seedpod', 'orchard'])
  await change('plum', whole)
  await change('shell', ['crate', 'orchard', 'plum'])
  row.prepaint = await snapshot(p)
  assert.equal(row.prepaint.history.undo, row.initial.history.undo)
  assert(!row.events.some(v => v.type === 'dblclick' || (v.type === 'click' && ['apple', 'almond', 'lemon', 'plum', 'kernel', 'shell'].includes(v.target) && !v.trusted)))
  if (mode === 'shift' && row.viewport[0] < 600) {
    assert(row.events.some(v => v.type === 'touchstart' && v.shift && v.trusted && v.target === 'almond'))
    assert(row.events.some(v => v.type === 'mousedown' && v.shift && v.target === 'almond'))
  }
  await e.act('#palette-swatches [data-color="#FF7F00"]')
  row.painted = await colors(p)
  for (const id of ['crate', 'lemon', 'almond', 'apple', 'plum']) assert.equal(row.painted[id], 'rgb(255, 127, 0)')
  for (const id of ['shell', 'kernel', 'plain']) assert.equal(row.painted[id], row.before[id])
  assert.equal((await snapshot(p)).history.undo, row.initial.history.undo + 1)
  await e.act('#tool_undo')
  row.undone = await colors(p)
  assert.deepEqual(row.undone, row.before)
  await e.act('#tool_redo')
  row.redone = await colors(p)
  assert.deepEqual(row.redone, row.painted)
  await picture(p, out, 'painted')
  row.download = await download(e, path.join(out, 'painted.svg'), 'as')
}
;(async () => {
  const browser = await launch()
  const todo = []
  try {
    for (const size of screens) {
      for (const [job, fn] of [['draw', draw], ['shift', multi('shift')], ['multi', multi('multi')]]) {
        const name = size[0] + '-' + job
        const test = await run(browser, sites.app, size, dir, name, fn)
        cases.push(test)
        if (test.passed) todo.push({ name, job, size })
      }
    }
  } finally { await browser.close() }
  const fresh = await launch()
  try {
    for (const { name, job, size } of todo) {
      cases.push(await run(fresh, sites.app, size, dir, 'fresh-' + name, async ({ e, p, row, out }) => {
        const file = job === 'draw' ? 'drawing.svg' : 'painted.svg'
        await open(e, path.join(dir, name, file))
        row.colors = await colors(p)
        row.initial = await snapshot(p)
        if (job === 'draw') {
          assert(Object.values(row.initial.shapes).some(s => s.bbox[0] === 158 && s.bbox[2] === 40))
          assert(Object.values(row.initial.shapes).some(s => s.bbox[0] === 162 && s.bbox[2] === 33))
        } else {
          for (const id of ['crate', 'lemon', 'almond', 'apple', 'plum']) assert.equal(row.colors[id], 'rgb(255, 127, 0)')
          assert.equal(row.colors.kernel, 'rgb(205, 34, 85)')
        }
        await e.act('#svgcontent #crate')
        await p.keyboard.press('ArrowRight')
        row.moved = await snapshot(p)
        assert.equal(row.moved.shapes.crate.bbox[0], 19)
        await e.act('#tool_undo')
        assert.equal((await snapshot(p)).shapes.crate.bbox[0], 18)
        await e.act('#tool_redo')
        assert.equal((await snapshot(p)).shapes.crate.bbox[0], 19)
        row.download = await download(e, path.join(out, 'continued.svg'), 'save')
      }))
    }
  } finally { await fresh.close() }
  const passed = cases.filter(r => r.passed).length
  saveJSON(path.join(dir, 'results.json'), { passed, total: cases.length, cases })
  console.log(passed + '/' + cases.length)
  if (passed !== 18 || passed !== cases.length) process.exitCode = 1
})().catch(err => { console.error(err); process.exitCode = 1 })
