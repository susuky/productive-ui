const {strict:assert}=require('node:assert')
module.exports=async (b,url,width,height,filename='input/samples/harbor.svg')=>{
 const mobile=width<=500;
 const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
 p.setDefaultTimeout(5000)
 const act=locator=>mobile?locator.tap():locator.click()
 const hit=selector=>act(p.locator(selector))
 const point=async(selector,x,y,shift=false)=>{
 const box=await p.locator(selector).boundingBox()
 if (shift) await p.keyboard.down('Shift')
 if (mobile) await p.touchscreen.tap(box.x+box.width*x,box.y+box.height*y)
 else await p.mouse.click(box.x+box.width*x,box.y+box.height*y)
 if (shift) await p.keyboard.up('Shift')
 }
 const state=()=>p.evaluate(()=>[...svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(e=>e.id), 'history',svgEditor.svgCanvas.undoMgr.getUndoStackSize(),svgEditor.svgCanvas.undoMgr.getRedoStackSize(),...['mainsail','jib'].map(id=>document.getElementById(id)?.getAttribute('fill'))])
 const snap=async name=>p.screenshot({path:'output/'+name+width+'.jpg',quality:74})
 p.on("pageerror",e=>console.log('PAGEERROR',width,e.message))
 p.on("console",e=> {if(e.type()==='error') console.log('CONSOLE',width,e.text().slice(0,160))})
 await p.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker})
 await p.goto(url)
 await hit('#storage_ok')
 await p.waitForTimeout(280)
 if (filename) {
 await hit('#main_button')
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),hit('#tool_open')])
 await chooser.setFiles(filename)
 await p.waitForSelector('#mainsail')
 await p.waitForTimeout(240)
 }
 return {p,hit,act,snap,point,state}
}
