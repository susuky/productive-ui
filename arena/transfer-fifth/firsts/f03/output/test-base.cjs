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
run(async()=>{for(const [w,h] of [[1280,800],[320,480]]){
 const ctx=await launch(w,h)
 await shot(w+'-start')
 await openFile()
 await inspect()
 await point('mainsail',.78,.8)
 await inspect()
 await shot(w+'-selected')
 if(w===1280){
 await point('sun',.5,.5,true)
 await act('#palette #js-se-palette [data-rgb="#007fff"]')
 await inspect()
 await act('#tool_undo')
 await inspect()
 }
 await ctx.close()
}})
