const {chromium}=require('playwright')
const fs=require('node:fs')
const assert=require('node:assert').strict
const {spawn}=require('node:child_process')
let page, browser, server
const shot=name=>page.screenshot({path:'output/'+(process.env.STAGE||'baseline')+'-'+name+'.png'})
const point=async (id,rx=.5,ry=.5,shift=false)=>{
 const box=await page.locator('#'+id).boundingBox()
 const x=box.x+box.width*rx,y=box.y+box.height*ry
 console.log(id,x,y,await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]))
 if(shift)await page.keyboard.down('Shift')
 if(await page.evaluate(()=>navigator.maxTouchPoints>0)) await page.touchscreen.tap(x,y)
 else await page.mouse.click(x,y)
 if(shift)await page.keyboard.up('Shift')
}
const inspect=async()=>console.log(await page.evaluate(()=>Object.fromEntries(['workarea','tools_top','tools_bottom','palette','tool_undo','mainsail','sun','svgcontent'].map(id=>{
 const el=document.getElementById(id);if(!el)return [id,null];const {x,y,width,height}=el.getBoundingClientRect();return [id,[x,y,width,height,el.getAttribute('fill'),el.getAttribute('fill-opacity')]]
}).concat([['selected',window.svgEditor.svgCanvas.getSelectedElements().map(x=>x?.id)],['history',window.svgEditor.svgCanvas.undoMgr.getUndoStackSize()]]))))
const launch=async(width,height)=>{
 const touch=width<600
 const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,acceptDownloads:true})
 page=await context.newPage()
 page.setDefaultTimeout(3600)
 page.on('pageerror',e=>console.log('ERROR',e.message))
 await page.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker})
 await page.goto('http://127.0.0.1:31973/index.html')
 await page.waitForFunction(()=>window.svgEditor?.isReady)
 await page.waitForTimeout(300)
 const ok=page.locator('#storage_ok')
 if(await ok.isVisible())await (touch?ok.tap():ok.click())
 await page.waitForTimeout(180)
 return context
}
const act=async sel=>{const el=page.locator(sel);if(await page.evaluate(()=>navigator.maxTouchPoints>0))await el.tap();else await el.click()}
const openFile=async(path='input/samples/harbor.svg')=>{
 await act('#main_button')
 const file=page.waitForEvent('filechooser')
 await act('#tool_open')
 await (await file).setFiles(path)
 await page.locator('#mainsail').waitFor()
 await page.waitForTimeout(200)
}
const run=async fn=>{
 server=spawn('python3',['-m','http.server','31973','--bind','127.0.0.1','--directory','app/dist/editor'],{stdio:'ignore'})
 try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']})
 await fn()
 }catch(e){console.error(e);if(page&&!page.isClosed())await shot('error');process.exitCode=1}
 finally{await browser?.close();server.kill()}
}
const values=()=>page.evaluate(()=>({
 selected:svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(x=>x.id),
 history:svgEditor.svgCanvas.undoMgr.getUndoStackSize(),
 paints:['mainsail','sun','jib'].map(id=>{const el=document.getElementById(id);return [el.getAttribute('fill'),el.getAttribute('stroke'),el.getAttribute('fill-opacity')]}),
 active:document.activeElement.id,scope:document.querySelector('#palette-scope').textContent,
 work:document.querySelector('#workarea').clientHeight
}))
const setColor=async(i,value)=>{
 const field=page.getByRole('textbox',{name:'Hex color '+i,exact:true})
 await field.fill(value)
}
const getName=()=>page.locator('#palette-list option:checked').textContent()
const keys=async(...a)=>{for(const key of a)await page.keyboard.press(key)}
const field=async()=>page.evaluate(()=>document.activeElement.id)
const relaunch=async()=>{
 await page.reload()
 await page.waitForFunction(()=>window.svgEditor?.isReady)
 await page.waitForTimeout(320)
 if(await page.locator('#storage_ok').isVisible())await act('#storage_ok')
}
const journey=async(w,h)=>{
 console.log('Start',w,h)
 const ctx=await launch(w,h)
 await shot(w+'-start')
 await openFile()
 await point('mainsail',.78,.8)
 await shot(w+'-selected')
 if(w>600){
  await point('sun',.5,.5,true)
  await keys('Alt+p')
  console.log('focus',await field())
  await keys('Tab','Enter')
 }else{
  await act('#palette-toggle')
  await act('#palette-multi')
  await point('sun')
  await shot(w+'-multi')
  await act('#palette-new')
 }
 console.log('new',await values())
 assert.equal(await field(),'palette-name')
 await page.keyboard.type('Tide Pool')
 await keys('Tab','Enter')
 console.log('add',await field())
 await setColor(1,'#623fab')
 await setColor(2,'#2288DD')
 await act('#palette-add')
 await setColor(3,'#ffzz')
 await act('#palette-save')
 assert.equal(await page.locator('#palette-message').isVisible(),true)
 await shot(w+'-invalid')
 await setColor(3,'#ef700f')
 await shot(w+'-edit')
 await act('#palette-save')
 assert.equal(await getName(),'Tide Pool')
 const before=await values()
 console.log('before apply',before)
 assert.equal(before.selected.length,2)
 await act('[data-color="#623FAB"]')
 const after=await values()
 console.log('after apply',after)
 assert.equal(after.history,before.history+1)
 assert.deepEqual(after.paints,[['#623FAB','#173949',null],['#623FAB','#173949',null],before.paints[2]])
 await shot(w+'-applied')
 await act('#tool_undo')
 console.log('undo',await values())
 assert.deepEqual((await values()).paints,before.paints)
 await act('#tool_redo')
 assert.deepEqual((await values()).paints,after.paints)
 await act('#palette-edit')
 await page.locator('#palette-name').fill('Harbor 日落')
 await act('[aria-label="Move color 3 up"]')
 await act('[aria-label="Remove color 3"]')
 await setColor(1,'#387')
 await shot(w+'-revised')
 await act('#palette-save')
 assert.equal(await getName(),'Harbor 日落')
 const exportPromise=page.waitForEvent('download')
 await act('#palette-export')
 const file=await exportPromise
 const json='output/'+process.env.STAGE+'-'+w+'.json'
 await file.saveAs(json)
 console.log('download',file.suggestedFilename(),fs.readFileSync(json,'utf8'))
 assert.deepEqual(JSON.parse(fs.readFileSync(json)),{name:'Harbor 日落',colors:['#338877','#EF700F']})
 await act('#main_button')
 const savePromise=page.waitForEvent('download')
 await act('#tool_save')
 const save=await savePromise
 const svg='output/'+process.env.STAGE+'-'+w+'.svg'
 await save.saveAs(svg)
 assert.equal(fs.readFileSync(svg,'utf8').split('#623FAB').length,3)
 await relaunch()
 await act('#palette-toggle')
 assert.equal(await getName(),'Harbor 日落')
 console.log('reload ok')
 await ctx.close()
 const fresh=await launch(w,h)
 await openFile(svg)
 assert.deepEqual((await values()).paints,after.paints)
 await act('#palette-toggle')
 const choose=page.waitForEvent('filechooser')
 await act('#palette-import')
 await (await choose).setFiles(json)
 await page.locator('#palette-list option:checked').filter({hasText:'Harbor'}).waitFor({state:'attached'})
 await point('mainsail',.78,.8)
 await act('[data-color="#338877"]')
 console.log('fresh',await values())
 assert.equal((await values()).paints[0][0],'#338877')
 await shot(w+'-fresh')
 await fresh.close()
 console.log('PASSED',w)
}
run(async()=>{
 for(const [w,h] of [[320,480],[1280,800],[390,640]]){
 try{await journey(w,h)}catch(e){console.error('FAILED',w,e);if(!page.isClosed())await shot(w+'-failure');process.exitCode=1}
 }
})
