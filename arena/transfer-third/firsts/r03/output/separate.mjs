import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import http from 'node:http'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const run='separate'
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
 const p=await page(1280,780)
 for(const [i,f] of files.entries()){
   await upload(p,i?'#library .import':'#start .import',f)
   await p.waitForFunction(title=>document.querySelector('#title').textContent===title,recipes[i].title)
   if(i===2) continue
   await p.click('#add')
   await set(p,[3,1,0,3][i])
 }
 await p.locator('.choose').filter({hasText:'蔥花蛋拌飯'}).click()
 await set(p,5)
 const file=JSON.parse(await download(p,'#saveWork','middle.json'))
 assert.equal(file.recipes.length,4)
 assert.deepEqual(file.plan.map(i=>i.servings),[3,5,3])
 assert.equal(file.activeId,'egg-rice')
 const m=await page(320,520)
 await upload(m,'#openWork',path+'middle.json')
 await m.waitForSelector('#servings')
 await snap(m,'received')
 assert.equal(await m.inputValue('#servings'),'5')
 assert.equal(await m.textContent('#title'),'蔥花蛋拌飯')
 await m.tap('#less')
 const csv=await download(m,'#csv','middle.csv')
 assert(csv.includes('rice-white,白米,蓬萊米,505,g'))
 assert(csv.includes('egg,雞蛋,,5.5,個'))
 assert(csv.includes('soy-light,醬油,薄鹽,37.5,ml'))
 assert.deepEqual(JSON.parse(await download(m,'#original','middle-original.json')),recipes[1])
 check('Four successive imports; three planned recipes; middle recipe 5 servings at 320×520 on first receipt; reduced to 4 servings; exact 505 g rice, 5.5 eggs and 37.5 ml soy sauce; original recipe unchanged.')
} finally {
 fs.writeFileSync(path+'results.json',JSON.stringify({records,shots,errors},null,2))
 await browser.close()
 server.closeAllConnections()
 server.close()
}
