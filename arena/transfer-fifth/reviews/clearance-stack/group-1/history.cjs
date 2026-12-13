const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright')
process.chdir(__dirname)
const from=process.argv[2]||'continuation',out=process.argv[3]||('history-'+Date.now())
fs.mkdirSync(out)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
;(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'})
for(const z of [5,6,13,32]){
 const alias='Z'+String(z).padStart(2,'0'),dir=path.join(out,alias),src=path.join(from,alias)
 fs.mkdirSync(dir)
 const ctx=await b.newContext({viewport:{width:1440,height:900},locale:'en-US',timezoneId:'Asia/Taipei',offline:true,acceptDownloads:true})
 const p=await ctx.newPage();p.setDefaultTimeout(3000)
 const run={events:[],errors:[]}
 p.on('pageerror',e=>run.errors.push(String(e)))
 p.on('console',m=>{if(m.type()==='error')run.errors.push(m.text())})
 const snap=async id=>{
  await sleep(180)
  const data=await p.evaluate(()=>({text:document.body.innerText,compare:document.querySelector('dialog[open],#compared:not([hidden])')?.innerText,selected:[...document.querySelectorAll('select')].filter(x=>x.offsetHeight).map(x=>x.selectedOptions[0]?.textContent),fields:[...document.querySelectorAll('input')].filter(x=>x.offsetHeight).map(x=>[x.getAttribute('aria-label'),x.value])}))
  fs.writeFileSync(dir+'/'+id+'.json',JSON.stringify(data,null,2))
  await p.screenshot({path:dir+'/'+id+'.png'});run.events.push(['record',id])
  console.log(alias,id,(data.compare||data.text).replace(/\n/g,' ').slice(0,295))
 }
 const click=async s=>{run.events.push(['click',s]);await p.locator(s).first().click();await sleep(70)}
 const submit=z===32?'#ok':'dialog[open] form .primary'
 async function upload(file){
  run.events.push(['import',file])
  if(z===13||z===32)await click('#import')
  const [d]=await Promise.all([p.waitForEvent('filechooser'),click(z===13?'#file':z===32?'#upload':'#import')])
  await d.setFiles(file);await sleep(165)
  if(z===13||z===32)await click(submit)
  await sleep(150)
 }
 try{
  await p.goto(pathToFileURL(path.resolve('../../'+alias+'/index.html')).href)
  if(z===5||z===13){
   await upload('../../judging/clearance/assembly.json')
   await click('#save');await p.locator('dialog[open] input').first().fill('Original');run.events.push(['typed','Original'])
   await click(submit)
  }
  await upload(path.join(src,fs.readdirSync(src).find(x=>x.startsWith('j-17'))))
  await click('#compare');await snap('first-choice')
  if(z===6)await click('[data-ref="0"]')
  if(z===32||z===5||z===13){
   const picker=p.locator('#from')
   const label=await picker.evaluate(t=>Array.from(t.options).find(x=>x.textContent.startsWith('Original'))?.textContent)
   if(label){run.events.push(['choose',label]);await picker.selectOption({label})}
  }
  await snap('versus-original')
  if(z===5){await click('#close');await click('#open');await click('#file0')}
  if(z===6){await click('#clearRef');await click('#compare');await click('[data-restore="0"]')}
  if(z===13||z===32)await click('#restore')
  await snap('restored')
  await click('#undo');await snap('undo')
 }catch(e){run.failure=e.stack;console.error(alias,run.failure);await snap('first-failure')}
 finally{fs.writeFileSync(dir+'/run.json',JSON.stringify(run,null,2));await ctx.close()}
}
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})

