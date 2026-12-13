const run = require('./harness.cjs')
const fs=require('node:fs')
const path=require('node:path')
const assert = require('node:assert/strict')
const statuses=[]
const at=(w,name)=>path.join(__dirname,w+'-'+name)
const detail=page=>page.evaluate(()=>{
  const canvas=window.svgEditor.svgCanvas
  const attrs=id=>Object.fromEntries([...document.getElementById(id).attributes].map(a=>[a.name,a.value]))
  const work=document.getElementById('workarea')
  const sail=document.getElementById('mainsail')
  return {
    u:canvas.undoMgr.getUndoStackSize(), r:canvas.undoMgr.getRedoStackSize(),
    selected:canvas.getSelectedElements().filter(Boolean).map(x=>x.id),
    w:[work.clientWidth,work.clientHeight], dims:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
    main:attrs('mainsail'),jib:attrs('jib'),sea:attrs('sea'),sun:attrs('sun'),sky:attrs('sky'),
    visible:getComputedStyle(sail).fill
  }
})
const report=(part,s)=>console.log(part,s.u,s.r,s.selected,s.w,s.dims,s.main.fill,s.jib.fill,s.visible)
run(async open=>{
  for(const [w,h] of [[320,480],[390,640],[1360,810]]){
    const page=await open(w,h)
    const phone=w<700
    const action=page.action
    const field=(name,value)=>page.locator('#'+name).fill(value)
    const point=async(id,x,y,shift=false)=>{
      const box=await page.locator('#'+id).boundingBox()
      if(shift)await page.keyboard.down('Shift')
      await (phone ? page.touchscreen.tap(box.x+box.width*x,box.y+box.height*y):page.mouse.click(box.x+box.width*x,box.y+box.height*y))
      if(shift)await page.keyboard.up('Shift')
      await page.waitForTimeout(125)
    }
    const add=async value=>{await field('hex',value);await action('#add')}
    const download=async(selector,name)=>{
      const promised=page.waitForEvent('download',{timeout:5000})
      await action(selector)
      const file=await promised
      console.log('download',file.suggestedFilename())
      await file.saveAs(at(w,name))
    }
    console.log('BEGIN',w,h)
    let stage='open'
    try{
      await page.load()
      await page.shot('opened')
      const original=await detail(page)
      report('loaded',original)
      stage='select'
      await point('mainsail',.77,.73)
      await page.shot('selected')
      const single=await detail(page)
      report('first',single)
      if(phone)await action('#tool_multiselect')
      await point('jib',.28,.67,!phone)
      const pair=await detail(page)
      report('both',pair)
      await page.shot('pair')
      assert.deepEqual([...pair.selected].sort(),['jib','mainsail'])
      stage='create'
      await action('#launcher')
      await page.shot('panel')
      await action('#new')
      await field('name','Lagoon')
      await add('#084f76')
      await add('#339c91')
      await add('#fecc54')
      await page.shot('draft')
      await action('#save')
      await page.shot('saved')
      stage='edit'
      await action('#edit')
      await field('name','Lagoon 天光')
      await action('#draft .square:nth-child(2)')
      await field('hex','#00AF84')
      await page.shot('editing')
      await action('#add')
      await action('#draft .square:nth-child(3)')
      await action('#remove')
      await add('#FFD384')
      await action('#save')
      await page.shot('edited')
      stage='export'
      await download('#export','colors.json')
      const exported=JSON.parse(fs.readFileSync(at(w,'colors.json')))
      assert.deepEqual(exported,{name:'Lagoon 天光',colors:['#084F76','#00AF84','#FFD384']})
      stage='apply'
      await action('#colors .square:nth-child(2)')
      await page.shot('filled')
      const filled=await detail(page)
      report('filled',filled)
      assert.equal(filled.u,pair.u+1)
      assert.equal(filled.main.fill,'#00AF84')
      assert.equal(filled.jib.fill,'#00AF84')
      assert.deepEqual(filled.main,{...pair.main,fill:'#00AF84'})
      assert.deepEqual(filled.jib,{...pair.jib,fill:'#00AF84'})
      assert.deepEqual(filled.sea,pair.sea)
      assert.deepEqual(filled.sun,pair.sun)
      assert.deepEqual(filled.sky,pair.sky)
      stage='undo'
      await action('#tool_undo')
      await page.shot('undo')
      const undone=await detail(page)
      report('undo',undone)
      assert.equal(undone.u,pair.u)
      assert.deepEqual(undone.main,pair.main)
      assert.deepEqual(undone.jib,pair.jib)
      stage='redo'
      await action('#tool_redo')
      await page.shot('redo')
      const redone=await detail(page)
      report('redo',redone)
      assert.deepEqual(redone.main,filled.main)
      assert.deepEqual(redone.jib,filled.jib)
      stage='save-svg'
      await action('#main_button')
      await download('#tool_save','saved.svg')
      stage='reload'
      await page.reload()
      await page.waitForTimeout(700)
      if(await page.locator('#storage_ok').isVisible())await page.locator('#storage_ok').click()
      await action('#launcher')
      await page.shot('reloaded')
      assert.equal(await page.locator('#selector').inputValue(),exported.name)
      assert.deepEqual(await page.locator('#colors .square').allTextContents(),exported.colors)
      stage='import'
      const other=await open(w,h)
      await other.action('#launcher')
      const choose=other.waitForEvent('filechooser')
      await other.action('#import')
      await (await choose).setFiles(at(w,'colors.json'))
      await other.waitForTimeout(180)
      await other.shot('import')
      assert.equal(await other.locator('#selector').inputValue(),exported.name)
      assert.deepEqual(await other.locator('#colors .square').allTextContents(),exported.colors)
      stage='reopen-svg'
      await other.action('#close')
      await other.load(w+'-saved.svg')
      const reopened=await detail(other)
      report('reopened',reopened)
      assert.equal(reopened.main.fill.toUpperCase(),'#00AF84')
      assert.equal(reopened.jib.fill.toUpperCase(),'#00AF84')
      await other.shot('reopened')
      await other.close()
      statuses.push({w,h,ok:true})
    } catch(err) {
      await page.shot('failed-'+stage)
      console.log('FAILED',w,stage,err.stack.slice(0,950))
      statuses.push({w,h,stage,error:err.message.slice(0,400)})
    }
    await page.close()
  }
  console.log(statuses)
  if(statuses.some(x=>!x.ok))process.exitCode=1
})
