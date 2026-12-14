const { assert, path, launch, screens, sites, saveJSON, uniqueDir, download, open, run } = require('./support.cjs')
const dir = uniqueDir(process.argv[2])
const versions = process.argv.slice(3)
const source = path.join(__dirname, 'orchard.svg')
const cases = []
;(async () => {
  const browser = await launch()
  try {
    for (let i = 1; i <= 4; i++) for (const site of versions) {
      const name = site + '-' + i
      const result = await run(browser, sites[site], screens[0], dir, name, async ({ e, p, row, out }) => {
        row.menu = []
        p.on('console', m => { if (m.text().startsWith('menu27:')) row.menu.push(JSON.parse(m.text().slice(7))) })
        await p.evaluate(() => {
          const m = document.getElementById('main_button').shadowRoot.querySelector('#MenuButton')
          const popup = m.shadowRoot.querySelector('#popup')
          function log (kind, ev) {
            const target = ev?.composedPath()[0]
            console.debug('menu27:' + JSON.stringify({
              t: performance.now(), kind, target: target?.id || target?.nodeName, focus: document.activeElement.id,
              related: ev?.relatedTarget?.id, expanded: m.opened, closed: m.closeFinished, popup: popup.opened,
              popupClosed: popup.closeFinished, closing: popup.closeResult, reason: m.closeResult,
              stack: kind === 'blur' ? new Error().stack : undefined
            }))
          }
          for (const type of ['mousedown', 'mouseup', 'focus', 'blur', 'scroll', 'keydown', 'keyup', 'change', 'click']) {
            window.addEventListener(type, ev => log(type, ev), true)
          }
          for (const el of [m, popup]) {
            for (const type of ['close', 'open', 'openedchange', 'transitionend']) {
              el.addEventListener(type, ev => log(el.id + '.' + type, ev))
            }
            new MutationObserver(() => log(el.id + '.opened')).observe(el, { attributes: true, attributeFilter: ['opened'] })
          }
        })
        await e.open(source, 'almond')
        await p.keyboard.press('Escape')
        p.setDefaultTimeout(1600)
        row.download = await download(e, path.join(out, 'immediate.svg'), 'as')
        assert.equal(row.download.name, 'orchard.svg')
      })
      cases.push(result)
    }
  } finally { await browser.close() }
  const passed = cases.filter(r => r.passed).length
  saveJSON(path.join(dir, 'results.json'), { passed, total: cases.length, cases })
  console.log(passed + '/' + cases.length)
  if (passed !== cases.length) process.exitCode = 1
})().catch(err => { console.error(err); process.exitCode = 1 })
