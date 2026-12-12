import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../arena/fourth-cohort/trail-signs/upstream')
const {trial} = JSON.parse(readFileSync(join(here,'outcomes.json'), 'utf8'))
const {stops} = JSON.parse(readFileSync(join(root,'signs.json'),'utf8'))
const browser = await chromium.launch({channel:'chrome',headless:true})
const observations = { observedAt: new Date().toISOString(), chrome: browser.version(), node: process.version,
  source:'Project Nayuki input demo, local unmodified HTML with supplied JavaScript. No trail workflow installed.',
  decoder:'jsQR 1.4.0 on a separate browser page', views:[], samples:[], errors:[] }

try {
  const reader = await browser.newPage()
  await reader.addScriptTag({path:join(here,'jsqr/jsQR.js')})
  const decode = async src => reader.evaluate(async source => {
    const image = new Image()
    image.src = source
    await image.decode()
    const canvas = document.createElement('canvas')
    const size = source.startsWith('data:image/svg+xml') ? 612 : image.naturalWidth
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image,0,0,size,size)
    const pixels = ctx.getImageData(0,0,size,size).data
    const sample = (x,y) => [...ctx.getImageData(x,y,1,1).data].slice(0,3)
    // Default symbols use 4 border modules in 37. The fixed expert trial uses 5 in 51.
    const finder = Math.floor(size * (size === 296 ? 4.5 / 37 : 5.5 / 51))
    return {width:size, decoded:window.jsQR(pixels,size,size)?.data ?? null,
      cornerRGB:sample(0,0), firstFinderRGB:sample(finder,finder)}
  },src)

  async function downloaded(page) {
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('#download').click()])
    const chunks = []
    for await (const chunk of await file.createReadStream()) chunks.push(chunk)
    const data = Buffer.concat(chunks)
    const name = file.suggestedFilename()
    const svg = name.endsWith('.svg')
    const type = svg ? 'image/svg+xml' : 'image/png'
    const result = {name,bytes:data.length}
    if (svg) {
      const document = data.toString()
      result.viewBox = document.match(/viewBox="([^"]+)"/)?.[1]
      result.hasPath = document.includes('<path ')
    }
    result.raster = await decode('data:' + type + ';base64,' + data.toString('base64'))
    return result
  }
  for (const [width,height] of [[1440,900],[390,640],[320,480]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:width<500,deviceScaleFactor:1,reducedMotion:'reduce'})
    page.setDefaultTimeout(4000)
    page.on('pageerror', error => observations.errors.push(error.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      const path = url.pathname.slice(1)
      if (url.hostname === 'signs.test' && ['index.html','qrcodegen.js','qrcodegen-input-demo.js'].includes(path))
        return route.fulfill({path:join(root,path)})
      return route.abort()
    })
    await page.goto('https://signs.test/index.html')
    const view = {width,height,initialDocumentWidth:await page.evaluate(()=>document.documentElement.scrollWidth)}
    observations.views.push(view)
    const text = page.locator('#text-input')
    const stats = page.locator('#statistics-output')
    const canvas = page.locator('#qrcode-canvas')
    const live = async () => decode(await canvas.evaluate(el=>el.toDataURL('image/png')))
    await text.fill(trial.single)
    view.defaultStats = await stats.innerText()
    view.live = await live()
    view.enteredDocumentWidth = await page.evaluate(()=>document.documentElement.scrollWidth)
    if (process.argv.includes('--capture'))
      await page.screenshot({path:join(here,'original-'+width+'.png')})
    if (width===1440) {
      view.bitmap = await downloaded(page)
      for (const item of [...stops,trial.edit]) {
        await text.fill(item.payload)
        const {decoded}=await live()
        observations.samples.push({id:item.id,caption:item.caption,decoded,matches:decoded===item.payload})
      }
      await text.fill(trial.single)
      const options=trial.expert
      await page.locator('#errcorlvl-high').check()
      await page.locator('#boost-ecc-input').setChecked(options.boost)
      for (const [field,value] of Object.entries({
        'version-min':options.versionMin, 'version-max':options.versionMax,mask:options.mask,
        border:options.border,scale:options.scale,'light-color':options.light,'dark-color':options.dark
      })) await page.locator('#'+field+'-input').fill(String(value))
      view.expertStats=await stats.innerText()
      view.expertBitmap=await downloaded(page)
      await page.locator('#output-format-vector').check()
      view.expertVector=await downloaded(page)
      view.visibleVector=await page.locator('#qrcode-svg').isVisible()
      await page.locator('#output-format-bitmap').check()
      view.returnedToBitmap=await canvas.isVisible()
    }
    await page.close()
  }
} catch (error) {
  observations.errors.push(String(error))
  process.exitCode=1
} finally {
  await browser.close()
  console.log(JSON.stringify(observations,null,2))
}
