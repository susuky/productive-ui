// Run only against the supplied starting log. No candidate selectors.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const input = pathToFileURL(path.resolve(__dirname, '../inputs/meter/baseline/index.html')).href
const fixture = name => path.resolve(__dirname, 'meter', name + '.json')
const output = name => path.resolve(__dirname, 'evidence', name)
const read = name => JSON.parse(fs.readFileSync(output(name), 'utf8'))
const errors = []
const results = []
const checks = [ [1440,900], [390,640], [320,480] ]

async function useBrowser(browser, width, height) {
  const context = await browser.newContext({
    viewport: { width, height }, locale:'en-US', timezoneId: 'Asia/Taipei',
    hasTouch: width < 500, isMobile: width < 500, deviceScaleFactor: 1,
    offline: true, acceptDownloads: true
  })
  const page = await context.newPage()
  page.setDefaultTimeout(3600)
  page.on('pageerror', err => errors.push(err.message))
  page.on('request', req => { if (/^https?:/.test(req.url())) errors.push(req.url()) })
  await page.goto(input)
  const q = s => page.locator(s)
  const button = name => page.getByRole('button', { name, exact:true })
  const click = async name => {
    const item = button(name)
    if (width < 500) await item.tap()
    else await item.click()
  }
  const save = async (buttonName, saveAs) => {
    const pending = page.waitForEvent('download')
    await click(buttonName)
    const download = await pending
    await download.saveAs(output(saveAs))
    return download.suggestedFilename()
  }
  const load = async (file, action = 'Replace') => {
    const pending = page.waitForEvent('filechooser')
    await click('Open JSON')
    await (await pending).setFiles(file)
    if (action) {
      await click(action)
      await q('#replace').waitFor({state:'hidden'})
      if (action === 'Replace') await page.getByText('Log opened.').waitFor()
    } else await page.getByText(/Could not open/).waitFor()
  }
  const shot = async name => {
    const box = await page.evaluate(() => {
      const dialog = document.querySelector('dialog[open]')
      return {
        viewport: [innerWidth, innerHeight],
        documentWidth: document.documentElement.scrollWidth,
        dialog: dialog && [dialog.clientWidth, dialog.scrollWidth, dialog.clientHeight, dialog.scrollHeight],
        visibleRows: Array.from(document.querySelectorAll('tbody tr')).filter(tr => {
          const {top,bottom} = tr.getBoundingClientRect()
          return top >= 0 && bottom <= innerHeight
        }).length
      }
    })
    await page.screenshot({path:output(width + '-' + name + '.png')})
    assert.equal(box.documentWidth, width)
    if (box.dialog) assert.equal(box.dialog[0],box.dialog[1])
    return box
  }
  return { page, context, q, button, click, save, load, shot }
}

