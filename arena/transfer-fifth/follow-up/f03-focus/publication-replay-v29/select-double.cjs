// Replay the historical first-use failure against a prepared or Pages-built editor.
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')
const { editor } = require('../replay-support/editor.cjs')
const [site, target] = process.argv.slice(2).map(p => path.resolve(p))

fs.mkdirSync(target)
async function trial(browser, width, height) {
  const errors = [], events = []
  const { page, act, open, save, settle } = await editor(browser, site, [width, height], errors)
  const observe = () => page.evaluate(() => {
    const field = document.getElementById('text')
    return {focus:document.activeElement.id || document.activeElement.tagName,
      mode:window.svgEditor.svgCanvas.getMode(), text:document.querySelector('#svgcontent #plainB').textContent,
      selection:[field.selectionStart, field.selectionEnd]}
  })
  try {
    const fixture = path.resolve(__dirname, '../publication-independent-v27/', width === 320 ? 'tinyB.svg' : 'mobileB.svg')
    await open(fixture, 'plainB')
    await act('#tool_select')
    const point = await page.locator('#svgcontent #plainB').evaluate(el => {
      const box = el.getExtentOfChar(1)
      const at = new DOMPoint(box.x+box.width*0.4, box.y+box.height*0.5).matrixTransform(el.getScreenCTM())
      return [Math.round(at.x), Math.round(at.y)]
    })
    await page.exposeFunction('saveTapEvent', event => events.push(event))
    await page.evaluate(() => {
      for (const type of ['touchstart','touchend','click','dblclick','focusin','beforeinput','input']) {
        document.addEventListener(type, e => window.saveTapEvent({type:e.type, at:e.timeStamp, trusted:e.isTrusted, target:e.target.id || e.target.localName}), true)
      }
    })
    const before = await observe()
    await page.touchscreen.tap(...point)
    await page.waitForTimeout(115)
    await page.touchscreen.tap(...point)
    await settle()
    const after = await observe()
    await page.screenshot({path:path.join(target, width+'-double.png')})
    if (after.focus === 'text') {
      await page.keyboard.type('V')
      await act('#tool_select')
      await settle()
    }
    const edited = await observe()
    const filename = width+'-native.svg'
    await save(path.join(target,filename))
    const record = {size:[width,height],point,before,after,edited,filename,events,errors}
    fs.writeFileSync(path.join(target,width+'-trace.json'),JSON.stringify(record,null,2)+'\n')
    console.log(width, before.mode, after.mode, after.focus, edited.text)
  } finally {
    await page.context().close()
  }
}
;(async()=>{
  const browser = await chromium.launch({headless:true, executablePath:chromium.executablePath(), args:['--disable-gpu']})
  try {
    for (const [w,h] of [[390,640],[320,480]]) await trial(browser,w,h)
  } finally { await browser.close() }
})().catch(error=>{console.error(error);process.exitCode=1})
