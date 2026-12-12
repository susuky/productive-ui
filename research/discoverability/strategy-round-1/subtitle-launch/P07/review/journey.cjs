const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const fs = require('node:fs'), assert=require('node:assert/strict')
const [url,phase]=process.argv.slice(2),after=phase==='after'
const root='site/productive-ui/apps/subtitle-studio/', read=n=>fs.readFileSync(root+n,'utf8')
const report={url,observed:new Date().toISOString(),screens:[],errors:[]}
const download=async(page,button)=>{
 const [dl]=await Promise.all([page.waitForEvent('download'),page.click(button)])
 return {name:dl.suggestedFilename(),file:fs.readFileSync(await dl.path(),'utf8')}
}
async function practice(browser){
 const witness=[],ctx=await browser.newContext(),p=await ctx.newPage()
 p.setDefaultTimeout(5500)
 p.on('pageerror',e=>report.errors.push(e.message))
 ctx.on('request',r=>{if(['http:','https:'].includes(new URL(r.url()).protocol)) witness.push([r.method(),r.url().replace(url,'./')])})
 await p.goto(url)
 await p.waitForFunction(()=>navigator.serviceWorker.controller)
 const work=report.exercise={requests:witness}
 const val=()=>p.evaluate(()=>[...document.querySelectorAll('.row')].map(r=>r.innerText))
 const file=async(selector,name)=>{
   const [input]=await Promise.all([p.waitForEvent('filechooser'),p.click(selector)])
   await input.setFiles(name)
 }
 const saved=async()=>download(p,'#srt')
 await p.locator('#practice:not([open]) summary').count().then(n=>n&&p.click('#practice summary'))
 await p.click('[data-demo=early]')
 await p.waitForSelector('#play:enabled')
 work.before=await val()
 assert.equal((await saved()).file,read('early.srt'))
 await p.click('#later')
 work.after=await val()
 work.srt=await saved()
 assert.equal(work.srt.file,read('synced.srt'))
 work.vtt=await download(p,'#export')
 const probe=require('node:child_process').execFileSync
 work.decoded=JSON.parse(probe('ffprobe',['-v','error','-f','srt','-i','pipe:0','-show_entries','packet=pts_time,duration_time','-of','json'],{input:work.srt.file,encoding:'utf8'}))
 assert.deepEqual(work.decoded.packets.map(e=>[Number(e.pts_time),Number(e.duration_time)]),[[.6,2.2],[3.1,2.5],[6,2.3],[8.8,2.9]])
 const native=await browser.newPage()
 await native.goto('about:blank')
 work.native=await native.evaluate(async ({webm,vtt})=>{
   const video=document.createElement('video'),track=document.createElement('track')
   video.muted=true;video.src=URL.createObjectURL(new Blob([Uint8Array.from(atob(webm),c=>c.charCodeAt(0))],{type:'video/webm'}))
   track.src=URL.createObjectURL(new Blob([vtt],{type:'text/vtt'}));track.kind='subtitles'
   video.append(track);document.body.append(video)
   await new Promise((resolve,reject)=>{track.onload=resolve;track.onerror=reject;track.track.mode='showing'})
   const cues=Array.from(track.track.cues,c=>[c.startTime,c.endTime,c.text])
   const seen=[]
   for(const t of [3.05,3.15,5.55,5.65]){
      await new Promise(resolve=>{video.onseeked=resolve;video.currentTime=t})
      seen.push([t,Array.from(track.track.activeCues,c=>c.text)])
   }
   return {cues,seen}
 },{webm:fs.readFileSync(root+'sundown.webm').toString('base64'),vtt:work.vtt.file})
 await native.close()
 assert.deepEqual(work.native.seen.map(([t,c])=>c.length),[0,1,1,0])
 await p.click('#files')
 const json=await download(p,'#backup')
 await ctx.setOffline(true)
 await p.reload()
 await p.waitForSelector('#play:enabled')
 work.offline={sameSRT:(await saved()).file===work.srt.file}
 await p.click('#undo')
 assert.equal((await saved()).file,read('early.srt'))
 await p.keyboard.press(']')
 assert.equal((await saved()).file,read('synced.srt'))
 await p.selectOption('#target','all');await p.click('#earlier')
 work.offline.all=await val()
 await p.click('#undo')
 assert.equal((await saved()).file,read('synced.srt'))
 await p.click('#files')
 p.once('dialog',d=>d.accept())
 await p.click('#clear')
 await p.waitForSelector('#welcome')
 await file('#welcome [data-open=video]',root+'sundown.webm')
 await p.waitForSelector('#play:enabled')
 await file('.listhead [data-open=vtt]',root+'early.srt')
 await p.waitForSelector('.row')
 await p.locator('.row').nth(1).click()
 await p.selectOption('#target','both');await p.click('#later')
 assert.equal((await saved()).file,read('synced.srt'))
 work.offline.ownVideo=await p.locator('#movie').innerText()
 await file('.listhead [data-open=vtt]',root+'sundown.vtt')
 await p.waitForFunction(()=>document.querySelector('#filename').innerText==='sundown.vtt')
 assert.equal((await download(p,'#export')).file,read('sundown.vtt'))
 await p.locator('.row').nth(1).click()
 await p.click('#later')
 await p.fill('#caption','聽到第二聲。\nA higher note follows.')
 assert.equal((await download(p,'#export')).file,read('timed.vtt'))
 const bilingual=await saved()
 work.offline.bilingual=bilingual
 await file('.listhead [data-open=vtt]',{name:bilingual.name,mimeType:'application/x-subrip',buffer:Buffer.from('\uFEFF'+bilingual.file.replaceAll('\n','\r\n'))})
 await p.waitForFunction(()=>document.querySelector('#filename').innerText.endsWith('.srt'))
 assert.equal((await saved()).file,bilingual.file)
 await file('.listhead [data-open=vtt]',{name:'mistake.srt',mimeType:'application/x-subrip',buffer:Buffer.from('1\n00:00:05,000 --> 00:00:03,000\nTest')})
 await p.waitForSelector('#alert:visible')
 work.error=await p.locator('#alert').innerText()
 assert.equal((await saved()).file,bilingual.file)
 work.preservedAfterError=true
 await file('.listhead [data-open=vtt]',{name:'tags.vtt',mimeType:'text/vtt',buffer:Buffer.from('WEBVTT\n\nNOTE kept\n\na1\n01:02:03.400 --> 01:02:05.000 line:20%\n<i>Hello &amp; hi.</i>\n')})
 await p.waitForFunction(()=>document.querySelector('#filename').innerText==='tags.vtt')
 work.styledVtt=(await download(p,'#export')).file
 work.plainSrt=(await saved()).file
 assert.match(work.styledVtt,/line:20%/)
 assert.match(work.plainSrt,/01:02:03,400 --> 01:02:05,000\nHello & hi./)
 const restore=await browser.newPage()
 await restore.goto(url)
 await restore.setInputFiles('#json',{name:json.name,mimeType:'application/json',buffer:Buffer.from(json.file)})
 await restore.waitForSelector('#play:enabled')
 assert.equal((await download(restore,'#srt')).file,work.srt.file)
 work.restored=await restore.locator('#filename').innerText()
 await restore.close()
 await ctx.close()
 work.requests=[...new Set(witness.map(a=>a.join(' ')))]
 assert(work.requests.every(r=>r.startsWith('GET ./')||r.includes('/productive-ui/assets/fonts/')))
}

