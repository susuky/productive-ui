const assert=require('node:assert/strict'),fs=require('node:fs')
const sample={'0':{'a.b':[{'欄 / ~':false},{'欄 / ~':'03'},{'欄 / ~':null}]},'records':[{'name':'甲','copies':12},{'name':'乙','copies':20}],'特殊🧡':['⛵',true,3.42,null,[]]}
const folder='output/'+process.argv[2]+'/'
fs.mkdirSync(folder,{recursive:true})
const src=folder+'own.json'
fs.writeFileSync(src,JSON.stringify(sample))
const read=async p=>await p.evaluate(()=>[work.selection,document.getElementById('value').textContent,document.querySelector('#note').value,work.bookmarks])
const write=async (p,btn='download')=>{
 const saved=p.waitForEvent('download')
 await p.locator('#'+btn).click()
 const d=await saved
 const to=folder+'copy-'+d.suggestedFilename()
 await d.saveAs(to)
 return [to,JSON.parse(fs.readFileSync(to))]
}
const load=async(p,name,work=false)=>{
 const f=p.waitForEvent('filechooser')
 await p.locator(work?'#import':'#open').click()
 await (await f).setFiles(name)
 await p.waitForTimeout(100)
}
require('./browser.cjs')(async(create,root)=>{
 const p=await create(1220,680)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(root+'site/')
 try{
 await load(p,src)
 await p.locator('.jsoneditor-expand-all').click()
 const keys=p.locator('.jsoneditor-field').filter({hasText:'欄 / ~'})
 for(let i=0;i<3;i++){
  await keys.nth(i).click()
  await p.locator('#toggle').click()
  await p.locator('#note').fill('引用 '+i+' 示例\\n📚')
  const info=await read(p)
  console.log('path',info.slice(0,3))
  assert.deepEqual(info[0],['0','a.b',i,'欄 / ~'])
 }
 await p.locator('.jsoneditor-collapse-all').click()
 await p.locator('#marks button').nth(1).press('Enter')
 assert.equal(await p.locator('.here .jsoneditor-value').innerText(),'03')
 await p.locator('#marks button').nth(2).click()
 assert.equal(await p.locator('.here .jsoneditor-value').innerText(),'null')
 const [,doc]=await write(p)
 assert.deepEqual(doc,sample)
 const [name,data]=await write(p,'export')
 await load(p,src)
 assert.equal((await read(p))[3].length,0)
 await load(p,name,true)
 assert.deepEqual((await read(p))[3],data.bookmarks)
 await load(p,src,true)
 assert.ok(await p.locator('#message').isVisible())
 assert.deepEqual((await read(p))[3],data.bookmarks)
 await load(p,{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{bad')})
 assert.ok(await p.locator('#message').isVisible())
 assert.deepEqual((await read(p))[3],data.bookmarks)
 console.log('custom transfer OK')
 await load(p,name,true)
 await p.locator('button.jsoneditor-modes').click()
 await p.getByText('Code',{exact:true}).first().click()
 await p.locator('.ace_content').click({position:{x:65,y:50}})
 await p.keyboard.press('Control+a');await p.keyboard.insertText('{"bad":"X"')
 await p.locator('#export').click()
 await p.waitForTimeout(150)
 assert.ok(await p.locator('#message').isVisible())
 await p.reload()
 assert.equal(await p.evaluate(()=>editor.getText()),'{"bad":"X"')
 await p.locator('.ace_content').click({position:{x:65,y:50}})
 await p.keyboard.press('Control+a');await p.keyboard.insertText(JSON.stringify(sample))
 assert.deepEqual((await write(p))[1],sample)
 console.log('draft + retry OK')
 for(const val of [null,false,'0123',-12.5,[]]){
   await load(p,{name:'scalar.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(val))})
   const [,d]=await write(p)
   console.log('scalar',JSON.stringify(val),JSON.stringify(d))
   assert.deepEqual(d,val)
 }
 assert.deepEqual(errors,[])
 } catch(err){await p.screenshot({path:folder+'failure.png'});throw err}
})
