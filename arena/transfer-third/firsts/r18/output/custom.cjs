const fs=require('node:fs')
const assert=require('node:assert/strict')
const dest='output/'+process.argv[2]
fs.mkdirSync(dest,{recursive:true})
const custom={branches:[{name:'北區',stops:[{name:'南街',books:[{title:'測試',shelf:'03',copies:0,reserved:null}]}]}], '0':{'a.b':{'key[1]':'03'}},a:{b:{'key[1]':false}},'測試.資料':[{'':null,'複本':2,'巷號':'07'}]}
const create=(name,data)=>{const file=dest+'/'+name+'.json';fs.writeFileSync(file,JSON.stringify(data));return file}
const save=async(p,name,id='download')=>{
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#'+id).click()])
 const path=dest+'/'+name+'.json'
 await d.saveAs(path)
 return JSON.parse(fs.readFileSync(path))
}
const input=async(p,data,id='file')=>{
 const name='custom'+Math.floor(Math.random()*10000)
 await p.locator('#'+id).setInputFiles(create(name,data))
 await p.waitForTimeout(190)
}
const mode=async(p,name)=>{
 await p.locator('button.jsoneditor-modes').click()
 await p.locator('.jsoneditor-type-modes').filter({hasText:name}).click()
 await p.waitForTimeout(130)
}
require('./run.cjs')(async open=>{
 const p=await open(1040,650)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 try {
 await input(p,custom)
 assert.deepEqual(await save(p,'own'),custom)
 await p.locator('button.jsoneditor-expand-all').click()
 const keys=p.locator('.jsoneditor-field').filter({hasText:'key[1]'})
 await keys.first().click()
 await p.locator('#note').fill('字串層級含句號')
 await keys.nth(1).click()
 await p.locator('#note').fill('巢狀的布林欄位')
 await p.locator('.jsoneditor-field').filter({hasText:'複本'}).click()
 const addresses=await save(p,'saved','export')
 console.log('addresses',addresses.bookmarks,addresses.selectedPath)
 assert.deepEqual(addresses.bookmarks,[{path:['0','a.b','key[1]'],note:'字串層級含句號'},{path:['a','b','key[1]'],note:'巢狀的布林欄位'}])
 assert.deepEqual(addresses.selectedPath,['測試.資料',0,'複本'])
 await p.reload()
 assert.equal(await p.locator('.current-row .jsoneditor-number').textContent(),'2')
 assert.equal(await p.locator('#note').inputValue(),'')
 await p.locator('.bookmark').first().click()
 assert.equal(await p.locator('#note').inputValue(),'字串層級含句號')
 assert.equal(await p.locator('#info .value').textContent(),'"03"')
 await mode(p,'Code')
 await p.locator('.ace_content').first().click()
 await p.keyboard.press('Control+a')
 await p.keyboard.insertText('invalid json')
 let count=0
 p.on('download',()=>count++)
 await p.locator('#export').click()
 await p.waitForTimeout(200)
 assert.equal(count,0)
 assert.ok(await p.locator('#message').isVisible())
 await p.screenshot({path:dest+'/invalid.png'})
 await p.locator('.ace_content').first().click()
 await p.keyboard.press('Control+a')
 await p.keyboard.insertText(JSON.stringify(custom))
 await p.waitForTimeout(390)
 assert.deepEqual(await p.evaluate(()=>JSON.parse(editor.getText())),custom)
 await p.locator('.bookmark').last().click()
 await p.waitForTimeout(180)
 assert.equal(await p.locator('#info .value').textContent(),'false')
 assert.equal(await p.locator('.current-row .jsoneditor-boolean').textContent(),'false')
 await p.screenshot({path:dest+'/restore.png'})
 console.log('invalid code blocked, Code → Tree via bookmark OK')
 await mode(p,'Code')
 await input(p,{fresh:true})
 assert.equal(await p.locator('.bookmark').count(),0)
 assert.deepEqual(await save(p,'fresh'),{fresh:true})
 const roots=[false,null,0,'03',[{n:null},'西區',false],{}]
 for(let i=0;i<roots.length;i++){
   await input(p,roots[i])
   const actual=await save(p,'root'+i)
   await p.reload()
   const restored=await save(p,'restored'+i)
   console.log('root',roots[i],'export',actual,'restored',restored)
   assert.deepEqual(actual,roots[i]); assert.deepEqual(restored,roots[i])
 }
 assert.deepEqual(errors,[])
 console.log('PASS custom, primitive roots, mode change, no page errors')
 } catch(e){await p.screenshot({path:dest+'/failed.png'});console.log(errors);throw e}
})
