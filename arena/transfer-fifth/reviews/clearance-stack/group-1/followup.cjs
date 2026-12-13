const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright')
process.chdir(__dirname)
const out=process.argv[2]||('continuation-'+Date.now()),root=path.resolve('../..')
fs.mkdirSync(out)
const wait=ms=>new Promise(r=>setTimeout(r,ms))
;(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'})
for(const z of [5,6,13,32]){
 const alias='Z'+String(z).padStart(2,'0'),dir=path.join(out,alias)
 fs.mkdirSync(dir)
 let p,ctx,events=[],errors=[],failure
 const log=(op,arg)=>events.push([op,arg])
 const tap=async s=>{log('tap',s);await p.locator(s).first().tap();await wait(80)}
 const snap=async id=>{
  const report=await p.evaluate(()=>({text:document.body.innerText,modal:document.querySelector('dialog[open]')?.innerText,selected:[...document.querySelectorAll('select')].filter(x=>x.offsetHeight).map(x=>x.selectedOptions[0]?.textContent),scrolls:[...document.querySelectorAll('dialog[open],dialog[open] *')].filter(x=>x.scrollHeight>x.clientHeight+2&&x.clientHeight>0).map(x=>[x.className,x.scrollTop,x.scrollHeight,x.clientHeight])}))
  fs.writeFileSync(dir+'/'+id+'.json',JSON.stringify(report,null,2))
  await p.screenshot({path:dir+'/'+id+'.png'})
  log('record',id)
 }
 const submit=z===32?'#ok':'dialog[open] form .primary'
 async function open(f){
  if(ctx)await ctx.close()
  ctx=await b.newContext({viewport:{width:320,height:480},locale:'en-US',timezoneId:'Asia/Taipei',offline:true,hasTouch:true,isMobile:true,deviceScaleFactor:1,acceptDownloads:true})
  p=await ctx.newPage();p.setDefaultTimeout(3000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(pathToFileURL(path.join(root,alias,'index.html')).href)
  log('new browser context',path.basename(f))
  if(z===5)await tap('#open')
  if(z===32)await tap('#file')
  const launch=z===5?'#pick':z===32?'#load':'#import'
  if(z===13||z===32)await tap(launch)
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),tap(z===13?'#file':z===32?'#upload':launch)])
  await chooser.setFiles(f);await wait(175)
  if(z===13||z===32)await tap(submit)
  await wait(180)
 }
 async function swipe(){
  const cdp=await ctx.newCDPSession(p)
  log('touch swipe',[[150,345],[150,128]])
  for(let i=0;i<=10;i++){
   await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:150,y:345-21.7*i}]})
   await wait(28)
  }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await cdp.detach();await wait(450)
 }
 async function name(label){
  await tap(z===32?'#version':'#save');await tap('dialog[open] input')
  await p.locator('dialog[open] input').first().fill(label); log('name',label)
  await tap(submit)
 }
 try{
  await open(path.join(root,'judging/clearance/assembly.json'))
  if(z!==32)await name('Original')
  if(z===32)await tap('[data-row="3"]')
  const s=z===32?'#f-nominal':'[data-row="3"] input[aria-label^="Nominal"]'
  await tap(s);await p.locator(s).fill('190');log('typed','190')
  await tap(z===32?submit:'[data-row="3"] '+(z===5?'.partId':z===6?'.name span':'.id'))
  await tap('#compare')
  if(z===6){await tap('button[data-ref="0"]');await tap('#compared summary')}
  await snap('compare-start')
  await swipe();await snap('compare-bottom')
  await tap(z===6?'#clearRef':'#close')
  await name('Revised')
  await tap('#export');await snap('export-options')
  const selector={5:'#json',6:'#package',13:'#editable',32:'#project'}[z]
  const [dl]=await Promise.all([p.waitForEvent('download'),tap(selector)])
  const file=path.join(dir,dl.suggestedFilename())
  await dl.saveAs(file);log('download',file)
  await open(path.resolve(file));await snap('loaded')
  await tap('#compare');await snap('versions')
  if(z===6){await tap('button[data-ref="0"]');await snap('loaded-comparison')}
  console.log(alias,file,JSON.parse(fs.readFileSync(file)).versions?.map(v=>v.name))
 }catch(e){failure=e.stack;console.error(alias,failure);await snap('first-failure')}
 finally{fs.writeFileSync(dir+'/run.json',JSON.stringify({events,errors,failure},null,2));await ctx.close()}
}
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})

