import {run} from './runtime.mjs'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const v=process.argv[2]||'first'
const tests=[
  {title:'一',items:[{name:'東港', 'a.b':'03','x/y':false,k:null,'繁體中文🌳':1},{name:'東港','a.b':'02','x/y':true,k:null,'繁體中文🌳':2}]},
  [{0:'03',name:'中山'}, {0:'04',name:'南區'}],0,null,false,'03',[],{}
]
const errors=[]
await run('site',async(browser,url)=>{
const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,acceptDownloads:true})
p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
p.setDefaultTimeout(2200)
await p.goto(url)
async function save(id,name){
 const file=p.waitForEvent('download')
 await p.locator('#'+id).tap()
 const d=await file,path='output/'+v+'-edge-'+name+'.json'
 await d.saveAs(path)
 return JSON.parse(await fs.readFile(path))
}
async function inspect(){
 console.log('UI',await p.evaluate(()=>[document.getElementById('target').innerText,document.querySelector('[data-active]')?.node?.getPath(),document.getElementById('note').value,document.querySelector('#message').innerText]))
}
try{
 for(const [i,doc] of tests.entries()){
   const file='output/'+v+'-edge-input-'+i+'.json'
   await fs.writeFile(file,JSON.stringify(doc))
   await p.locator('#file').setInputFiles(file)
   await p.waitForTimeout(90)
   console.log('Raw',i)
   await inspect()
   const raw=await save('download','raw-'+i)
   assert.deepEqual(raw,doc)
   if (i>1) continue
   await p.locator('.jsoneditor-expand-all').tap()
   const fields=p.locator('.jsoneditor-field')
   if(i===0){
    await fields.getByText('a.b',{exact:true}).count()
    for(const [num,key] of ['a.b','x/y','k','繁體中文🌳'].entries()){
      const field=fields.filter({hasText:key}).first()
      await field.tap()
      await inspect()
      assert.equal(await p.locator('#target .data-key').innerText(),key)
      await p.locator('#toggle').tap()
      await p.locator('#note').fill('記錄 '+num)
    }
    await fields.filter({hasText:'a.b'}).last().tap()
    await inspect()
    const work=await save('export','with-note')
    console.log('typed',work.bookmarks,work.selectedPath)
    assert.deepEqual(work.selectedPath,['items',1,'a.b'])
    assert.equal(work.bookmarks.length,4)
    assert.deepEqual(work.document,doc)
    await p.locator('#work-file').setInputFiles('output/'+v+'-edge-with-note.json')
    await p.waitForTimeout(80)
    await inspect()
    assert.equal(await p.locator('#note').isVisible(),false)
    await p.locator('#show-list').tap()
    await p.locator('.bookmark').nth(1).tap()
    assert.equal(await p.locator('#note').inputValue(),'記錄 1')
    await p.screenshot({path:'output/'+v+'-boolean.png'})
    await p.locator('[data-active] input[type=checkbox]').tap()
    const updated=await save('download','boolean')
    assert.equal(updated.items[0]['x/y'],true)
    console.log('boolean tree immediate update passed')
   }else{
     await p.getByText('04',{exact:true}).first().tap()
     await inspect()
     await p.locator('#toggle').tap()
     const work=await save('export','numeric-key')
     assert.deepEqual(work.selectedPath,[1,'0'])
     assert.deepEqual(work.bookmarks[0].path,[1,'0'])
   }
 }
 assert.deepEqual(errors,[])
 console.log('PASS generic, typed paths, note selection, raw scalars')
}catch(e){await p.screenshot({path:'output/'+v+'-edge-failure.png'});throw e}
})
