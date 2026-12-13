const assert=require('node:assert/strict')
const fs=require('node:fs')
const input={
  '工作/站.名~': [ {'0':'03', '帳.冊[0]':null, '重複':false}, {'0':0, '帳.冊[0]':'左 / 右 📖', '重複':true} ],
  '': '',
  '使用者': '未命名',
  '長欄名_有中文和數字_01_02_03_04_05_06_07_08_09': '很長很長的自訂內容 abcdefghijklmnopqrstuvwxyz 01234567890'
}
const output=[]
function ok(t){console.log('OK',t);output.push(t);fs.writeFileSync('output/custom.txt',output.join('\n')+'\n')}
async function load(p,data,work=false){
 await p.setInputFiles(work?'#work-file':'#file',{name:'自備資料.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 await p.waitForTimeout(100)
}
async function save(p,work=false){
 const [d]=await Promise.all([p.waitForEvent('download'),p.click(work?'#export-work':'#download')])
 return JSON.parse(fs.readFileSync(await d.path(),'utf8'))
}
async function change(p,mode){
 await p.click('button.jsoneditor-modes')
 await p.locator('.jsoneditor-type-modes').filter({hasText:mode}).click()
 await p.waitForTimeout(180)
}
async function shot(p,s){await p.waitForTimeout(180);await p.screenshot({path:'output/'+s+'.png'})}
require('./open.cjs')(async (open,errors)=>{
 const p=await open(1160,740)
 try{
 await p.click('#toggle');await p.fill('#note','測試')
 await load(p,input)
 assert.equal(await p.innerText('#filename'),'自備資料.json')
 assert.equal(await p.locator('.saved').count(),0)
 await p.click('button.jsoneditor-expand-all')
 const keys=p.locator('.jsoneditor-field')
 await keys.filter({hasText:/^0$/}).first().click()
 assert.equal(await p.innerText('#field-value'),'"03"')
 await p.click('#toggle')
 await p.fill('#note','第一站字串')
 await keys.filter({hasText:/^0$/}).last().click()
 assert.equal(await p.innerText('#field-value'),'0')
 await p.click('#toggle')
 await p.fill('#note','第二站數字')
 await keys.filter({hasText:'帳.冊'}).first().click()
 assert.equal(await p.innerText('#field-value'),'null')
 await p.click('#toggle')
 await p.fill('#note','空值')
 await keys.filter({hasText:'重複'}).last().click()
 assert.equal(await p.innerText('#field-value'),'true')
 await p.click('#toggle')
 await p.fill('#note','布林')
 await keys.filter({hasText:'帳.冊'}).last().click()
 const work=await save(p,true)
 assert.deepEqual(work.selection,['工作/站.名~',1,'帳.冊[0]'])
 assert.deepEqual(work.bookmarks.map(m=>m.path),[
   ['工作/站.名~',0,'0'],['工作/站.名~',1,'0'],['工作/站.名~',0,'帳.冊[0]'],['工作/站.名~',1,'重複']
 ])
 assert.deepEqual(await save(p),input)
 await p.reload()
 await load(p,work,true)
 assert.equal(await p.innerText('#field-value'),'"左 / 右 📖"')
 assert.equal(await p.isVisible('#note'),false)
 await p.locator('.saved').first().click()
 assert.equal(await p.inputValue('#note'),'第一站字串')
 await shot(p,'custom')
 ok('自備 JSON 載入清除舊書籤。混合斜線、點、波浪號、中括號、數字鍵與陣列索引往返正確，還原未加書籤的最後欄位。')
 await p.click('button.jsoneditor-expand-all')
 await keys.filter({hasText:'長欄名'}).click()
 await p.click('#toggle');await p.fill('#note','長筆記 '.repeat(20))
 const m=await open(320,568,true)
 await load(m,await save(p,true),true)
 await shot(m,'long')
 console.log('long',await m.evaluate(()=>({viewport:[innerWidth,innerHeight],s:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],panel:[document.querySelector('#current').clientHeight,document.querySelector('#current').scrollHeight],note:document.querySelector('#note').getBoundingClientRect().toJSON()})))
 await m.setViewportSize({width:360,height:334})
 await m.focus('#note')
 await shot(m,'short')
 await change(p,'Code')
 await p.locator('.ace_content').click()
 await p.keyboard.press('Control+a');await p.keyboard.insertText('{"bad": }')
 await p.waitForTimeout(200)
 await p.click('#export-work')
 assert.ok(await p.isVisible('#error'))
 await load(p,input)
 assert.deepEqual(await save(p),input)
 assert.equal(await p.isVisible('#error'),false)
 ok('Code 語法錯誤阻止匯出且顯示提示，重新載入正確文件後恢復')
 for(const value of [[null,0,'05',true],{},[],null,'字串',false,0]){
 await load(p,value)
 assert.deepEqual(await save(p),value)
 }
 ok('原 JSON 下載涵蓋陣列、空物件、空陣列、null、字串、false 和 0 作為根節點')
 assert.deepEqual(errors,[])
 }catch(e){await shot(p,'custom-failure');throw e}
})