async function check(browser){
 report.chromium=browser.version()
 const plain=await browser.newPage({javaScriptEnabled:false})
 const res=await plain.goto(url)
 report.initial={status:res.status(),title:await plain.title(),visible:await plain.locator('body').innerText(),links:await plain.locator('a:visible').evaluateAll(a=>a.map(e=>[e.innerText,e.getAttribute('href')])),accept:await plain.locator('#vtt').getAttribute('accept'),canonical:await plain.locator('[rel=canonical]').getAttribute('href')}
 if(after) {
  if(!await plain.locator('#practice[open]').count()) await plain.click('#practice summary')
  report.initial.exercise=await plain.locator('#practice').innerText()
  report.initial.localLinks={}
  for(const href of await plain.locator('a:visible').evaluateAll(a=>a.map(e=>e.href)))if(href.startsWith(url)){
   const r=await plain.request.get(href)
   report.initial.localLinks[href.replace(url,'')]=r.status()
   assert.equal(r.status(),200)
  }
  assert.equal((await download(plain,'[href="synced.srt"]')).file,read('synced.srt'))
 }
 await plain.close()
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<500,isMobile:width<500})
  const p=await ctx.newPage(),screen={width,height}; report.screens.push(screen)
  p.on('pageerror',e=>report.errors.push(e.message));p.setDefaultTimeout(6500)
  const tap=s=>width<500?p.tap(s):p.click(s)
  await p.goto(url); await p.evaluate(()=>document.fonts.ready)
  const layout=s=>p.evaluate(selector=>({overflow:document.documentElement.scrollWidth-innerWidth,bottom:Math.round(document.querySelector(selector).getBoundingClientRect().bottom),headerHeight:document.querySelector('header').offsetHeight}),s)
  screen.entry=await layout('.cover')
  if(after)await p.screenshot({path:'review/entry'+width+'.jpg',fullPage:true})
  await tap('.cover')
  await p.waitForSelector('#play:enabled')
  screen.before=await p.evaluate(()=>[document.getElementById('start').value,document.getElementById('end').value,document.querySelectorAll('.row').length,document.getElementById('film').duration])
  screen.editor=await layout('#later')
  if(after) await p.screenshot({path:'review/edit'+width+'.jpg'})
  await tap('#play');await p.waitForFunction(()=>document.getElementById('film').currentTime>3.25);await tap('#play')
  await tap('#later')
  await p.fill('#caption','聽到第二聲。\nA higher note follows.')
  screen.after=await p.evaluate(()=>[document.getElementById('start').value,document.getElementById('end').value,document.getElementById('subtitles').innerText])
  const vtt=await download(p,'#export')
  assert.equal(vtt.file,read('timed.vtt'))
  screen.name=vtt.name
  if(width===1440)report.webvtt=vtt.file
  await ctx.close()
 }
 if(after)await practice(browser)
 assert.deepEqual(report.errors,[])
}
;(async()=>{
 const browser=await chromium.launch({args:['--disable-gpu']})
 try {await check(browser)} finally {await browser.close();const out=JSON.stringify(report,null,2);fs.writeFileSync('review/'+phase+'-run.json',out);console.log(out)}
})()
