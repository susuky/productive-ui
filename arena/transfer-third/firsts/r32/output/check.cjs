const http = require('node:http')
const path = require('node:path')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const out = path.join('output',process.argv[2]||'test')
fs.mkdirSync(out,{recursive:true})
const prefix = '/pantry/tw/offline/'
const server = http.createServer((req,res)=>{
  if(![prefix,prefix+'index.html',prefix+'offline.js'].includes(req.url)){
    res.writeHead(404).end()
    return
  }
  const src = req.url.endsWith('.js') ? 'offline.js':'index.html'
  res.setHeader('Content-Type',src.endsWith('js')?'text/javascript':'text/html; charset=utf-8')
  res.end(fs.readFileSync('site/'+src))
})
let browser
const errors = []
const files = ['chicken-rice','egg-rice','mushroom-omelet','tofu-soup'].map(id=>'input/samples/'+id+'.json')
const recipes=files.map(p=>JSON.parse(fs.readFileSync(p)))
const spare = {id:'pear',title:'水梨沙拉',servings:3,ingredients:[{itemId:'pear',name:'水梨',variant:'薄片',quantity:1,unit:'個'}]}
const content = v=>Buffer.from(JSON.stringify(v))
const given = (name,v)=>({name:name+'.json',mimeType:'application/json',buffer:content(v)})
const title = async p=>p.locator('#recipe-title').innerText()
const amount = async p=>p.locator('#servings').inputValue()
const checkWidth = async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'viewport overflows')
async function shot(p,name){
  await p.waitForTimeout(230)
  await p.screenshot({path:path.join(out,name+'.png')})
  await checkWidth(p)
}
async function download(p,button,name){
  const [file] = await Promise.all([p.waitForEvent('download'),p.locator(button).click()])
  const dest = path.join(out,name)
  await file.saveAs(dest)
  assert.equal(await file.failure(),null)
  console.log('DOWNLOAD',file.suggestedFilename(),fs.statSync(dest).size,'bytes')
  return fs.readFileSync(dest,'utf8')
}
async function choose(p,button,files){
  const [dialog] = await Promise.all([p.waitForEvent('filechooser'),p.locator(button).click()])
  await dialog.setFiles(files)
}
async function go(context,url){
  const p=await context.newPage()
  p.setDefaultTimeout(3800)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(url)
  await p.evaluate(async()=>{await navigator.serviceWorker.ready})
  return p
}
const expected = [
 ['rice-white','白米','蓬萊米','295','g'],
 ['chicken-thigh','雞腿肉','去骨','360','g'],
 ['shiitake-fresh','香菇','新鮮','120','g'],
 ['soy-light','醬油','薄鹽','31.25','ml'],
 ['water','水','','1045','ml'],
 ['egg','雞蛋','','6.5','個'],
 ['scallion','青蔥','','30','g'],
 ['shiitake-fresh','香菇','新鮮','6','個'],
 ['olive-oil','橄欖油','','10','ml'],
 ['tofu-soft','豆腐','嫩豆腐','210','g'],
 ['shiitake-dried','香菇','乾燥','9','g'],
 ['pepper-white','白胡椒粉','','0.375','g']
]
async function verify(p,name,rows){
  const actual=await p.locator('#shopping-list .line').evaluateAll(lines=>lines.map(li=>[
    li.querySelector('.name').firstChild.textContent,
    li.querySelector('.kind')?.textContent||'',
    li.querySelector('.qty').firstChild.textContent.trim(),
    li.querySelector('.qty span').textContent]))
  assert.deepEqual(actual,rows.map(r=>r.slice(1)))
  const csv=await download(p,'#csv',name+'.csv')
  const lines=csv.trim().split(/\r?\n/)
  assert.equal(lines.shift(),'itemId,name,variant,quantity,unit')
  assert.deepEqual(lines,rows.map(r=>r.join(',')))
  console.log('PASS',name,'12 displayed rows and downloaded UTF-8 CSV equal expected values')
}
async function run(){
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url='http://127.0.0.1:'+server.address().port+prefix
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--use-mock-keychain','--password-store=basic']})
  const desk=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true})
  const p=await go(desk,url+'index.html')
  await choose(p,'#welcome [data-import]',files.slice(0,3))
  await p.locator('#available li').nth(2).waitFor()
  await choose(p,'.book [data-import]',files[3])
  await p.locator('#available li').nth(3).waitFor()
  await choose(p,'.book [data-import]',given('pear',spare))
  await p.locator('#available li').nth(4).waitFor()
  await shot(p,'desktop-import')
  console.log('PASS multi and successive file imports')
  const plan=[3,1,2,3]
  for(const [i,r] of recipes.entries()){
    await p.getByRole('button',{name:'加入「'+r.title+'」',exact:true}).click()
    assert.equal(await title(p),r.title)
    await p.locator('#servings').fill(String(plan[i]))
    await p.locator('#servings').press('Enter')
  }
  await shot(p,'desktop-plan')
  await verify(p,'desktop-list',expected)
  await p.locator('#remove-current').click()
  assert.equal(await p.locator('#planned li').count(),3)
  assert.equal(await p.locator('#shopping-list li').count(),9)
  assert.equal(await p.locator('#available li').count(),2)
  await shot(p,'desktop-removed')
  await p.locator('#undo').click()
  assert.equal(await title(p),recipes[3].title)
  assert.equal(await amount(p),'3')
  await verify(p,'undo-list',expected)
  assert.deepEqual(JSON.parse(await download(p,'#original','soup.json')),recipes[3])
  console.log('PASS removal, undo to same position, servings, totals, active dish, original recipe export')
  await p.locator('#shopping-list input').first().check()
  await p.reload()
  assert.equal(await title(p),recipes[3].title)
  assert.equal(await amount(p),'3')
  assert.equal(await p.locator('#planned li').count(),4)
  assert.equal(await p.locator('#shopping-list input').first().isChecked(),true)
  console.log('PASS autosave & reload')
  await choose(p,'.book [data-import]',given('invalid',{...spare,servings:-2}))
  await p.locator('#notice').waitFor()
  assert.equal(await p.locator('#planned li').count(),4)
  await shot(p,'desktop-bad-import')
  await p.locator('#notice button').click()
  const work=JSON.parse(await download(p,'#export','work.json'))
  assert.deepEqual(work.recipes,[...recipes,spare])
  assert.deepEqual(work.plan,recipes.map(r=>r.id))
  assert.equal(work.activeId,'tofu-soup')
  await choose(p,'#open',path.join(out,'work.json'))
  await p.locator('#no').click()
  assert.equal(await p.locator('#planned li').count(),4)
  console.log('PASS invalid import retained plan, downloaded workspace, cancel replacement')
  await desk.close()
  const phone=await browser.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true})
  const m=await go(phone,url)
  await shot(m,'mobile-initial')
  await choose(m,'#open',path.join(out,'work.json'))
  await m.locator('#recipe-title').waitFor()
  assert.equal(await title(m),recipes[3].title)
  assert.equal(await amount(m),'3')
  for(const id of ['#recipe-title','#servings','#more','[data-tab="shopping"]']){
    const box=await m.locator(id).boundingBox()
    assert.ok(box && box.y>=0 && box.y+box.height<=568,id+' missing at 320x568')
  }
  await shot(m,'mobile-restored')
  await m.locator('#more').tap()
  await m.locator('#more').tap()
  assert.equal(await amount(m),'5')
  await m.locator('[data-tab="shopping"]').tap()
  await shot(m,'mobile-list')
  const revised=expected.map(r=>[...r])
  for(const [index,v] of [[4,'1525'],[5,'7.5'],[6,'38'],[9,'350'],[10,'15'],[11,'0.625']]) revised[index][3]=v
  await verify(m,'phone-list',revised)
  assert.ok(await m.locator('#shopping-list input').first().isChecked())
  await m.locator('[data-tab="book"]').tap()
  assert.equal(await m.locator('#available .dish-name').innerText(),spare.title)
  await shot(m,'mobile-book')
  await m.locator('[data-tab="editor"]').tap()
  await m.setViewportSize({width:390,height:844})
  await shot(m,'phone-390')
  await phone.setOffline(true)
  await m.reload({waitUntil:'domcontentloaded'})
  assert.equal(await amount(m),'5')
  assert.equal(await title(m),recipes[3].title)
  await m.locator('[data-tab="shopping"]').tap()
  await verify(m,'phone-offline-list',revised)
  await shot(m,'phone-offline')
  console.log('PASS fresh 320x568 open actual workspace, direct servings adjustment, spare recipe, 390x844 offline reload and CSV')
  assert.deepEqual(errors,[])
  console.log('PASS no JS or browser console errors')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close()})