async function run(browser, width, height) {
  const { page, context, q, button, click, save, load, shot } = await useBrowser(browser, width, height)
  const log = {width,height,checks:[]}
  results.push(log)
  const passed = what => log.checks.push(what)
  const rows = () => q('tbody tr').count()
  const amounts = () => q('tbody .amount').allTextContents()
  assert.equal(await q('#file').isVisible(),false)
  const sample = ['8528.320','8519.420','8478.420','8460.420','8450.820','8442.020','8433.020']
  assert.deepEqual(await amounts(),sample)
  log.initial = await shot('initial')
  if (width === 1440) await save('Save JSON','sample.json')
  await q('#meter').selectOption('G1')
  assert.deepEqual(await amounts(),['254.711','249.789','248.522'])
  await q('#meter').selectOption('H1')
  passed('House 7, garden studio 3, newest first')
  if (width === 1440) {
    await button('Add reading').focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Escape')
    assert.equal(await q('#editor').isVisible(),false)
    assert.equal(await button('Add reading').evaluate(el => document.activeElement === el),true)
    passed('Keyboard Enter, Escape, focus back to Add reading')
  }
  await load(fixture('garden'),'Cancel')
  assert.deepEqual(await amounts(),sample)
  await load(fixture('garden'))
  assert.equal(await rows(),9)
  log.loaded = await shot('loaded')
  await click('Undo')
  assert.deepEqual(await amounts(),sample)
  await load(fixture('garden'))
  await load(fixture('conflict'),null)
  assert.equal(await rows(),9)
  passed('Cancelled import, replaced, undid, rejected duplicate timestamp without losing data')
  await q('#meter').selectOption('N-8')
  assert.deepEqual(await amounts(),['901.125','901.125','900.500'])
  await q('#meter').selectOption('P-5')
  assert.equal(await rows(),0)
  await q('#meter').selectOption('L-4')
  assert.deepEqual(await amounts(),['0.001','0.000'])
  await q('#meter').selectOption('N-7')
  passed('Same name, empty meter, long label, zero and 0.001 kWh')
  const edit = 'Edit 2026-06-05 18:00'
  await click(edit)
  await q('#total').fill('435.485')
  await click('Cancel')
  assert.equal((await amounts())[4],'403.485')
  await click(edit)
  await q('#at').fill('2026-06-05T06:00')
  await click('Save')
  assert.match(await q('#error').innerText(), /already|has a reading/)
  await q('#at').fill('2026-06-05T18:00')
  await q('#total').fill('435.485')
  await q('#note').fill('照片, "北門"\n已核')
  await q('#note').blur()
  assert.equal(await q('#error').isVisible(),false)
  log.editing = await shot('editing')
  await click('Save')
  assert.equal((await amounts())[4],'435.485')
  await click('Undo')
  assert.equal((await amounts())[4],'403.485')
  await click(edit)
  assert.equal(await q('#note').inputValue(),'Check photo')
  await q('#total').fill('435.485')
  await q('#note').fill('照片, "北門"\n已核')
  await click('Save')
  await page.reload()
  assert.equal((await amounts())[4],'435.485')
  passed('Cancelled edit, blocked time collision, saved 435.485, undo restored 403.485 and note, saved and reloaded')
  await click(edit)
  await q('#target').selectOption('N-8')
  await q('#at').fill('2026-06-05T18:23')
  await click('Save')
  assert.equal(await q('#meter').inputValue(),'N-8')
  assert.equal(await rows(),4)
  await button('Edit 2026-06-05 18:23').waitFor()
  await click('Undo')
  assert.equal(await rows(),9)
  await click(edit)
  await click('Delete')
  assert.equal(await rows(),8)
  await click('Undo')
  assert.equal(await rows(),9)
  await click('Add reading')
  await q('#at').fill('2026-06-03T06:00')
  await q('#total').fill('408.625')
  await click('Save')
  assert.equal((await amounts())[7],'408.625')
  await click('Undo')
  assert.equal(await rows(),9)
  passed('Changed meter and time, deleted, added out of order, undid each')
  const name = 'meter-' + width
  log.downloads = [await save('Save JSON',name+'.json'),await save('CSV',name+'.csv')]
  assert.equal(read(name+'.json').readings.length,14)
  assert.ok(fs.statSync(output(name+'.csv')).size > 0)
  await load(fixture('empty'))
  assert.equal(await rows(),0)
  await click('Add reading')
  await q('#newId').fill('PV-2')
  await q('#newName').fill('Pump')
  await q('#at').fill('2026-07-12T15:24')
  await q('#total').fill('0')
  await click('Save')
  await page.reload()
  assert.equal(await q('#meter').inputValue(),'PV-2')
  assert.deepEqual(await amounts(),['0.000'])
  await click('Add reading')
  await q('#at').fill('2026-07-13T15:24')
  await q('#total').fill('1.275')
  await click('Save')
  assert.deepEqual(await amounts(),['1.275','0.000'])
  await click('Undo')
  assert.deepEqual(await amounts(),['0.000'])
  passed('New meter and first reading from empty file persisted, added 1.275 and undid')
  await context.close()

  const fresh = await useBrowser(browser,width,height)
  assert.equal(await fresh.q('tbody tr').count(),7)
  await fresh.load(output(name+'.json'))
  await fresh.page.reload()
  assert.equal(await fresh.q('tbody tr').count(),9)
  await fresh.click(edit)
  assert.equal(await fresh.q('#total').inputValue(),'435.485')
  assert.equal(await fresh.q('#note').inputValue(),'照片, "北門"\n已核')
  await fresh.click('Cancel')
  await fresh.save('Save JSON', name+'-reopened.json')
  await fresh.save('CSV', name+'-reopened.csv')
  assert.deepEqual(read(name+'-reopened.json'),read(name+'.json'))
  passed('In a fresh offline context opened downloaded JSON, reloaded, checked multiline note, exported JSON and CSV again')
  await fresh.context.close()
}

;(async () => {
  const browser = await chromium.launch({ args:['--disable-gpu'] })
  try {
    for (const pair of checks) await run(browser, ...pair)
    assert.deepEqual(errors,[])
    console.log('Baseline tested at', results.map(r=>[r.width,r.height,r.checks.length]))
  } finally {
    fs.writeFileSync(output('browser.json'), JSON.stringify({browser:browser.version(),offline:true,protocol:'file:',errors,results},null,2)+'\n')
    await browser.close()
  }
})().catch(err => { console.error(err); process.exitCode=1 })

