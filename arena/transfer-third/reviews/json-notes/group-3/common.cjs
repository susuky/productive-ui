const path=require('node:path'), fs=require('node:fs'), {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const root=process.env.JSON_NOTES_ROOT||path.resolve(__dirname,'../..'), target=path.join(root,'judging-input.json')
const entries=require(path.join(root,'comparison.json')).groups.find(g=>g.group===3).entries
const sizes=require(path.join(root,'review.json')).viewports
async function run(action){
  const browser=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{})
  try{await action(browser)}finally{await browser.close()}
}
async function open(browser,alias,size){
  const [width,height]=size
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<800,isMobile:width<800,acceptDownloads:true,locale:'zh-TW',offline:true})
  const p=await context.newPage()
  p.setDefaultTimeout(2200)
  await p.goto(pathToFileURL(path.join(root,entries.find(e=>e.alias===alias).entry)).href)
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(280)
  return p
}
const file=s=>path.join(__dirname,s)
async function shot(p,s){await p.waitForTimeout(350);await p.screenshot({path:file(s+'.png')})}
const close=p=>p.context().close()
module.exports={fs,path,file,root,entries,sizes,target,run,open,close,shot}
