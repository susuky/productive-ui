import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import http from 'node:http'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const run=process.argv[2]||'first'
const path='output/'+run+'/'
fs.mkdirSync(path,{recursive:true})
const server=http.createServer((req,res)=>{
  const file=decodeURIComponent(req.url.split('?')[0].split('/').at(-1))||'index.html'
  const type={js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',json:'application/json'}[file.split('.').at(-1)]
  if(!fs.existsSync('site/'+file)||!type){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',type+'; charset=utf-8')
  res.end(fs.readFileSync('site/'+file))
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const base='http://127.0.0.1:'+server.address().port+'/family/weekend/'
const browser=await chromium.launch({args:['--disable-gpu']})
const shots=[]
const records=[]
const errors=[]
function check(s){console.log(s);records.push(s)}
const snap=async(p,name)=>{
  await p.screenshot({path:path+name+'.png'})
  shots.push(name)
}
const files=['chicken-rice','egg-rice','mushroom-omelet','tofu-soup'].map(id=>'input/samples/'+id+'.json')
const recipes=files.map(f=>JSON.parse(fs.readFileSync(f)))
async function page(width,height) {
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<=390,isMobile:width<=390,locale:'zh-TW'})
  const p=await ctx.newPage()
  p.setDefaultTimeout(3500)
  p.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)})
  await p.goto(base+'index.html?source=weekend')
  await p.waitForSelector('#start')
  await p.evaluate(()=>navigator.serviceWorker.ready)
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
  return p
}
async function upload(p,selector,files) {
  const chosen=p.waitForEvent('filechooser')
  await p.locator(selector).click()
  await (await chosen).setFiles(files)
}
async function download(p,selector,name) {
  const pending=p.waitForEvent('download')
  await p.locator(selector).click()
  const file=await pending
  await file.saveAs(path+name)
  return fs.readFileSync(path+name,'utf8')
}
async function audit(p,label,zoom=false) {
  const result=await p.evaluate(auditInterface)
  const axe=await new AxeBuilder({page:p}).analyze()
  const small=axe.violations.map(r=>[r.id,r.nodes.map(n=>n.target).slice(0,4)])
  console.log(label,'audit',result.findings.length,result.findings.slice(0,2),'axe',small)
  fs.writeFileSync(path+label+'-audit.json',JSON.stringify({result,violations:axe.violations},null,2))
  if(zoom)for(const opt of [2,{factor:2,includeRoot:false}]) {
    const z=label+(opt===2?'-root':'-fixed')
    await p.evaluate(enlargeText,opt)
    const enlarged=await p.evaluate(auditInterface)
    await snap(p,z)
    console.log(z,enlarged.findings.length,enlarged.findings.slice(0,2))
    fs.writeFileSync(path+z+'-audit.json',JSON.stringify(enlarged,null,2))
    await p.evaluate(restoreText)
  }
}
async function set(p,value) {
  await p.locator('#servings').fill(String(value))
  await p.keyboard.press('Enter')
}
function matches(csv,expected) {
  const rows=csv.trim().split(/\r?\n/)
  assert.equal(rows.shift(),'itemId,name,variant,quantity,unit')
  assert.deepEqual(rows.sort(),expected.sort())
}
function plannedCSV(soup) {
  return ['rice-white,白米,蓬萊米,295,g','chicken-thigh,雞腿肉,去骨,360,g',
    'shiitake-fresh,香菇,新鮮,120,g','soy-light,醬油,薄鹽,28.75,ml',
    'water,水,,'+(325+soup*240)+',ml','egg,雞蛋,,'+(3+soup/2)+',個',
    'scallion,青蔥,,'+(12+soup*4)+',g','shiitake-fresh,香菇,新鮮,3,個',
    'olive-oil,橄欖油,,5,ml','tofu-soft,豆腐,嫩豆腐,'+(70*soup)+',g',
    'shiitake-dried,香菇,乾燥,'+(3*soup)+',g','pepper-white,白胡椒粉,,'+(soup*.125)+',g']
}
try {
 const p=await page(1360,850)
 await snap(p,'empty')
 await audit(p,'start')
 await upload(p,'#start .import',files)
 await p.waitForSelector('#add')
 await snap(p,'unplanned')
 await audit(p,'unplanned')
 await p.click('#add')
 await set(p,3)
 const plus=i=>p.getByRole('button',{name:'加入備餐「'+recipes[i].title+'」'}).click()
 await plus(1)
 await p.click('#less')
 await plus(2)
 await plus(3)
 await p.click('#less')
 assert.equal(await p.inputValue('#servings'),'3')
 await snap(p,'desk')
 const original=await download(p,'#original','source.json')
 assert.deepEqual(JSON.parse(original),recipes[3])
 matches(await download(p,'#csv','desktop.csv'),plannedCSV(3))
 check('Original and all 12 CSV rows match for chicken 3 / egg 1 / omelet 1 / soup 3.')
 await p.click('#remove')
 assert.equal(await p.locator('#shopping li').count(),9)
 await p.click('#restore')
 assert.equal(await p.inputValue('#servings'),'3')
 await p.reload()
 await p.waitForSelector('#servings')
 assert.equal(await p.inputValue('#servings'),'3')
 await p.context().setOffline(true)
 await p.reload()
 await p.waitForSelector('#servings')
 const work=JSON.parse(await download(p,'#saveWork','desktop.json'))
 assert.deepEqual(work.recipes,recipes)
 assert.equal(work.activeId,'tofu-soup')
 assert.deepEqual(work.plan.map(i=>i.servings),[3,1,1,3])
 check('Undo, autosave, offline reload at nested URL and independent JSON export passed.')
 await p.context().setOffline(false)
 const m=await page(320,568)
 await snap(m,'phone-empty')
 await m.context().setOffline(true)
 await upload(m,'#openWork',path+'desktop.json')
 await m.waitForSelector('#servings')
 await snap(m,'phone')
 for(const sel of ['#title','#servings','#more','#csv']) {
   const r=await m.locator(sel).boundingBox()
   assert(r&&r.y>=0&&r.y+r.height<=568&&r.x>=0&&r.x+r.width<=320)
 }
 assert.equal(await m.inputValue('#servings'),'3')
 assert.equal(await m.textContent('#title'),recipes[3].title)
 await m.tap('#more')
 matches(await download(m,'#csv','mobile.csv'),plannedCSV(4))
 await m.tap('#showFiles')
 const next=JSON.parse(await download(m,'#saveWork','phone.json'))
 assert.deepEqual(next.plan.map(i=>i.servings),[3,1,1,4])
 check('320×568 offline receipt, selection, servings, visible CSV, touch +1 and updated 12 CSV rows passed.')
 await m.context().setOffline(false)
 await m.tap('#showLibrary')
 await snap(m,'drawer')
 await audit(m,'drawer')
 await m.tap('#closeLibrary')
 await audit(p,'desk',true)
 await audit(m,'mobile',true)
 await m.setViewportSize({width:390,height:780})
 await snap(m,'widephone')
 await m.tap('#toggle')
 await snap(m,'opened')
 await audit(m,'open-details')
 await m.tap('#toggle')
 await m.tap('#showLibrary')
 await m.locator('.choose').filter({hasText:recipes[1].title}).tap()
 await m.tap('#more')
 await m.tap('#remove')
 await m.reload()
 await m.waitForSelector('#restore')
 await m.tap('#restore')
 assert.equal(await m.inputValue('#servings'),'2')
 await m.tap('#less')
 await m.tap('#shopping li:first-child .name')
 await m.reload()
 assert(await m.locator('#shopping input').first().isChecked())
 const before=await m.locator('#shopping li:first-child').innerText()
 await m.tap('#more')
 assert(await m.locator('#shopping input').first().isChecked())
 check('Phone drawer selection, remove/restore after reload, touch labels, checked row persists across unrelated portion edit.')
 const other=await page(320,568)
 await upload(other,'#openWork',path+'phone.json')
 await other.waitForSelector('#servings')
 assert.equal(await other.inputValue('#servings'),'4')
 await other.tap('#less')
 matches(await download(other,'#csv','third.csv'),plannedCSV(3))
 await other.tap('#remove')
 await other.tap('#showLibrary')
 await other.locator('.choose').filter({hasText:recipes[0].title}).tap()
 await other.tap('#showFiles')
 const back=JSON.parse(await download(other,'#saveWork','partial.json'))
 assert.equal(back.recipes.length,4)
 assert.equal(back.plan.length,3)
 assert.equal(back.activeId,recipes[0].id)
 await upload(p,'#openWork',path+'partial.json')
 await p.waitForSelector('#replace')
 await p.locator('#replace button[value="yes"]').click()
 await p.waitForFunction(()=>document.querySelector('#title').textContent==='香菇雞肉炊飯')
 assert.equal(await p.inputValue('#servings'),'3')
 assert.equal(await p.locator('.book').count(),4)
 await p.click('#restore')
 matches(await download(p,'#csv','restored.csv'),plannedCSV(3))
 check('Return from mobile, transfer with unplanned recipe and non-final selection, then Undo restored all quantities.')
 for(const width of [320,390,700,701,768,1010,1011,1100,1278,1440]) {
   await p.setViewportSize({width,height:680})
   await p.waitForTimeout(40)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(width===701||width===1011)await snap(p,'bp-'+width)
 }
 await p.setViewportSize({width:1360,height:850})
 await p.keyboard.press('Tab')
 await p.focus('#servings')
 await p.keyboard.press('ArrowUp')
 assert.equal(await p.inputValue('#servings'),'4')
 await set(p,3)
 const fake={name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{bad')}
 await upload(p,'#library .import',fake)
 await p.waitForSelector('#notice')
 assert.equal(await p.inputValue('#servings'),'3')
 await p.click('#notice button')
 const source={
   title:'味噌湯・特製',id:'stock',servings:3,
   ingredients:[{itemId:'salt',name:'鹽,白',variant:'A"B',quantity:.1,unit:'g'},
                {itemId:'salt',name:'鹽,白',variant:'A"B',quantity:.2,unit:'g'},
                {itemId:'salt-other',name:'鹽,白',variant:'A"B',quantity:.75,unit:'g'}]
 }
 await upload(p,'#library .import',{name:'custom.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(source))})
 await p.waitForSelector('#add')
 await p.click('#add')
 await set(p,1.5)
 const custom=await download(p,'#csv','custom.csv')
 assert(custom.includes('salt,"鹽,白","A""B",0.15,g')&&custom.includes('salt-other,"鹽,白","A""B",0.375,g'))
 assert.deepEqual(JSON.parse(await download(p,'#original','custom-original.json')),source)
 check('320–1440px reflow, keyboard stepper, rejected malformed file, decimal input, repeated rows, duplicate names and CSV quote escaping passed.')
 await p.evaluate(()=>{window.normalSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('test quota')}})
 await p.click('#more')
 await p.waitForSelector('#writeFailure')
 await p.evaluate(()=>{Storage.prototype.setItem=window.normalSet})
 await p.click('#retry')
 await p.reload()
 assert.equal(await p.inputValue('#servings'),'2.5')
 check('Failed storage warning, retry and newest value after reload passed.')

 assert.deepEqual(errors,[])
 check('No page errors')
}finally{
  fs.writeFileSync(path+'results.json',JSON.stringify({shots,records,errors},null,2))
  await browser.close()
  server.closeAllConnections()
  server.close()
}

