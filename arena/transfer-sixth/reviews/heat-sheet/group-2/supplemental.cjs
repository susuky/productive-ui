const {product,sizes}=require('../../judging/browser.cjs')
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
const out=path.join(__dirname,process.argv[2]||'supplement-'+Date.now());fs.mkdirSync(out)
const base=path.resolve(__dirname,'../..')
const chrome=process.env.HEAT_CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
async function optional(browser,a,size){
 const b=a==='Y02',mob=size[0]<600
 const home=path.join(out,a+'-'+size[0]);fs.mkdirSync(home)
 const log={a,size,errors:[],steps:[]}
 const {context,page:p,viewport}=await product(browser,path.join(base,a),size,log.errors)
 const step=(key,val)=>log.steps.push({key,val,t:new Date().toISOString()})
 const file=s=>path.join(home,s)
 const shot=async(name)=>{await p.waitForTimeout(320);await p.screenshot({path:file(name+'.png')});step(name,await p.locator('body').innerText())}
 const control=async(s,type=false)=>{
   const t=p.locator(s).first();await t.waitFor({state:'visible'}); step(mob?'tap':'Tab',s)
   if(mob)return t.tap()
   for(let n=0;n<60;n++){
    if(await t.evaluate(node=>node===document.activeElement)){
      step('tabs',n);if(!type)await p.keyboard.press('Enter')
      return
    }
    await p.keyboard.press('Tab')
   }
   throw Error('Unable to Tab to '+s)
 }
 const get=async(name)=>{
  await control('#export')
  const [d]=await Promise.all([p.waitForEvent('download'),control('#json')])
  await d.saveAs(file(name+'.json')); step('actual download',[name+'.json',d.suggestedFilename()])
 }
 try{
  log.viewport=await viewport()
  if(!b)await control('#import')
  const [pick]=await Promise.all([p.waitForEvent('filechooser'),control(b?'#open':'#files')])
  const files=b?['entries.csv']:['meet.json','entries.csv']
  await pick.setFiles(files.map(name=>path.join(base,'original',name)))
  step('file chooser',files)
  await p.locator(b?'#go':'#confirm').waitFor({state:'visible'})
  await shot('original-open')
  await control(b?'#go':'#confirm')
  await get('original-reexport')
  if(b&&!mob){step('key','/');await p.keyboard.press('/')}
  else await control(b?'#find':'#entries')
  const search=b?'#search':'#query'
  await control(search,true)
  await p.keyboard.type('Ava Chen')
  await shot('ava-search')
  await p.keyboard.press('Control+a')
  await p.keyboard.type('E50-S007')
  await shot('id-search')
  await control(b?'[data-result="E50-S007"]':'dialog [data-edit="E50-S007"]')
  await control('#time',true)
  await p.keyboard.press('Control+a')
  await p.keyboard.type('00:31.86',{delay:10})
  await control(b?'#go':'dialog button[type=submit]')
  await shot('after-save-button')
  log.dialogAfterSave=await p.locator('dialog[open]').isVisible()
  if(!log.dialogAfterSave)await get('save-button')
 }catch(err){log.error=err.stack;await shot('optional-stop').catch(()=>{})}
 fs.writeFileSync(file('steps.json'),JSON.stringify(log,null,2))
 console.log(a,size[0],log.dialogAfterSave,log.error||'completed')
 await context.close()
}
async function start(){
 const browser=await chromium.launch({headless:true,executablePath:chrome,args:['--disable-gpu']})
 try{ for(const a of ['Y02','Y32'])await Promise.all(sizes.map(size=>optional(browser,a,size))) }finally{await browser.close()}
}
start().catch(err=>{console.error(err);process.exitCode=1})

