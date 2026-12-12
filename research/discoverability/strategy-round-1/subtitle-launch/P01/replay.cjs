const fs = require('node:fs'), assert = require('node:assert/strict')
const {spawn} = require('node:child_process')
const {chromium} = require('playwright')
const phase = process.argv[2] || 'replay'
const root = 'site/productive-ui/apps/subtitle-studio/'
const prefix = 'observations/'+phase
const read = f=>fs.readFileSync(f,'utf8')
const observations = {phase, at:new Date().toISOString(), entry:[], errors:[]}
const serve = spawn('python3',['-u','-m','http.server','0','--bind','127.0.0.1','--directory','site'],{stdio:['ignore','pipe','ignore']})
let browser
async function download(page){
  const [d] = await Promise.all([page.waitForEvent('download'),page.click('#export')])
  return {name:d.suggestedFilename(),content:read(await d.path())}
}
async function independent(page,vtt){
  await page.goto(base+'sundown.vtt')
  return page.evaluate(async ({vtt,base})=>{
    document.body.innerHTML='<video muted playsinline><track kind="captions" default></video>'
    const video=document.querySelector('video'),track=video.querySelector('track')
    const ready = new Promise((yes,no)=>{track.onload=yes;track.onerror=()=>no(Error('VTT failed'))})
    track.src=URL.createObjectURL(new Blob([vtt],{type:'text/vtt'}))
    track.track.mode='showing'
    video.src=base+'sundown.webm'
    await ready
    await new Promise(ok=>{if(video.readyState>=1)ok();else video.onloadedmetadata=ok})
    const parsed=Array.from(track.track.cues,c=>[c.id,c.startTime,c.endTime,c.text])
    const active={}
    for(const t of [3.15,3.25,5.65,5.75]){
      await new Promise(ok=>{video.onseeked=ok;video.currentTime=t})
      active[t]=Array.from(track.track.activeCues,c=>c.id)
    }
    return {parsed,active}
  },{vtt,base})
}
let base
async function run(){
  const info = await new Promise(ok=>serve.stdout.once('data',ok))
  base='http://127.0.0.1:'+String(info).match(/port (\d+)/)[1]+'/productive-ui/apps/subtitle-studio/'
  browser = await chromium.launch({args:['--disable-gpu']})
  observations.browser=browser.version()
  for(const [width,height] of [[1440,900],[390,844],[320,568]]){
    const context = await browser.newContext({viewport:{width,height},hasTouch:width<600})
    const p=await context.newPage()
    p.setDefaultTimeout(6500)
    p.on('pageerror',e=>observations.errors.push(e.message))
    const open = await p.goto(base)
    await p.evaluate(()=>document.fonts.ready)
    const entry = await p.evaluate(()=>({
      title:document.title, description:document.querySelector('meta[name=description]').content,
      visible:document.body.innerText,links:Array.from(document.links).filter(l=>l.getClientRects().length).map(l=>[l.innerText,l.getAttribute('href')]),
      demoTop:document.querySelector('#welcome [data-demo]').getBoundingClientRect().top,
      ctaBottom:document.querySelector('#welcome [data-demo] span').getBoundingClientRect().bottom,
      overflow:document.documentElement.scrollWidth-innerWidth
    }))
    const item={width,height,status:open.status(),entry}
    observations.entry.push(item)
    await p.waitForFunction(()=>document.querySelector('.cover video').readyState>=2)
    await p.screenshot({path:prefix+'-'+width+'.jpg',quality:80,fullPage:true})
    const act = async sel=>width<600?p.tap(sel):p.click(sel)
    await act('#welcome [data-demo]')
    await p.waitForSelector('#play:enabled')
    const state=()=>p.evaluate(()=>({
       cue:document.querySelector('#number').textContent,start:document.querySelector('#start').value,end:document.querySelector('#end').value,
       caption:document.querySelector('#caption').value,preview:document.querySelector('#subtitles').innerText,overflow:document.documentElement.scrollWidth-innerWidth,
       adjustBottom:document.querySelector('#later').getBoundingClientRect().bottom
    }))
    item.initial=await state()
    await act('#later')
    await p.fill('#caption','聽到第二聲。\nA higher note follows.')
    item.edited=await state()
    const out=await download(p)
    item.download=out.name
    item.matchesTimedVTT=out.content===read(root+'timed.vtt')
    assert(item.matchesTimedVTT)
    if(width===1440) {
      fs.writeFileSync(prefix+'-export.vtt',out.content)
      const player = await context.newPage()
      observations.native = await independent(player,out.content)
      assert.deepEqual(observations.native.active,{'3.15':[],'3.25':['02'],'5.65':['02'],'5.75':[]})
      await player.close()
    }
    await context.close()
  }
  const direct=await browser.newPage()
  await direct.goto(base+'?demo=sundown')
  if(phase!=='before')await direct.waitForSelector('#play:enabled',{timeout:6000})
  observations.direct=await direct.evaluate(()=>({inEditor:!document.querySelector('#editor').hidden,selected:document.querySelector('#number').innerText}))
  await direct.close()
  if(phase!=='before')await extended()
}
async function extended(){
  const {AxeBuilder}=require('@axe-core/playwright')
  const context=await browser.newContext()
  const p=await context.newPage()
  p.setDefaultTimeout(6000)
  const problems=[]
  p.on('pageerror',e=>problems.push(e.message))
  const requests=new Set()
  p.on('request',r=>requests.add(r.method()+' '+r.url().replace(base,'./')))
  observations.a11y={}
  observations.enlarged=[]
  async function enlarged(view){
    await p.evaluate(()=>{document.documentElement.style.fontSize='200%'})
    await p.evaluate(()=>document.fonts.ready)
    for(const width of [1440,390,320]){
      await p.setViewportSize({width,height:width===1440?900:568})
      const obs=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,wide:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>[e.tagName,e.id,e.className]).slice(0,8)}))
      observations.enlarged.push({view,width,...obs})
    }
    await p.evaluate(()=>{document.documentElement.style.fontSize=''})
    await p.setViewportSize({width:1440,height:900})
  }
  async function audit(view,page=p){
    const {violations}=await new AxeBuilder({page}).analyze()
    observations.a11y[view]=violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' '))])
  }
  await p.goto(base)
  await audit('entry')
  await enlarged('entry')
  await p.click('a[href="timing.html"]')
  await p.waitForSelector('#sample')
  await audit('guide')
  await enlarged('guide')
  await p.waitForFunction(()=>document.querySelector('#sample').readyState>=3)
  observations.guide=[]
  for(const [width,height] of [[1440,900],[390,844],[320,568]]){
    await p.setViewportSize({width,height})
    await p.screenshot({path:prefix+'-guide-'+width+'.jpg',fullPage:true,quality:78})
    observations.guide.push({width,overflow:await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)})
  }
  await p.setViewportSize({width:1440,height:900})
  observations.player=[]
  async function nativeResult(){
    await p.waitForFunction(()=>document.querySelector('#result').innerText.includes('4 cues'))
    await p.waitForFunction(()=>document.querySelector('#sample').currentTime>3.24)
    return await p.evaluate(()=>{
      const v=document.querySelector('#sample')
      v.pause()
      const tr=Array.from(v.textTracks).find(t=>t.mode==='showing')
      return {result:document.querySelector('#result').textContent,active:Array.from(tr.activeCues,c=>c.text),playedAt:v.currentTime}
    })
  }
  for(const i of [0,1]){
    await p.click('[data-track="'+i+'"]')
    observations.player.push(await nativeResult())
  }
  await p.click('a[href="./?demo=sundown"]')
  await p.waitForSelector('#play:enabled')
  await audit('editor')
  await enlarged('editor')
  observations.static=await p.evaluate(()=>({canonical:document.querySelector('link[rel=canonical]').href,app:JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)}))
  observations.lesson={initial:await p.innerText('#message')}
  await p.keyboard.press(']')
  await p.click('#undo')
  assert.equal(await p.inputValue('#start'),'00:03.100')
  await p.click('#later')
  observations.lesson.updated=await p.innerText('#message')
  await p.fill('#caption','聽到第二聲。\nA higher note follows.')
  await p.click('#play')
  await p.waitForFunction(()=>document.querySelector('#film').currentTime>3.5)
  await p.click('#play')
  await p.screenshot({path:prefix+'-editor.jpg',quality:80})
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await context.setOffline(true)
  await p.reload()
  await p.waitForSelector('#play:enabled')
  const exported=await download(p)
  observations.offline={url:p.url().replace(base,'./'),file:exported.name,matches:exported.content===read(root+'timed.vtt')}
  observations.downloadLink=await p.innerText('#message a')
  await p.click('#message a')
  await p.waitForSelector('#sample')
  await p.setInputFiles('#local',{name:exported.name,mimeType:'text/vtt',buffer:Buffer.from(exported.content)})
  observations.player.push(await nativeResult())
  await context.setOffline(false)
  let confirmed
  p.once('dialog',async d=>{confirmed=d.message();await d.dismiss()})
  await p.goto(base+'?demo=sundown')
  await p.waitForFunction(()=>!location.search)
  await p.waitForTimeout(180)
  observations.cancel={prompt:confirmed,savedEdit:(await download(p)).content===exported.content}
  await p.click('#files')
  await p.click('#options a[href="timing.html"]')
  await p.waitForSelector('#sample')
  observations.menuURL=p.url().replace(base,'./')
  assert(observations.cancel.savedEdit)
  await context.close()
  const own=await browser.newContext()
  const page=await own.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>problems.push(e.message))
  page.on('request',r=>requests.add(r.method()+' '+r.url().replace(base,'./')))
  await page.goto(base)
  const pick=async (selector,path)=>{
    const [f]=await Promise.all([page.waitForEvent('filechooser'),page.click(selector)])
    await f.setFiles(path)
  }
  await pick('#welcome [data-open=video]',root+'sundown.webm')
  await page.waitForSelector('#play:enabled')
  await pick('.listhead [data-open=vtt]',root+'sundown.vtt')
  await page.waitForSelector('#rows button:nth-child(4)')
  await page.selectOption('#target','all')
  await page.click('#earlier')
  await page.click('#earlier')
  await page.click('#earlier')
  const all=await download(page)
  observations.all=await independent(await own.newPage(),all.content)
  assert.deepEqual(observations.all.parsed.map(c=>c[1]),[.3,2.8,5.7,8.5])
  await page.click('#undo')
  await page.click('#undo')
  await page.click('#undo')
  assert.equal((await download(page)).content,read(root+'sundown.vtt'))
  const fixture='WEBVTT sample\n\nSTYLE\n::cue { color: yellow }\n\nREGION\nid:one\nwidth:80%\n\nNOTE Test\n\nalpha\n00:00:01.000 --> 00:00:02.000 line:80% align:start\n<i>Hello</i>\n'
  await pick('.listhead [data-open=vtt]',{name:'formatted.vtt',mimeType:'text/vtt',buffer:Buffer.from(fixture)})
  await page.waitForFunction(()=>document.querySelector('#filename').innerText==='formatted.vtt')
  await page.selectOption('#target','both')
  await page.keyboard.press('Shift+BracketRight')
  const formatted=await download(page)
  observations.metadata={input:fixture,output:formatted.content}
  assert.equal(formatted.content,fixture.replace('01.000','01.010').replace('02.000','02.010'))
  observations.requests=[...requests].filter(u=>!u.includes('blob:'))
  observations.errors.push(...problems)
  await own.close()
  const noscript=await browser.newContext({javaScriptEnabled:false})
  const off=await noscript.newPage()
  await off.goto(base)
  observations.noJS={entry:await off.innerText('#welcome'),links:await off.locator('#welcome a').evaluateAll(ls=>ls.map(l=>l.getAttribute('href')))}
  await off.goto(base+'timing.html')
  observations.noJS.guide=await off.innerText('main')
  await noscript.close()
}

run().catch(e=>{observations.errors.push(String(e));process.exitCode=1}).finally(async()=>{
  if(browser)await browser.close()
  serve.kill()
  fs.writeFileSync(prefix+'.json',JSON.stringify(observations,null,2)+'\n')
  console.log(JSON.stringify(observations))
})
