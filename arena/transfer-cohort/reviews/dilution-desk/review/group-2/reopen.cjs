const {chromium,entries,visit,save,dest}=require('./common.cjs')
async function scenario(browser,e,value){
 const {alias,context,page,logs,snap}=await visit(browser,e,[1440,900])
 const prefix='runs/'+alias+'/closed-'+value+'/'
 const file=page.url()
 const record=async(p,stage)=>{
   await p.waitForTimeout(100)
   const path=prefix+stage+'.png'
   await p.screenshot({path:dest(path)})
   const tree=await p.locator('body').ariaSnapshot()
   save(prefix+stage+'.ui.json',{tree})
   logs.push({path})
 }
 const download=async(p,stage)=>{
  await p.locator('#export,#export-open').click()
  const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#json').click()])
  const path=prefix+stage+'.json'
  await d.saveAs(dest(path))
  logs.push({download:d.suggestedFilename(),file:path})
 }
 try{
  const input=alias==='D09'?page.getByRole('button',{name:/^Concentration 8\.00/}):page.getByRole('textbox',{name:/concentration.*Deep blue/i})
  await input.click()
  await page.keyboard.press('Control+a')
  await page.keyboard.type(value,{delay:80})
  await page.keyboard.press('Enter')
  logs.push({action:'Type each character and press Enter',row:2,value})
  await snap(prefix+'edited')
  await page.close()
  const reopened=await context.newPage()
  reopened.setDefaultTimeout(3200)
  await reopened.goto(file)
  logs.push({action:'Opened new tab in same context after closing the only original tab'})
  await record(reopened,'reopened')
  await download(reopened,'reopened')
  if(await reopened.locator('#undo').isEnabled()){
    await reopened.locator('#undo').click()
    await record(reopened,'undone')
    await download(reopened,'undone')
  }
 }catch(err){logs.push({error:err.stack});console.error(alias,value,err.stack)}
 finally{save(prefix+'log.json',logs);await context.close()}
}
;(async()=>{
 const b=await chromium.launch({headless:true})
 try{for(const value of ['12.5','13'])await Promise.all(entries.map(e=>scenario(b,e,value)))}
 finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
