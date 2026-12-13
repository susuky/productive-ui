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
 await page.goto('http://127.0.0.1:31975/index.html')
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
 server=spawn('python3',['-m','http.server','31975','--bind','127.0.0.1','--directory','app/dist/editor'],{stdio:'ignore'})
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

const count=sel=>page.locator(sel).count()
const tabTo=async(sel)=>{
 for(let i=0;i<30;i++){if(await page.evaluate(x=>document.activeElement.matches(x),sel))return;await keys('Tab')}
 throw Error('Tab missed '+sel+' at '+await field())
}
run(async()=>{
 const ctx=await launch(1280,800)
 await openFile()
 await point('mainsail',.78,.8)
 await point('sun',.5,.5,true)
 const start=await values()
 await act('#palette #js-se-palette [data-rgb="#007fff"]')
 const fixed=await values()
 assert.equal(fixed.history,start.history+1)
 await act('#tool_undo')
 assert.deepEqual((await values()).paints,start.paints)
 await act('#tool_redo')
 assert.deepEqual((await values()).paints,fixed.paints)
 await point('mainsail',.78,.8)
 await page.locator('#palette #js-se-palette [data-rgb="#ff007f"]').click({modifiers:['Shift']})
 assert.equal((await values()).paints[0][1],'#ff007f')
 console.log('fixed strip, native Undo/Redo and Shift stroke passed')
 await keys('Alt+p','Tab','Enter')
 await page.keyboard.type('Evening')
 await keys('Tab','Space')
 await page.keyboard.type('#00aAcc')
 await keys('Enter')
 assert.equal(await getName(),'Evening')
 await keys('Tab','Enter')
 await page.keyboard.type('Morning')
 await keys('Tab','Tab','Tab','Control+a')
 await page.keyboard.type('#77112c')
 await keys('Enter')
 assert.equal(await getName(),'Morning')
 await keys('ArrowUp')
 console.log('switch',await field(),await getName())
 assert.equal(await getName(),'Evening')
 assert.equal(await field(),'palette-list')
 await tabTo('[data-color="#00AACC"]')
 await keys('Space')
 assert.equal((await values()).paints[0][0],'#00AACC')
 await keys('Control+z')
 assert.equal((await values()).paints[0][0],'#007fff')
 await keys('Control+y')
 assert.equal((await values()).paints[0][0],'#00AACC')
 await tabTo('#tool_undo')
 await keys('Enter')
 assert.equal((await values()).paints[0][0],'#007fff')
 await keys('Tab','Space')
 assert.equal((await values()).paints[0][0],'#00AACC')
 console.log('keyboard passed')
 await act('#palette-edit')
 await page.locator('#palette-name').fill('Morning')
 await keys('Enter')
 assert.match(await page.locator('#palette-message').textContent(),/in use/)
 await keys('Escape')
 console.log('cancel',await field(),await getName())
 assert.equal(await getName(),'Evening')
 await act('#palette-edit')
 await page.evaluate(()=>{window.realSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('quota')}})
 await page.locator('#palette-name').fill('New evening')
 await act('#palette-save')
 await shot('failed-save')
 assert.match(await page.locator('#palette-message').textContent(),/Could not save/)
 assert.equal(await page.locator('#palette-name').inputValue(),'New evening')
 await page.evaluate(()=>{Storage.prototype.setItem=window.realSet})
 await act('#palette-save')
 assert.equal(await getName(),'New evening')
 console.log('failed save + retry passed')
 await page.locator('#palette-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"name":"Night","colors":["#red"]}')})
 await page.locator('#palette-error').waitFor()
 assert.equal(await getName(),'New evening')
 await page.locator('#palette-file').setInputFiles({name:'copy.json',mimeType:'application/json',buffer:Buffer.from('{"name":"Morning","colors":["#bbb"]}')})
 await page.locator('#palette-error').waitFor({state:'hidden'})
 assert.equal(await getName(),'Morning (2)')
 await act('#palette-edit')
 await act('#palette-delete')
 await act('#palette-delete')
 assert.equal(await getName(),'Morning')
 await act('#palette-toggle')
 await act('#tools_rect .menu-button')
 await page.mouse.move(780,350)
 await page.mouse.down()
 await page.mouse.move(846,415,{steps:6})
 await page.mouse.up()
 const rect=await page.evaluate(()=>[svgEditor.svgCanvas.getMode(), ...svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(x=>x.tagName)])
 console.log('rect',rect)
 assert.ok(rect.includes('rect'))
 await act('#palette-toggle')
 await act('[data-color="#77112C"]')
 assert.equal(await page.evaluate(()=>svgEditor.svgCanvas.getSelectedElements()[0].getAttribute('fill')),'#77112C')
 await shot('drawn')
 await ctx.close()
 console.log('import error, duplicate handling, delete, drawing a new rectangle passed')
})
