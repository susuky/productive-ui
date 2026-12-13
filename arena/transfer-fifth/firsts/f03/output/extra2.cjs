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
 await page.goto('http://127.0.0.1:31976/index.html')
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
 server=spawn('python3',['-m','http.server','31976','--bind','127.0.0.1','--directory','app/dist/editor'],{stdio:'ignore'})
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

run(async()=>{
 const ctx=await launch(1280,800)
 const file='output/translucent.svg'
 fs.writeFileSync(file,fs.readFileSync('input/samples/harbor.svg','utf8').replace('id="sun"','id="sun" fill-opacity="0.45"'))
 await openFile(file)
 await point('mainsail',.78,.8)
 await point('sun',.5,.5,true)
 const first=await values()
 await act('#palette #js-se-palette [data-rgb="#007fff"]')
 const legacy=await values()
 console.log('legacy',first,legacy)
 assert.equal(legacy.history,first.history+1)
 assert.equal(legacy.paints[1][2],'1')
 await act('#tool_undo')
 assert.deepEqual((await values()).paints,first.paints)
 await point('mainsail',.78,.8)
 await point('sun',.5,.5,true)
 await act('#palette-toggle')
 await act('#palette-new')
 await page.locator('#palette-name').fill('Mist')
 await setColor(1,'#0CcabB')
 await page.setViewportSize({width:320,height:480})
 await page.waitForTimeout(180)
 console.log('resize',await page.locator('#palette-name').inputValue(),await page.getByRole('textbox',{name:'Hex color 1'}).inputValue())
 await shot('resized')
 await act('#palette-save')
 assert.equal(await getName(),'Mist')
 await act('[data-color="#0CCABB"]')
 const now=await values()
 console.log('preserved',now)
 assert.equal(now.paints[1][2],first.paints[1][2])
 assert.equal(now.paints[1][0],'#0CCABB')
 assert.equal(now.history,first.history+1)
 await act('#tool_undo')
 assert.deepEqual((await values()).paints,first.paints)
 await act('#tool_redo')
 assert.deepEqual((await values()).paints,now.paints)
 await page.setViewportSize({width:1280,height:800})
 assert.equal(await getName(),'Mist')
 await ctx.close()
 const touch=await launch(320,480)
 await openFile()
 await act('#palette-toggle')
 await point('mainsail',.78,.8)
 await act('#palette-multi')
 await point('sun')
 await point('sun')
 assert.deepEqual((await values()).selected,['mainsail'])
 console.log('touch deselection ok')
 await act('#palette-toggle')
 await act('#tools_rect .menu-button')
 await shot('phone-rect')
 console.log('before touch',await page.evaluate(()=>[svgEditor.svgCanvas.getMode(),document.querySelectorAll('#svgcontent rect').length]))
 
 const cdp=await page.context().newCDPSession(page)
 for(const [type,x,y] of [['touchStart',142,255],['touchMove',175,268],['touchMove',190,285],['touchEnd',0,0]]){
 await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await page.waitForTimeout(70)
 }
 console.log('svg',await page.evaluate(()=>document.querySelector('#svgcontent').innerHTML.slice(-800)));console.log('touch drawing',await page.evaluate(()=>[svgEditor.svgCanvas.getMode(),document.querySelectorAll('#svgcontent rect').length]))
 await shot('phone-shape')
 assert.ok(await page.locator('#svgcontent rect').count()>1)
 await touch.close()
 console.log('PASS')
})
