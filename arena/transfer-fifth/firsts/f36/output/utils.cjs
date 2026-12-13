const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const path=require('node:path')
async function run(job) {
 const server=spawn('python3',['-m','http.server','0','--bind','127.0.0.1','--directory','app/dist/editor'],{env:{...process.env,PYTHONUNBUFFERED:'1'},stdio:['ignore','pipe','ignore']})
 let browser
 try{
 const endpoint=await new Promise(resolve=>server.stdout.once('data',d=>resolve('http://127.0.0.1:'+d.toString().match(/port (\d+)/)[1]+'/index.html')))
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']})
 const start=async (width,height)=>{
 const mobile=width<=500
 const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,acceptDownloads:true})
 const page=await context.newPage()
 page.on('pageerror',e=>console.error('PAGE',e.message))
 page.on('console',e=>{if(e.type()==='error')console.error('WEB',e.text().slice(0,200))})
 page.setDefaultTimeout(4500)
 await page.addInitScript(()=>{delete window.showOpenFilePicker; delete window.showSaveFilePicker})
 await page.goto(endpoint)
 const q=s=>page.locator(s)
 const action=(s,opts)=>q(s)[mobile?'tap':'click'](opts)
 const shot=async name=>{await page.waitForTimeout(140);await page.screenshot({path:'output/'+width+'-'+name+'.png'})}
 await q('#tool_open').waitFor({state:'attached'})
 await page.waitForTimeout(350)
 if(await q('#storage_ok').isVisible())await action('#storage_ok')
 const open=async (file='input/samples/harbor.svg')=>{
 await action('#main_button')
 const [chooser]=await Promise.all([page.waitForEvent('filechooser'), action('#tool_open')])
 await chooser.setFiles(path.resolve(file))
 await q('#mainsail').waitFor()
 await page.waitForTimeout(300)
 }
 const state=()=>page.evaluate(()=>{const canvas=svgEditor.svgCanvas;return [canvas.getSelectedElements().filter(Boolean).map(e=>e.id),...['mainsail','jib','sky'].map(id=>{const el=document.getElementById(id);return [el?.getAttribute('fill'),el?.getAttribute('fill-opacity')]}),canvas.undoMgr.getUndoStackSize(),canvas.undoMgr.getRedoStackSize()]})
 return {page,q,mobile,action,shot,open,state}
 }
 await job(start)
 }finally{if(browser)await browser.close(); server.kill()}
}
module.exports=run
