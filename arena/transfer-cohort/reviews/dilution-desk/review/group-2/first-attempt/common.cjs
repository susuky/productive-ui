const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const ROOT=path.resolve(process.env.ROOT||path.join(__dirname,'../..')), OUT=path.resolve(process.env.OUT||__dirname)
const {groups,viewports}=JSON.parse(fs.readFileSync(path.join(ROOT,'comparison.json'),'utf8')), entries=groups.find(g=>g.group===2).entries
const dest=(...parts)=>{let p=path.join(OUT,...parts);fs.mkdirSync(path.dirname(p),{recursive:true});return p}
const save=(p,obj)=>fs.writeFileSync(dest(p),typeof obj==='string'?obj:JSON.stringify(obj,null,2)+'\n')
async function visit(browser,{entry,alias},[width,height],logs=[]){
 const mobile=width<800
 const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,locale:'en-US',offline:true,acceptDownloads:true})
 const page=await context.newPage()
 page.setDefaultTimeout(3200)
 page.on('pageerror',e=>logs.push({pageerror:e.stack||e.message}))
 page.on('console',m=>{if(['warning','error'].includes(m.type()))logs.push({console:m.text()})})
 page.on('requestfailed',r=>logs.push({requestfailed:r.url(),reason:r.failure()?.errorText}))
 await page.goto(pathToFileURL(path.join(ROOT,entry)).href)
 await page.evaluate(()=>document.fonts.ready)
 const snap=async (name,fullPage=false)=>{
  await page.waitForTimeout(210)
  const file=name+'.png'
  await page.screenshot({path:dest(file),fullPage})
  const box=await page.evaluate(()=>({innerWidth,innerHeight,documentWidth:document.documentElement.scrollWidth,documentHeight:document.documentElement.scrollHeight,scrollX,scrollY,scale:visualViewport.scale}))
  logs.push({file,box})
 }
 const tree=()=>page.locator('body').ariaSnapshot()
 return {context,page,alias,mobile,logs,snap,tree}
}
module.exports={ROOT,OUT,fs,path,dest,save,chromium,entries,viewports,visit}

