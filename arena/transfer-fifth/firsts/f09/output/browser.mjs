import {chromium} from 'playwright'
export const browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']})
export async function start(width,height,name) {
  const mobile=width<600
  const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
  const p=await context.newPage()
  p.on('pageerror',e=>console.log('error',e.message))
  p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,100))})
  p.setDefaultTimeout(4200)
  await p.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker;delete window.showDirectoryPicker})
  await p.goto('http://127.0.0.1:19609/index.html',{waitUntil:'networkidle'})
  p.shot=(suffix)=>p.screenshot({path:'output/'+name+'-'+suffix+'.jpg',quality:82})
  p.press=async(select,opts)=> mobile?p.locator(select).tap(opts):p.locator(select).click(opts)
  if(await p.locator('#storage_ok').isVisible()){await p.shot('storage');await p.press('#storage_ok')}
  p.open=async (file='input/samples/harbor.svg')=>{
    await p.press('#main_button')
    const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.press('#tool_open')])
    await chooser.setFiles(file)
    await p.waitForSelector('#mainsail')
    await p.waitForTimeout(200)
  }
  p.paint=()=>p.evaluate(()=>({sel:svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(e=>e.id),paint:['mainsail','jib','sun','hull'].map(id=>[document.getElementById(id)?.getAttribute('fill'),document.getElementById(id)?.getAttribute('fill-opacity')]),stack:[svgEditor.svgCanvas.undoMgr.getUndoStackSize(),svgEditor.svgCanvas.undoMgr.getRedoStackSize()]}))
  p.hit=async (x,y,shift=false)=>{
    let r=await p.locator('#svgcontent').boundingBox()
    let pt=[r.x+x*r.width/210,r.y+y*r.height/160]
    if(shift)await p.keyboard.down('Shift')
    if(mobile) await p.touchscreen.tap(...pt)
    else await p.mouse.click(...pt)
    if(shift)await p.keyboard.up('Shift')
  }
  return p
}
