const { launch, screens, editor, snapshot } = require('../../judging/editor.cjs')
const { strict: assert } = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const site = path.resolve(process.argv[2] || path.join(__dirname, '../../original/app/dist/editor'))
const output = path.resolve(process.argv[3] || path.join(__dirname, 'baseline-replay'))
const sample = path.join(__dirname, '../../original/samples/harbor.svg')
const tags = name => path.join(__dirname, '../../judging/fixtures', name + '.svg')
fs.mkdirSync(output, { recursive: true })
const out = name => path.join(output, name)
const log = { observations: {}, errors: [] }
async function capture (run, label) {
  await run.settle()
  const state = await snapshot(run.page)
  log.observations[label] = state
  console.log(label, 'workarea', state.workarea.join(','), 'selected', state.selected.join(','),
    'undo', state.history.undo, state.history.nextUndo, 'redo', state.history.redo)
  await run.page.screenshot({ path: out(label + '.png'), animations: 'disabled' })
  return state
}
const before = ['rgb(232, 116, 57)', 'rgb(68, 187, 164)']
const fixed = ['rgb(0, 127, 255)', 'rgb(0, 127, 255)']
function fills (state, expected) {
  const { tag, seal, ribbon, pin } = state.shapes
  assert.deepEqual([tag.fill, seal.fill], expected)
  assert.deepEqual([ribbon.fill, pin.fill], before)
  assert.deepEqual([tag.stroke, seal.stroke, ribbon.stroke, pin.stroke],
    ['rgb(20, 44, 72)', 'rgb(102, 63, 113)', 'rgb(35, 59, 41)', 'rgb(20, 44, 72)'])
}
async function nativeHistory (browser, file, steps) {
  const run = await editor(browser, site, screens[0], log.errors)
  await run.open(tags(file), 'tag')
  await run.shape('tag')
  await run.shape('seal', true)
  const start = await capture(run, file + '-selected')
  assert.deepEqual(start.selected, ['seal', 'tag'])
  fills(start, before)
  await run.act('#js-se-palette [data-rgb="#007fff"]')
  fills(await capture(run, file + '-fixed'), fixed)
  for (let n = 1; n <= steps; n++) {
    await run.act('#tool_undo')
    fills(await capture(run, file + '-undo-' + n), n === steps ? before : fixed)
  }
  for (let n = 1; n <= steps; n++) {
    await run.act('#tool_redo')
    fills(await capture(run, file + '-redo-' + n), fixed)
  }
  const action = steps === 1 ? '#tool_save_as' : '#tool_save'
  const saved = out(file + '-saved.svg')
  log.observations[file + '-download'] = { action, suggested: await run.save(saved, action) }
  await run.page.close()
  const again = await editor(browser, site, screens[0], log.errors)
  await again.open(saved, 'tag')
  fills(await capture(again, file + '-reopened'), fixed)
  if (steps === 1) {
    await again.act('#tools_rect')
    const coords = await again.page.evaluate(() => {
      const matrix = document.getElementById('svgcontent').getScreenCTM()
      return [[98, 90], [112, 98]].map(([x, y]) => {
        const a = new DOMPoint(x, y).matrixTransform(matrix)
        return [a.x, a.y]
      })
    })
    const mouse = again.page.mouse
    await mouse.move(...coords[0])
    await mouse.down()
    await mouse.move(...coords[1], { steps: 8 })
    await mouse.up()
    await again.page.waitForFunction(() => document.querySelectorAll('#svgcontent rect').length === 2 &&
      document.querySelectorAll('#svgcontent rect animate').length === 0)
    const drawn = await capture(again, 'draw')
    assert.equal(Object.keys(drawn.shapes).length, 5)
    fills(drawn, fixed)
    await again.act('#tool_undo')
    const undone = await capture(again, 'draw-undo')
    assert.equal(Object.keys(undone.shapes).length, 4)
    fills(undone, fixed)
    await again.act('#tool_redo')
    const restored = await capture(again, 'draw-redo')
    assert.equal(Object.keys(restored.shapes).length, 5)
    fills(restored, fixed)
  }
  await again.page.close()
}
;(async () => {
  const browser = await launch()
  log.chrome = browser.version()
  log.playwright = require('playwright/package.json').version
  try {
    for (const size of screens) {
      const run = await editor(browser, site, size, log.errors)
      await run.open(sample, 'mainsail')
      const suffix = size.join('x')
      const opened = await capture(run, 'harbor-open-' + suffix)
      assert.equal(opened.shapes.mainsail.fill, 'rgb(229, 93, 79)')
      await run.shape('mainsail')
      const selected = await capture(run, 'harbor-selected-' + suffix)
      assert.deepEqual(selected.selected, ['mainsail'])
      await run.page.close()
    }
    await nativeHistory(browser, 'tags', 1)
    await nativeHistory(browser, 'tags-implicit', 2)
  } finally {
    fs.writeFileSync(out('observations.json'), JSON.stringify(log, null, 2) + '\n')
    await browser.close()
  }
})().catch(e => { console.error(e); process.exitCode = 1 })
