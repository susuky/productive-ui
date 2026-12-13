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
 await page.goto('http://127.0.0.1:31974/index.html')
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
 server=spawn('python3',['-m','http.server','31974','--bind','127.0.0.1','--directory','app/dist/editor'],{stdio:'ignore'})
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

const {default:AxeBuilder}=require('@axe-core/playwright')
run(async()=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const {measureWorkspace}=await import('../guide/scripts/measure-workspace.mjs')
 const audit=async(w,state,root)=>{
  const report=await page.evaluate(auditInterface,{root,minTextPx:12,targetPx:24})
  const axe=await new AxeBuilder({page}).include(root).analyze()
  console.log(w,state,'rendered',report.findings?.slice(0,3),'axe',axe.violations.map(x=>[x.id,x.nodes.map(y=>y.target)]),'incomplete',axe.incomplete.map(x=>x.id))
  fs.writeFileSync('output/'+process.env.STAGE+'-'+w+'-'+state+'-audit.json',JSON.stringify({report,axe}))
 }
 for(const [w,h] of [[320,480],[390,640],[1280,800]]){
  const ctx=await launch(w,h)
  await audit(w,'closed','#palette-toggle')
  await openFile()
  await point('mainsail',.78,.8)
  await act('#palette-toggle')
  await shot(w+'-standard')
  await audit(w,'open','#palette-dock')
  await act('#palette-new')
  await page.locator('#palette-name').fill('漁港 · Golden hour')
  await act('#palette-add')
  await setColor(2,'#0B8590')
  await act('#palette-add')
  await setColor(3,'#C07C3C')
  await audit(w,'editing','#palette-dialog')
  for(const includeRoot of [true,false]){
    const enlarged=await page.evaluate(enlargeText,{factor:2,includeRoot})
    const bounds={}
    for(const workspace of ['#palette-name','.palette-row:last-child input[type=text]','#palette-save'])bounds[workspace]=await page.evaluate(measureWorkspace,{workspace})
    console.log(w,includeRoot,await page.evaluate(()=>['html','body','#palette-name','#palette-save','#palette-heading','#palette-dialog'].map(sel=>{
     const el=document.querySelector(sel);return [sel,getComputedStyle(el).fontSize,el.offsetWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]
    })),Object.values(bounds).map(b=>b.workspace?.fullyVisible))
    await shot(w+'-2x-'+includeRoot)
    const last=page.locator('.palette-row:last-child input[type=text]')
    await last.scrollIntoViewIfNeeded()
    if(w===320)await page.locator('#palette-dialog').evaluate(el=>el.scrollTop=el.scrollHeight)
    await shot(w+'-2x-scrolled-'+includeRoot)
    console.log('visible hex',await last.evaluate(el=>[el.value,el.scrollWidth,el.clientWidth,el.getBoundingClientRect().bottom,document.querySelector('#palette-save').getBoundingClientRect().top]))
    await act('#palette-add')
    const rerender=await page.evaluate(observeEnlargedText,'after-add')
    fs.writeFileSync('output/'+process.env.STAGE+'-'+w+'-2x-'+includeRoot+'.json',JSON.stringify({enlarged,rerender,bounds}))
    await page.evaluate(restoreText)
    await act('[aria-label="Remove color 4"]')
  }
  await act('#palette-save')
  await act('[data-color="#0B8590"]')
  await audit(w,'result','#palette-dock')
  const tree=await page.locator('#palette-dock').ariaSnapshot()
  console.log(tree)
  await ctx.close()
 }
})
