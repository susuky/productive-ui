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
  const own={
    '站點.主線': [{id: 'w0',name:'朝陽', '同.名[1]': '03', copies:0, note:null}, {id: 'e0',name:'落日','同.名[1]': '4', copies:22, note:false}],
    '站點': { '主線':[{ '同.名[1]': '4'}] },
    '0':'0007', '同名':'日本 🧰', '藏書/備註': ['4',false,null,3], user:'珮雯', bookmarks: ['原文件自有書籤'], selection:'原欄位', document: 4
  }
  fs.writeFileSync(fileAt('書車-晚班.json'),JSON.stringify(own,null,2))
  await upload(page,'#open','書車-晚班.json')
  await page.click('.jsoneditor-expand-all')
  await shot(page,'01-own')
  assert.equal(await page.locator('#toggle').isDisabled(),true)
  const sameName=page.locator('.jsoneditor-field').filter({hasText:/^同\.名\[1\]$/})
  assert.equal(await sameName.count(),3)
  const shelfPath=['站點.主線',0,'同.名[1]']
  const nextPath=['站點','主線',0,'同.名[1]']
  const shelfMemo='第「03」號 · 請保留開頭零'
  await sameName.first().click()
  await page.click('#toggle')
  await page.fill('#note',shelfMemo)
  await sameName.last().click()
  await page.click('#toggle')
  await page.fill('#note','第三筆')
  await page.click('.jsoneditor-collapse-all')
  await page.locator('.bookmark').first().click()
  await shot(page,'02-selected')
  await selected(page,shelfPath,'03',shelfMemo)
  report('PASS own file + dotted keys')
  await page.click('.jsoneditor-modes > button')
  report('Menu',await page.locator('.jsoneditor-contextmenu').allTextContents())
  await page.getByText('Code',{exact:true}).click()
  await page.locator('.ace_editor').waitFor()
  await shot(page,'03-code')
  own['站點.主線'][0]['同.名[1]']='08'
  own['站點.主線'][1].copies=37
  await page.locator('.ace_content').click()
  await page.keyboard.press('Control+a')
  await page.keyboard.insertText(JSON.stringify(own,null,2))
  await shot(page,'04-code-edited')
  const edited=await download(page,'#download','code-plain.json')
  assert.deepEqual(edited,own)
  const saved=await download(page,'#export-work','code.work.json')
  assert.deepEqual(saved.document,own)
  assert.deepEqual(saved.selection,shelfPath)
  assert.deepEqual(saved.bookmarks,[{path:shelfPath,note:shelfMemo},{path:nextPath,note:'第三筆'}])
  report('PASS Code typed edit, plain and work downloads')
  await page.locator('.bookmark').first().click()
  await shot(page,'05-from-code')
  await selected(page,shelfPath,'08',shelfMemo)
  await page.locator('.bookmark').last().click()
  await selected(page,nextPath,'4','第三筆')
  await page.click('.jsoneditor-expand-all')
  await page.locator('.jsoneditor-field').filter({hasText:/^user$/}).click()
  const unmarked=await download(page,'#export-work','unmarked.work.json')
  assert.deepEqual(unmarked.selection,['user'])
  await upload(page,'#import-work','unmarked.work.json')
  await selected(page,['user'],'珮雯','')
  const post=await download(page,'#download','roundtrip.json')
  assert.deepEqual(post,own)
  report('PASS unmarked selection round-trip')
  await upload(page,'#import-work','code-plain.json')
  assert.match(await page.locator('#message').textContent(),/無法匯入/)
  assert.equal(await page.locator('.bookmark').count(),2)
  report('PASS invalid work import keeps bookmarks')
  await upload(page,'#open','code-plain.json')
  assert.equal(await page.locator('.bookmark').count(),0)
  await page.click('.jsoneditor-expand-all')
  await page.locator('.jsoneditor-value').filter({hasText:/^false$/}).first().click()
  await page.click('#toggle')
  await page.fill('#note','布林值')
  const boolWork=await download(page,'#export-work','bool.work.json')
  assert.deepEqual(boolWork.selection,['站點.主線',1,'note'])
  await upload(page,'#import-work','bool.work.json')
  await selected(page,['站點.主線',1,'note'],false,'布林值')
  await page.locator('.is-current input[type=checkbox]').click()
  own['站點.主線'][1].note=true
  assert.deepEqual(await download(page,'#download','checked.json'),own)
  report('PASS plain load resets bookmarks, boolean false and checkbox edit')
  await page.click('.jsoneditor-modes > button')
  await page.getByText('Code',{exact:true}).click()
  await page.locator('.ace_content').click()
  await page.keyboard.press('Control+a')
  await page.keyboard.insertText('{"broken":')
  await page.click('#export-work')
  assert.match(await page.locator('#message').textContent(),/請先修正/)
  await upload(page,'#import-work','code.work.json')
  await selected(page,shelfPath,'08',shelfMemo)
  report('PASS invalid Code warning and importing valid work in Code')
  assert.deepEqual(browserErrors,[])
}
run().catch(async e=>{
  report('FAILED',e.stack);process.exitCode=1
  if(page&&!page.isClosed()) await shot(page,'failure')
}).finally(async()=>{await browser?.close();server.close();log.end()})
