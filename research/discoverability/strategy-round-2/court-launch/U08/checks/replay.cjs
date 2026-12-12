// Run from this snapshot with Playwright on NODE_PATH.
const {chromium} = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const assert = require('node:assert/strict')

const site = path.resolve(__dirname, '../site')
const route = '/productive-ui/apps/court-score/'
const app = path.join(site, route)
const readMatch = name => JSON.parse(fs.readFileSync(path.join(app,name)))
const example = readMatch('match.json'), practice = readMatch('practice.json')
const output = path.join(__dirname, process.argv[2] || 'current')
fs.mkdirSync(output,{recursive:true})
const mime = {html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',ttf:'font/ttf',json:'application/json',jpg:'image/jpeg',md:'text/plain; charset=utf-8'}
const server = http.createServer((req,res)=>{
  const pathname = new URL(req.url,'http://localhost').pathname
  let file = path.join(site, pathname.endsWith('/') ? pathname+'index.html' : pathname)
  if (!file.startsWith(site+'/') || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200,{'Content-Type':mime[file.split('.').pop()] || 'text/plain'})
  res.end(fs.readFileSync(file))
})
const log = (label,value)=> {
  console.log('PASS',label,value??'')
  fs.appendFileSync(path.join(output,'observations.jsonl'),JSON.stringify({label,value})+'\n')
}
const errors = []
const shot = async (page,name,fullPage=true)=>{
  await page.evaluate(()=>document.fonts.ready)
  await page.screenshot({path:path.join(output,name+'.jpg'),quality:87,fullPage,animations:'disabled'})
}
async function fit(page,name) {
  const dim=await page.evaluate(()=>({
    w:innerWidth, h:innerHeight, bodyW:document.documentElement.scrollWidth,
    boardEnd:Math.round(document.querySelector('.board').getBoundingClientRect().bottom+scrollY),
    tapArea:[...document.querySelectorAll('.point')].map(el=>[el.offsetWidth,el.offsetHeight]),
    clipped:[...document.querySelectorAll('.point,.score,.flag,.edit,.files button,.try')].filter(el=>el.offsetWidth&&el.scrollWidth>el.offsetWidth+1).map(el=>[el.className,el.scrollWidth,el.offsetWidth])
  }))
  assert.equal(dim.bodyW,dim.w,name+' horizontal overflow')
  assert.deepEqual(dim.clipped,[],name+' clipped')
  log(name,dim)
}
const press = async(p,side,count=1,key='tap')=>{
  const button=p.locator('.point').nth(side)
  for(let i=0; i<count; i++) {
    if(key==='tap') await button.tap()
    else await button.press(key)
  }
}
const state = async (p,game,a,b,server,phase,label)=>{
  const actual=await p.evaluate(()=>[document.querySelector('#game').textContent,...Array.from(document.querySelectorAll('.score'),el=>Number(el.textContent)),...Array.from(document.querySelectorAll('.flag'),el=>el.textContent),document.querySelector('#phase').textContent])
  const flags=['','']
  flags[server]=phase==='Match complete'?'Winner':'Serving'
  assert.deepEqual(actual,['Game '+game,a,b,...flags,phase])
  log(label,actual)
}
const save = async(p,label)=>{
  let dl=p.waitForEvent('download')
  await p.locator('#download').tap()
  const transfer=await dl
  const file=path.join(output,label+'.json')
  await transfer.saveAs(file)
  return {name:transfer.suggestedFilename(),file,match:JSON.parse(fs.readFileSync(file))}
}
const send = async(p,file)=>{
  const chooser=p.waitForEvent('filechooser')
  await p.locator('#open').tap()
  await (await chooser).setFiles(file)
  const id=JSON.parse(fs.readFileSync(file)).matchId
  await p.waitForFunction(id=>localStorage.getItem('court-score:active')===id &&
    document.getElementById('readout').textContent.includes('Match opened.'),id)
}
const ready=async p=>{
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await p.evaluate(()=>document.fonts.ready)
}
const start=async(p,url)=>{
  await p.goto(url)
  await p.locator('#match').waitFor()
  await ready(p)
}
async function fillNew(p) {
  await p.locator('#new-match').tap()
  for(const [field,value] of Object.entries({player1:'June',player2:'Kai',event:'Club final',table:'8'})) await p.locator('[name='+field+']').fill(value)
  await p.locator('select').selectOption('B')
  await p.getByRole('button',{name:'Start match'}).tap()
  await p.getByText('Club final',{exact:true}).waitFor()
}
async function run() {
  await new Promise(done=>server.listen(0,'127.0.0.1',done))
  const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
  const url='http://127.0.0.1:'+server.address().port+route
  async function page(width,height,extra={}) {
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,...extra})
    p.setDefaultTimeout(4500)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
    return p
  }
  try {
    log('Chromium',browser.version())
    const staticPage=await page(390,640,{javaScriptEnabled:false})
    await staticPage.goto(url)
    const plain=await staticPage.locator('body').innerText()
    fs.writeFileSync(path.join(output,'without-js.txt'),plain+'\n')
    for (const term of ['best-of-three singles','10–10','JSON file','Serving','Source on GitHub']) assert(plain.includes(term),term)
    assert.equal(await staticPage.locator('.files').isVisible(),false)
    assert.equal(await staticPage.locator('#try').isVisible(),false)
    const links=await staticPage.locator('a').evaluateAll(list=>list.map(a=>[a.textContent.trim(),a.href]))
    const local=links.filter(([,href])=>href.startsWith(url))
    for (const [,href] of local) assert.equal((await staticPage.request.get(href)).status(),200)
    const schema=JSON.parse(await staticPage.locator('script[type="application/ld+json"]').textContent())
    assert.equal(schema.url,await staticPage.locator('link[rel=canonical]').getAttribute('href'))
    assert.equal(schema.screenshot,await staticPage.locator('meta[property="og:image"]').getAttribute('content'))
    assert.equal((await staticPage.request.get(url+'preview.jpg')).status(),200)
    log('static source and local links',{title:await staticPage.title(),canonical:schema.url,links})
    await shot(staticPage,'static-guide')
    await staticPage.close()

    const p=await page(390,640)
    const release=path.resolve(__dirname,'../release')
    const card=fs.readFileSync(path.join(release,'work-card.html'),'utf8')
    const sitemap=fs.readFileSync(path.join(release,'sitemap-entry.xml'),'utf8')
    assert(sitemap.includes('<loc>'+schema.url+'</loc>'))
    await p.setContent('<base href="'+new URL('../../work/',url).href+'">'+card)
    assert.equal(await p.locator('.work-card img').evaluate(img=>img.naturalWidth),1440)
    assert((await p.locator('.work-card').getAttribute('data-search')).includes('ping pong'))
    await p.getByRole('link',{name:'Court Score table tennis scoreboard'}).tap()
    await p.locator('#match').waitFor()
    await ready(p)
    assert.equal(p.url(),url)
    log('Local Work card opens scoreboard; sitemap matches canonical',schema.url)
    await state(p,1,0,0,1,'Best of 3','Friday ladder')
    await fit(p,'390 × 640 first visit')
    await shot(p,'phone')
    const cardArea=await p.locator('.point').first().boundingBox()
    await p.touchscreen.tap(cardArea.x+cardArea.width/2,cardArea.y+cardArea.height-5)
    await state(p,1,1,0,1,'Best of 3','whole card lower edge')
    await p.locator('#try').tap()
    await p.locator('#practice-tip').waitFor()
    await ready(p)
    assert.equal(p.url(),url+'?practice=deuce')
    await state(p,3,10,10,1,'Deuce','one tap to deuce')
    await fit(p,'390 × 640 trial')
    const download=p.waitForEvent('download')
    await p.locator('a[download]').tap()
    await (await download).saveAs(path.join(output,'deuce-download.json'))
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(output,'deuce-download.json'))),practice)
    log('59-rally practice file downloaded',practice.points.length)
    await p.evaluate(()=>window.scrollTo(0,0))
    await shot(p,'practice',false)
    await press(p,0)
    await state(p,3,11,10,0,'Match point','single-serve rotation')
    const exampleTransfer=await save(p,'practice-handoff')
    assert.deepEqual(exampleTransfer.match,{...practice,points:[...practice.points,'A']})
    await press(p,0)
    await state(p,3,12,10,0,'Match complete','two taps to finish')
    assert.equal(await p.locator('.point:disabled').count(),2)
    await p.locator('#undo').tap()
    await state(p,3,11,10,0,'Match point','practice undo')
    await p.reload()
    await p.locator('#match').waitFor()
    await state(p,3,10,10,1,'Deuce','practice resets on reload')
    await p.locator('#return').tap()
    await p.locator('#match').waitFor()
    await state(p,1,1,0,1,'Best of 3','live score intact after practice')

    const q=await page(320,480)
    await start(q,url)
    await fit(q,'320 × 480 first visit')
    await shot(q,'small',false)
    await send(q,exampleTransfer.file)
    await state(q,3,11,10,0,'Match point','phone two opens practice export')
    await shot(q,'second-phone',false)
    await q.locator('#undo').tap()
    await state(q,3,10,10,1,'Deuce','phone two undoes last point')
    await press(q,1,2)
    await state(q,3,10,12,1,'Match complete','phone two changes winner')
    await fit(q,'320 × 480 three game final')
    await shot(q,'short-final')
    await q.context().setOffline(true)
    await q.reload()
    await q.locator('#match').waitFor()
    await state(q,3,10,12,1,'Match complete','offline reload')
    await q.locator('#try').tap()
    await q.locator('#practice-tip').waitFor()
    await state(q,3,10,10,1,'Deuce','offline trial')
    await q.locator('#return').tap()
    await q.locator('#match').waitFor()
    await state(q,3,10,12,1,'Match complete','offline return')
    await q.context().setOffline(false)
    await p.locator('#try').tap()
    await p.locator('#practice-tip').waitFor()
    await fillNew(p)
    assert.equal(p.url(),url)
    await state(p,1,0,0,1,'Best of 3','New from practice')
    assert.equal(await p.locator('#table').innerText(),'Table 8')
    await press(p,0,2)
    await state(p,1,2,0,0,'Best of 3','two serves')
    await press(p,1,2)
    for(let i=0;i<8;i++){await press(p,0);await press(p,1)}
    await state(p,1,10,10,1,'Deuce','new match deuce')
    await press(p,0)
    await state(p,1,11,10,0,'Game point','game point')
    await press(p,0)
    await state(p,2,0,0,0,'Best of 3','automatic game transition')
    await p.locator('#undo').tap()
    await state(p,1,11,10,0,'Game point','undo over a game boundary')
    await press(p,0)
    await press(p,1,11)
    await state(p,3,0,0,1,'Best of 3','third game opener')
    await p.locator('.edit').first().tap()
    await p.locator('#name').fill('June Hsu')
    await p.getByRole('button',{name:'Save name'}).tap()
    await press(p,0,10)
    await state(p,3,10,0,0,'Match point','third game match point')
    const handoff=await save(p,'live-handoff')
    assert.deepEqual(handoff.match.players,[{id:'A',name:'June Hsu'},{id:'B',name:'Kai'}])
    assert.deepEqual(handoff.match.points,[...'AABB'+'AB'.repeat(8)+'AA'+'B'.repeat(11)+'A'.repeat(10)])
    assert.equal(handoff.match.firstServer,'B')
    assert.equal(handoff.match.table,8)
    assert.equal(handoff.match.event,'Club final')
    await q.locator('#try').tap()
    await q.locator('#practice-tip').waitFor()
    await send(q,handoff.file)
    assert.equal(q.url(),url)
    await state(q,3,10,0,0,'Match point','Open from trial')
    assert.deepEqual((await save(q,'reopened')).match,handoff.match)
    log('handoff field equality and rally order',handoff.match.points.length)
    await press(q,0)
    await q.reload()
    await q.locator('#match').waitFor()
    await state(q,3,11,0,0,'Match complete','live winner reload')
    assert.equal(await q.locator('.point:disabled').count(),2)
    await q.locator('#undo').tap()
    assert.equal(await q.locator('#player-0').textContent(),'June Hsu')
    assert.deepEqual((await save(q,'after-undo')).match,handoff.match)
    await press(q,1)
    await state(q,3,10,1,0,'Match point','correction retained and scoring continues')
    const d=await page(1440,900)
    await start(d,url)
    await fit(d,'1440 × 900 first visit')
    const source=await (await d.request.get(url+'README.md')).text()
    for (const match of source.matchAll(/\]\(([^)#:/]+)\)/g)) {
      if(match[1].startsWith('../')) continue
      assert.equal((await d.request.get(url+match[1])).status(),200,match[1])
    }
    assert(source.includes(schema.url+'?practice=deuce'))
    log('app-local README links and published trial destination',schema.url+'?practice=deuce')
    await shot(d,'desktop')
    await press(d,0,1,'Enter')
    await press(d,1,1,'Space')
    await state(d,1,1,1,0,'Best of 3','keyboard Enter and Space')
    await d.locator('#undo').press('Enter')
    await state(d,1,1,0,1,'Best of 3','keyboard undo')
    await send(d,path.join(app,'match.json'))
    assert.deepEqual((await save(d,'original')).match,example)
    log('original untouched sample round trip',example.matchId)
    const long=path.join(output,'extended.json')
    fs.writeFileSync(long,JSON.stringify({...example,matchId:'extended',points:[...'AB'.repeat(100)]}))
    await send(d,long)
    await state(d,1,100,100,1,'Deuce','long deuce')
    for (const [width,height] of [[1440,900],[390,640],[320,480]]) {
      await d.setViewportSize({width,height})
      await fit(d,width+' extended')
      await d.evaluate(()=>document.documentElement.style.fontSize='125%')
      await fit(d,width+' extended at 125%')
      await d.evaluate(()=>document.documentElement.style.fontSize='')
    }
    assert.deepEqual(errors,[])
    log('No uncaught exceptions or local HTTP errors',errors)
  } finally {await browser.close()}
}
run().catch(e=>{console.error('FAIL',e);process.exitCode=1}).finally(()=>server.close())
