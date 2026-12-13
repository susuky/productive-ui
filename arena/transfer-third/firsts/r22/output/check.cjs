const http=require('node:http')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base='/local/party/weekend/'
const dir='output/'+process.argv[2]
fs.mkdirSync(dir)
const log=(...msg)=>{
  const line=[new Date().toISOString(),...msg].join(' ')
  console.log(line)
  fs.appendFileSync(dir+'/checks.log',line+'\n')
}
const server=http.createServer((req,res)=>{
  const part=req.url.slice(base.length)||'index.html'
  if(!req.url.startsWith(base)||!/^[a-z]+\.(html|js|svg|css)$/.test(part)){
    res.writeHead(404);res.end();return
  }
  const type={js:'application/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml'}
  res.writeHead(200,{'Content-Type':type[part.split('.')[1]]+'; charset=utf-8'})
  res.end(fs.readFileSync('site/'+part))
})
let browser
let page
let errors=[]
let url
const $=s=>page.locator(s)
const click=async s=>$(s).click()
const shot=async (name,fullPage=false)=>page.screenshot({path:dir+'/'+name+'.png',fullPage,animations:'disabled'})
async function start(width,height,mobile){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
  page=await ctx.newPage()
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>{errors.push(e.message);log('PAGE ERROR',e.stack)})
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForSelector('#gallery article')
  return ctx
}
async function send(button,files){
  const [chooser]=await Promise.all([page.waitForEvent('filechooser'),click(button)])
  await chooser.setFiles(files)
}
async function download(button,file){
  const [transfer]=await Promise.all([page.waitForEvent('download'),click(button)])
  const out=dir+'/'+file
  await transfer.saveAs(out)
  log('Downloaded',transfer.suggestedFilename(),'to',out)
  return fs.readFileSync(out,'utf8')
}
async function fits(label){
  const dims=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...[...document.querySelectorAll('main,header,section,button,article,.dish,li')].filter(x=>x.clientWidth>0&&x.scrollWidth>x.clientWidth+2).map(x=>x.tagName+'.'+x.className)])
  log(label,'width',JSON.stringify(dims))
  assert.equal(dims[0],dims[1])
}
const input=id=>'[data-portions="'+id+'"]'
const act=(a,id)=>'[data-action="'+a+'"][data-id="'+id+'"]'
const sample=id=>'input/samples/'+id+'.json'
const ids=['chicken-rice','egg-rice','mushroom-omelet','tofu-soup']
const fifth={id:'unplanned',title:'藍莓優格',servings:2,ingredients:[{name:'優格',variant:'原味',itemId:'yogurt',quantity:180,unit:'g'}]}
const checkList=async (name,s)=>{
  const rows=[
   ['rice-white','白米','蓬萊米',295,'g'],
   ['chicken-thigh','雞腿肉','去骨',360,'g'],
   ['shiitake-fresh','香菇','新鮮',120,'g'],
   ['soy-light','醬油','薄鹽',31.25,'ml'],
   ['water','水','',325+240*s,'ml'],
   ['egg','雞蛋','',5+s/2,'個'],
   ['scallion','青蔥','',18+4*s,'g'],
   ['shiitake-fresh','香菇','新鮮',6,'個'],
   ['olive-oil','橄欖油','',10,'ml'],
   ['tofu-soft','豆腐','嫩豆腐',70*s,'g'],
   ['shiitake-dried','香菇','乾燥',3*s,'g'],
   ['pepper-white','白胡椒粉','',.125*s,'g']]
  const actual=await $('.shopping li').evaluateAll(li=>li.map(n=>n.textContent.replace(/\s/g,'')))
  assert.deepEqual(actual.sort(),rows.map(row=>row.slice(1).join('')).sort())
  const csv=await download('#csv',name+'.csv')
  const [head,...lines]=csv.trimEnd().split(/\r?\n/)
  assert.equal(head,'itemId,name,variant,quantity,unit')
  assert.deepEqual(lines.sort(),rows.map(row=>row.join(',')).sort())
  log('PASS',name,rows.length,'groups exact on screen & exported CSV','soup servings',s)
}
async function test(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  url='http://127.0.0.1:'+server.address().port+base
  log('Serving',url)
  browser=await chromium.launch({headless:true,args:['--disable-gpu']})
  const desk=await start(1440,900,false)
  await shot('01-welcome')
  await fits('desktop welcome')
  await send('#start [data-action=import]',sample(ids[0]))
  await page.waitForSelector('#recipes .recipe-row')
  await shot('02-library')
  await send('#book [data-action=import]',[sample(ids[1]),sample(ids[2])])
  await page.waitForSelector('#recipes .recipe-row:nth-child(3)')
  await send('#book [data-action=import]',sample(ids[3]))
  await page.waitForSelector('#recipes .recipe-row:nth-child(4)')
  await send('#book [data-action=import]',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fifth))})
  await page.waitForSelector('#recipes .recipe-row:nth-child(5)')
  assert.equal(await $('.dish').count(),0)
  log('PASS successive and multiple imports, five recipes, empty plan')
  for(const id of ids)await click(act('add',id))
  await click(act('plus',ids[0]))
  await click(act('minus',ids[1]))
  await $(input(ids[2])).fill('2')
  await $(input(ids[3])).fill('3')
  await $(input(ids[3])).press('Enter')
  await click(act('remove',ids[1]))
  await shot('03-removed')
  assert.equal(await $('.dish').count(),3)
  assert.equal(await $('.shopping li').filter({hasText:'白米'}).locator('.qty').textContent(),'225 g')
  await click('#undo')
  assert.equal(await $(input(ids[1])).inputValue(),'1')
  assert.equal(await $('.dish.active').getAttribute('data-dish'),ids[3])
  log('PASS independent servings, remove and undo with original planned servings')
  await checkList('desktop',3)
  const original=JSON.parse(await download('#details [data-action=original]','original.json'))
  assert.deepEqual(original,JSON.parse(fs.readFileSync(sample(ids[3]))))
  await click(act('preview',fifth.id))
  const unplanned=JSON.parse(await download('dialog [data-action=original]','unplanned.json'))
  assert.deepEqual(unplanned,fifth)
  await click('dialog [data-action=close]')
  log('PASS original JSON of scaled recipe and unplanned recipe')
  await $('.shopping input').first().check()
  const work=JSON.parse(await download('#save','work.json'))
  assert.equal(work.recipes.length,5)
  assert.equal(work.plan.length,4)
  assert.equal(work.activeId,ids[3])
  assert.deepEqual(work.plan.map(p=>p.servings),[3,1,2,3])
  await fits('desktop plan')
  await page.waitForFunction(()=>document.querySelector('.toast').hidden)
  await shot('04-desktop',true)
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await desk.setOffline(true)
  await page.reload()
  await page.waitForSelector('.dish.active')
  assert.equal(await $('.dish.active').getAttribute('data-dish'),ids[3])
  assert.equal(await $(input(ids[3])).inputValue(),'3')
  assert(await $('.shopping input').first().isChecked())
  await shot('05-offline')
  log('PASS offline reload and local persistence, active recipe, checked rice')
  await desk.close()
  const phone=await start(320,568,true)
  await shot('06-mobile-welcome',true)
  await fits('phone welcome')
  await send('#open',dir+'/work.json')
  await page.waitForSelector('.dish.active')
  await fits('phone plan')
  await shot('07-mobile-plan')
  const visible=await $('.dish.active').boundingBox()
  assert(visible.y>=0&&visible.y+visible.height<=568)
  assert.equal(await $('.dish.active').getAttribute('data-dish'),ids[3])
  assert.equal(await $(input(ids[3])).inputValue(),'3')
  assert.equal(await $('#recipes .recipe-row').count(),5)
  log('PASS new mobile context restored all recipes and plan, selected dish on first screen',JSON.stringify(visible))
  await $(act('plus',ids[3])).tap()
  assert.equal(await $(input(ids[3])).inputValue(),'4')
  await $(input(ids[3])).fill('5')
  await $('#tabs [data-tab=list]').tap()
  await fits('phone list')
  await checkList('mobile',5)
  await page.waitForFunction(()=>document.querySelector('.toast').hidden)
  await shot('08-mobile-list',true)
  await $('#tabs [data-tab=plan]').tap()
  await shot('09-mobile-edited',true)
  await $('#tabs [data-tab=book]').tap()
  await shot('10-mobile-book',true)
  await click(act('preview',ids[0]))
  await shot('11-mobile-dialog')
  await fits('phone dialog')
  await click('dialog [data-action=close]')
  const mobileWork=JSON.parse(await download('#save','mobile-work.json'))
  assert.equal(mobileWork.plan.find(p=>p.id===ids[3]).servings,5)
  await phone.close()
  const other=await start(1024,768,false)
  await click('[data-action=all]')
  await fits('1024 sample set')
  await shot('12-small-desktop',true)
  assert.equal(await $('.dish').count(),4)
  await other.close()
  assert.deepEqual(errors,[])
  log('PASS all checks')
}
test().catch(async e=>{
  log('FAIL',e.stack)
  if(page&&!page.isClosed()) await shot('failure',true).catch(()=>{})
  process.exitCode=1
}).finally(async()=>{
  if(browser)await browser.close()
  server.closeAllConnections()
  await new Promise(resolve=>server.close(resolve))
  log('Closed browser and server')
})