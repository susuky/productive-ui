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
  const phone=await start(320,568,true)
  await send('#open','output/first/work.json')
  await page.waitForSelector('.dish.active')
  await shot('toolbars')
  const labels=await $('.work button').allInnerTexts()
  log('Phone work buttons',JSON.stringify(labels))
  assert(labels.every(s=>s.trim().length>0),'Visible work button labels on small screen')
  for(const width of [320,360,375,390,430,640]){
    await page.setViewportSize({width,height:650})
    await fits('work controls '+width)
    assert.equal(await $('#plan .section-title').isVisible(),false)
    await $(input(ids[3])).fill('123')
    await $(input(ids[3])).press('Enter')
    assert(await $(input(ids[3])).evaluate(n=>n.scrollWidth<=n.clientWidth+1))
    await $(input(ids[3])).fill('3')
    await $(input(ids[3])).press('Enter')
  }
  await page.setViewportSize({width:320,height:568})
  await $(act('remove',ids[3])).tap()
  await shot('removed')
  await $('#undo').tap()
  assert.equal(await $(input(ids[3])).inputValue(),'3')
  await $('#tabs [data-tab=book]').tap()
  await send('#book [data-action=import]',{name:'wrong.json',mimeType:'application/json',buffer:Buffer.from('{bad')})
  await page.waitForSelector('.toast.error')
  assert.equal(await $('#recipes .recipe-row').count(),5)
  await shot('invalid')
  log('PASS mobile labels, plan height, servings visibility, undo, invalid file preserved collection')
  await phone.close()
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