const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const out='output/'+process.argv[2]
fs.mkdirSync(out,{recursive:true})
let b
const recipe={
 id:'dinner/粥',
 title:'香菇豆腐蛋花湯加蔥花搭配特製紅椒醬汁與青檸碎片拌飯',
 servings:3,
 ingredients:[
 {itemId:'a,b',name:'醬,"油"',variant:'無糖,薄鹽',quantity:0.1,unit:'ml'},
 {itemId:'a,b',name:'醬,"油"',variant:'無糖,薄鹽',quantity:0.2,unit:'ml'},
 {itemId:'soy',name:'醬,"油"',variant:'原味',quantity:1,unit:'ml'},
 {itemId:'egg',name:'蛋',variant:'',quantity:1,unit:'個'},
 {itemId:'dried',name:'乾燥杏鮑菇',variant:'乾燥研磨過篩特細碎菇粉',quantity:0.3333333,unit:'g'}
 ]}
async function check(p,id){
 await p.waitForTimeout(220)
 const w=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
 console.log('width',id,w)
 await p.screenshot({path:out+'/'+id+'.png'})
 assert.ok(w[0]<=w[1])
}
async function test(){
 b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--use-mock-keychain','--password-store=basic']})
 const p=await b.newPage({viewport:{width:991,height:730},acceptDownloads:true})
 p.setDefaultTimeout(3000)
 await p.goto('file://'+path.resolve('site/index.html'))
 await p.locator('#recipe-input').setInputFiles({name:'menu.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(recipe))})
 await p.locator('.dish .add').click()
 await check(p,'narrow')
 const [file]=await Promise.all([p.waitForEvent('download'),p.locator('#csv').click()])
 await file.saveAs(out+'/quoted.csv')
 const csv=fs.readFileSync(out+'/quoted.csv','utf8')
 console.log(csv)
 assert.equal(csv.split('\r\n')[1],'"a,b","醬,""油""","無糖,薄鹽",0.3,ml')
 console.log('PASS CSV quoting and decimal merging by ID and unit')
 await p.setViewportSize({width:320,height:568})
 await p.locator('#servings').fill('1')
 await p.locator('#servings').press('Enter')
 await check(p,'long-editor')
 await p.locator('[data-tab=shopping]').click()
 await check(p,'long-shopping')
 await p.locator('[data-tab=book]').click()
 await check(p,'long-book')
 await p.locator('#planned .remove').click()
 await p.locator('#undo').click()
 assert.equal(await p.locator('#servings').inputValue(),'1')
 assert.equal(await p.locator('#less').isDisabled(),true)
 await p.locator('#servings').fill('0')
 await p.locator('#servings').press('Enter')
 assert.equal(await p.locator('#servings').inputValue(),'1')
 await p.locator('#servings').fill('3')
 await p.locator('#servings').press('Enter')
 await p.locator('#open').click()
 await p.locator('#work-input').setInputFiles('output/trial/work.json')
 await p.locator('#yes').click()
 assert.equal(await p.locator('#recipe-title').textContent(),'香菇豆腐蛋花湯')
 await p.locator('#servings').focus()
 await p.setViewportSize({width:320,height:320})
 await p.locator('#servings').fill('7')
 await check(p,'short-viewport')
 await p.locator('#servings').press('Enter')
 await p.reload()
 assert.equal(await p.locator('#servings').inputValue(),'7')
 console.log('PASS file://, last recipe undo, minimum, workspace replacement, short viewport typing and reload')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(b)await b.close()})
