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
  page=await session(1366,820)
  await shot(page,'01-desktop')
  const copies=page.locator('.jsoneditor-field').filter({hasText:/^copies$/})
  assert.equal(await copies.count(),6)
  await copies.last().click()
  await page.click('#toggle')
  await page.fill('#note',beta)
  await shot(page,'02-first-mark')
  await copies.first().click()
  await page.click('#toggle')
  await page.fill('#note',alpha)
  await page.locator('.is-current .jsoneditor-value').fill('8')
  await page.waitForTimeout(400)
  await page.click('.jsoneditor-undo')
  assert.equal(await page.locator('.is-current .jsoneditor-value').textContent(),'3')
  await page.click('.jsoneditor-redo')
  assert.equal(await page.locator('.is-current .jsoneditor-value').textContent(),'8')
  report('PASS tree edit, undo, redo')
  await page.fill('.jsoneditor-search input','海邊的信')
  await page.waitForTimeout(600)
  assert.match(await page.locator('.jsoneditor-results').textContent(),/^2/)
  report('PASS Search')
  await page.locator('.jsoneditor-search input').press('Escape')
  await page.click('.jsoneditor-collapse-all')
  await page.locator('.bookmark').first().click()
  await shot(page,'03-west')
  await selected(page,west,2,beta)
  await page.locator('.bookmark').last().click()
  await selected(page,east,8,alpha)
  await page.locator('.bookmark').first().click()
  await page.locator('.is-current .jsoneditor-value').fill('9')
  await shot(page,'04-desktop-edited')
  await selected(page,west,9,beta)
  const expected=JSON.parse(fs.readFileSync('input/samples/bookmobile.json','utf8'))
  expected.branches[0].stops[0].books[0].copies=8
  expected.branches[1].stops[1].books[1].copies=9
  const plain=await download(page,'#download','desk-plain.json')
  assert.deepEqual(plain,expected)
  const work=await download(page,'#export-work','desk.work.json')
  assert.deepEqual(work.document,expected)
  assert.deepEqual(work.bookmarks,[{path:west,note:beta},{path:east,note:alpha}])
  assert.deepEqual(work.selection,west)
  report('PASS desktop JSON and work file')
  await page.close()
  page=await session(320,568)
  await shot(page,'05-narrow-initial')
  await upload(page,'#import-work','desk.work.json')
  await shot(page,'06-mobile-import')
  await selected(page,west,9,beta)
  report('PASS mobile restore')
  await page.tap('#show-list')
  await shot(page,'07-mobile-list')
  await page.locator('.bookmark').last().tap()
  await selected(page,east,8,alpha)
  await page.tap('#show-list')
  await page.locator('.bookmark').first().tap()
  await selected(page,west,9,beta)
  await page.locator('.is-current .jsoneditor-value').tap()
  await page.locator('.is-current .jsoneditor-value').fill('12')
  await page.fill('#note',gamma)
  await shot(page,'08-mobile-edited')
  await selected(page,west,12,gamma)
  expected.branches[1].stops[1].books[1].copies=12
  const back=await download(page,'#export-work','mobile.work.json')
  assert.deepEqual(back.document,expected)
  assert.deepEqual(back.bookmarks,[{path:west,note:gamma},{path:east,note:alpha}])
  const mobilePlain=await download(page,'#download','mobile-plain.json')
  assert.deepEqual(mobilePlain,expected)
  report('PASS mobile edits + plain and work downloads')
  await page.close()
  page=await session(1280,720)
  await upload(page,'#import-work','mobile.work.json')
  await shot(page,'09-returned')
  await selected(page,west,12,gamma)
  await page.click('#toggle')
  assert.equal(await page.locator('.bookmark').count(),1)
  const removed=await download(page,'#export-work','removed.work.json')
  assert.deepEqual(removed.bookmarks,[{path:east,note:alpha}])
  assert.deepEqual(removed.selection,west)
  report('PASS return and removal')
  assert.deepEqual(browserErrors,[])
}
run().catch(async e=>{
  report('FAILED',e.stack);process.exitCode=1
  if(page&&!page.isClosed()) await shot(page,'failure')
}).finally(async()=>{await browser?.close();server.close();log.end()})
