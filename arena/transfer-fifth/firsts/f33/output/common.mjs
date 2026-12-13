import { chromium } from 'playwright'
import path from 'node:path'
export const browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
export async function startup(width,height,phone) {
 const context=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,acceptDownloads:true})
 const p=await context.newPage()
 p.setDefaultTimeout(3500)
 p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,240))})
 p.on('pageerror',error=>console.log('error',error.stack))
 await p.addInitScript(()=>{delete window.showOpenFilePicker; delete window.showSaveFilePicker})
 await p.goto('http://127.0.0.1:33733/index.html')
 await p.waitForSelector('#tool_open',{state:'attached'})
 await p.waitForTimeout(200)
 const act=selector=>p.locator(selector)[phone?'tap':'click']()
 if(await p.locator('#storage_ok').isVisible()) await act('#storage_ok')
 await p.waitForTimeout(150)
 const snap=async name=>p.screenshot({path:'output/'+name+'-'+width+'.png'})
 const open=async(file='input/samples/harbor.svg')=>{
    await act('#main_button')
    const chooser=p.waitForEvent('filechooser')
    await act('#tool_open')
    await (await chooser).setFiles(path.resolve(file))
    await p.waitForSelector('#mainsail')
    await p.waitForTimeout(120)
 }
 const docTap=async (x,y,shift=false)=>{
   const pt=await p.locator('#svgcontent').evaluate((el,[x,y])=>{const point=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());return [point.x,point.y]},[x,y])
   if(shift) await p.keyboard.down('Shift')
   if(phone) await p.touchscreen.tap(...pt)
   else await p.mouse.click(...pt)
   if(shift) await p.keyboard.up('Shift')
 }
 const state=()=>p.evaluate(()=>({sel:svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(e=>e.id),fills:['mainsail','jib','sun'].map(id=>document.getElementById(id).getAttribute('fill')),undo:svgEditor.svgCanvas.undoMgr.getUndoStackSize(),redo:svgEditor.svgCanvas.undoMgr.getRedoStackSize(),work:['workarea','mainsail','palette'].map(id=>{const {x,y,width,height}=document.getElementById(id).getBoundingClientRect();return [x,y,width,height]})}))
 return {p,context,snap,open,act,docTap,state}
}
