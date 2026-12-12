// 同批首交的非盲重播。只讀取成品，將瀏覽器實際輸出寫到 stdout。
const { chromium } = require('playwright')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')

const root = resolve(__dirname, '../../..')
const cohort = resolve(root, 'arena/transfer-cohort')
const runs = JSON.parse(readFileSync(resolve(cohort, 'identity-reveal.json')))
const packet = '# Packet\r\n\r\n- [ ] Leave open\n- [x] Keep checked\n\r\n## Work\r\n\r\nEntry.'
const original = readFileSync(resolve(cohort, 'reviews/markdown-workbench/review/group-1/inputs/mixed.md'), 'utf8')

async function visit(browser, run, phone, operation) {
  const viewport = phone ? {width:320,height:480} : {width:1440,height:900}
  const ctx = await browser.newContext({viewport, hasTouch:phone, isMobile:phone,
    locale:'en-US', offline:true, acceptDownloads:true, deviceScaleFactor:1})
  try {
    const p = await ctx.newPage()
    const file = resolve(root, 'docs/arena/candidates/transfer-' + run.id, 'index.html')
    await p.goto(pathToFileURL(file).href)
    await p.evaluate(() => document.fonts.ready)
    return await operation(p)
  } finally {
    await ctx.close()
  }
}

async function download(p, kind) {
  await p.locator('#savebutton').click()
  const pending = p.waitForEvent('download')
  await p.locator('#saveas-' + kind).click()
  const parts = []
  for await (const part of await (await pending).createReadStream()) parts.push(part)
  return Buffer.concat(parts).toString('utf8')
}

async function edit(p, source, common) {
  await p.locator('#fileInput').setInputFiles({
    name:'packet.md', mimeType:'text/markdown', buffer:Buffer.from(source)
  })
  await p.getByText(common ? 'The evening.' : 'Entry.',{exact:false}).first().waitFor()
  await p.locator('.CodeMirror-lines').first().click()
  await p.keyboard.press('Control+End')
  if (common) await p.keyboard.press('ArrowLeft') // 第七行句末，保留檔尾換行
  await p.keyboard.type(common ? ' New text.' : ' Filed.')
  await p.waitForTimeout(600)
  const plain = await download(p, 'markdown')
  if (common) return plain
  const checks = page => page.locator('input[type=checkbox]').evaluateAll(nodes => nodes.map(n => n.checked))
  const live = await checks(p)
  const reader = await p.context().newPage()
  await reader.setContent(await download(p, 'html'))
  return {plain, live, html:await checks(reader)}
}

// 結果落點用 CSS px 表示。取實際文字區塊的上緣，排除被遮擋的文字中心。
async function restingPosition(p, target, labels) {
  await p.waitForTimeout(650)
  const control = await p.locator(target).boundingBox()
  const textTop = await p.evaluate(wanted => {
    const out = {}
    const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (const label of wanted) out[label] = null
    while (nodes.nextNode()) {
      const t = nodes.currentNode, val = t.data.trim()
      const labels = wanted.filter(s => val.includes(s))
      if (!labels.length) continue
      const r = document.createRange()
      r.selectNodeContents(t)
      const box = r.getBoundingClientRect()
      if (!box.width || !box.height || box.y < 0 || box.bottom > innerHeight) continue
      const at = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
      if (!at || !t.parentElement.contains(at)) continue
      for (const key of labels) out[key] = Math.round(box.y)
    }
    return out
  }, labels)
  return {controlTop:Math.round(control.y), textTop}
}

async function adjust(p, dialog) {
  const field = dialog ? 'input[name="volume"]' : 'input[data-key="volume"][aria-label*="Deep blue"]'
  const target = dialog ? 'button[data-action="volume"][data-index="1"]' : field
  const states = []
  for (const [amount, ...labels] of [['135','86.40','48.60','18.50'], ['95','60.80','34.20','7.10']]) {
    if (dialog) await p.locator(target).tap()
    await p.locator(field).tap()
    await p.keyboard.press('Control+a')
    await p.keyboard.type(amount)
    const state = {amount}
    if (dialog) {
      state.beforeSave = await restingPosition(p, '#save', labels)
      await p.locator('#save').tap()
    } else await p.keyboard.press('Enter')
    states.push({...state, after:await restingPosition(p, target, labels)})
  }
  return states
}

async function move(p) {
  const states = []
  for (const x of ['32','37']) {
    await p.getByRole('button',{name:/^P01 . Set position|^Position P01$/i}).first().tap()
    await p.waitForTimeout(490)
    if (x === '32') await p.locator('#shelf').selectOption('S2')
    for (const [key,value] of [['x',x],['y','203']]) {
      const field = p.locator('#'+key)
      if (await field.inputValue() === value) continue
      await field.tap()
      await p.keyboard.press('Control+a')
      await p.keyboard.type(value)
    }
    await p.locator('#move').tap()
    states.push({x, y:'203', after:await restingPosition(p, '#x', ['Morrow bowl', x+', 203 mm'])})
  }
  return states
}

async function main() {
  const b = await chromium.launch({headless:true, args:['--disable-gpu']})
  const output = {chromium:b.version(), startedUTC:new Date().toISOString(), original, packet, phone:[], markdown:[]}
  try {
    for (const run of runs.filter(r => ['D02','D09','K05','K09'].includes(r.alias))) {
      const action = run.alias.startsWith('D') ? p => adjust(p, run.alias === 'D09') : move
      output.phone.push({id:run.id, alias:run.alias, states:await visit(b, run, true, action)})
    }
    for (const run of runs.filter(r => r.task === 'markdown-workbench')) {
      const mixed = await visit(b, run, false, p => edit(p, original, true))
      const combined = await visit(b, run, false, p => edit(p, packet, false))
      output.markdown.push({id:run.id, alias:run.alias, mixed, ...combined})
    }
    console.log(JSON.stringify(output, null, 2))
  } finally {
    await b.close()
  }
}
main().catch(e => {console.error(e); process.exitCode=1})
