const {chromium} = require('playwright')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.resolve('site')
const folder = path.join('output', process.argv[2] || 'trial1')
fs.mkdirSync(folder)
const log = fs.createWriteStream(path.resolve(folder, 'checks.txt'))
function report(...line) {
  console.log(...line)
  log.write(line.join(' ')+'\n')
}
const server = http.createServer((req,res)=>{
  const file = req.url.startsWith('/nested/book/') && path.join(root,req.url.slice('/nested/book/'.length))
  if (req.url==='/favicon.ico') { res.writeHead(204);res.end();return }
  if (!file || !file.startsWith(root) || !fs.existsSync(file)) {res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'))
  fs.createReadStream(file).pipe(res)
})
const browserErrors = []
let browser, url
async function session(width,height) {
  const page = await browser.newPage({viewport:{width,height},acceptDownloads:true,hasTouch:width<600,isMobile:width<600})
  page.setDefaultTimeout(4000)
  page.on('pageerror', error=>{browserErrors.push(String(error));report('pageerror',String(error))})
  page.on('console', msg=>{if (msg.type()==='error') {browserErrors.push(msg.text());report('console error',msg.text())}})
  page.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('blob:')&&!req.url().startsWith('data:')) {browserErrors.push(req.url());report('external request',req.url())}})
  await page.goto(url+'index.html')
  await page.locator('.jsoneditor-tree').first().waitFor()
  await page.context().setOffline(true)
  return page
}
const fileAt = name => path.resolve(folder,name)
async function shot(page, name) {
  await page.waitForTimeout(240)
  await page.screenshot({path:fileAt(name+'.png')})
}
async function download(page, selector, name) {
  const [file] = await Promise.all([page.waitForEvent('download'),page.click(selector)])
  await file.saveAs(fileAt(name))
  report('download',file.suggestedFilename(),'as',name)
  return JSON.parse(fs.readFileSync(fileAt(name),'utf8'))
}
async function upload(page,trigger,name) {
  const [picker] = await Promise.all([page.waitForEvent('filechooser'),page.click(trigger)])
  await picker.setFiles(fileAt(name))
  await page.waitForTimeout(250)
}
async function inView(page, selector) {
  const dims=await page.locator(selector).first().evaluate(el=>{
    const r=el.getBoundingClientRect()
    return [r.left,r.top,r.right,r.bottom,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('table.jsoneditor-values,textarea,button')?.className,el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]
  })
  report(selector,JSON.stringify(dims))
  assert.ok(dims[0]>=0&&dims[1]>=0&&dims[2]<=page.viewportSize().width+1&&dims[3]<=page.viewportSize().height+1&&dims[5],selector+' visible')
}
const east=['branches',0,'stops',0,'books',0,'copies']
const west=['branches',1,'stops',1,'books',1,'copies']
const alpha='東區再補 1 本。'
const beta='週五前借給西區。\n先查 08 號書架 📚'
const gamma='已經送達西區，共 12 本。'
async function selected(page,path,value,note) {
  await page.waitForTimeout(250)
  const state=await page.evaluate(()=>({
    active:[...document.querySelectorAll('.is-current')].map(x=>x.closest('table.jsoneditor-tree > tbody > tr').node.getPath()),
    value:document.querySelector('.is-current .jsoneditor-value')?.textContent,
    path:document.querySelector('#path').textContent,
    context:document.querySelector('#context').textContent,
    note:document.querySelector('#note').value,
    width:document.documentElement.scrollWidth
  }))
  report('selection',JSON.stringify(state))
  assert.deepEqual(state.active,[path]);assert.equal(state.value,String(value))
  assert.equal(state.note,note)
  assert.equal(state.width,page.viewportSize().width)
  for (const selector of ['.is-current .jsoneditor-field','.is-current .jsoneditor-value','#pair','#path',...(note?['#note']:[])]) await inView(page,selector)
}
let page
async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  url='http://127.0.0.1:'+server.address().port+'/nested/book/'
  browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
  fs.copyFileSync('output/trial7/desk.work.json',fileAt('desktop.work.json'))
  page=await session(375,667)
  await upload(page,'#import-work','desktop.work.json')
  for(const [width,height] of [[375,667],[360,640],[390,844],[320,568]]) {
    await page.setViewportSize({width,height})
    await upload(page,'#import-work','desktop.work.json')
    await shot(page,'restore-'+width)
    await selected(page,west,9,beta)
    await inView(page,'#toggle')
    await inView(page,'#export-work')
    await inView(page,'.jsoneditor-modes > button')
    report('PASS fresh import at',width,height)
  }
  await page.tap('.is-current .jsoneditor-value')
  await page.waitForTimeout(130)
  report('focus',await page.evaluate(()=>document.activeElement.outerHTML.slice(0,180)))
  await page.keyboard.press('Control+a')
  await page.waitForTimeout(60)
  report('range',await page.evaluate(()=>getSelection().toString().slice(0,60)))
  await page.keyboard.insertText('16')
  await page.tap('#note')
  await page.waitForTimeout(130)
  report('focus',await page.evaluate(()=>document.activeElement.outerHTML.slice(0,180)))
  await page.keyboard.press('Control+a')
  await page.waitForTimeout(60)
  report('range',await page.evaluate(()=>getSelection().toString().slice(0,60)))
  await page.keyboard.insertText('西區書車，已更新')
  await shot(page,'keyboard-edit')
  await selected(page,west,16,'西區書車，已更新')
  const edited=await download(page,'#export-work','keyboard.work.json')
  assert.deepEqual(edited.selection,west)
  assert.deepEqual(edited.bookmarks[0],{path:west,note:'西區書車，已更新'})
  assert.equal(edited.document.branches[1].stops[1].books[1].copies,16)
  await page.tap('.jsoneditor-search input')
  await page.keyboard.insertText('海邊的信')
  await page.waitForTimeout(450)
  report('Mobile search',await page.locator('.jsoneditor-results').textContent())
  assert.match(await page.locator('.jsoneditor-results').textContent(),/^2/)
  await page.tap('#show-list')
  await page.locator('.bookmark').first().tap()
  await page.waitForTimeout(750)
  await selected(page,west,16,'西區書車，已更新')
  report('PASS real keyboard edit and jump while mobile search is scrolling')
  assert.deepEqual(browserErrors,[])
}
run().catch(async e=>{
  report('FAILED',e.stack);process.exitCode=1
  if(page&&!page.isClosed()) await shot(page,'failure')
}).finally(async()=>{await browser?.close();server.close();log.end()})
