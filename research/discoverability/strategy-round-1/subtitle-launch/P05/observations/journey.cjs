const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict')
const {URL:entry,APP,LIVE}=process.env
const download=async(p,selector,file)=>{
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator(selector).click()])
 await d.saveAs(file);return d.suggestedFilename()
}
;(async()=>{
 const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 try {
 const log={at:new Date(),pipeline:'landing links → local files → edit → download → native player → editor → saved project',runs:[]}
 for(const [width,height] of [[1440,900],[320,568],[390,844]]){
  const mobile=width<400,ctx=await b.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
  const p=await ctx.newPage();p.setDefaultTimeout(6500)
  const obs={width,height,errors:[],requests:[]}
  const travel=async()=>p.evaluate(()=>({url:location.href,width:document.body.scrollWidth,canonical:document.querySelector('link[rel=canonical]').href}))
  p.on('pageerror',err=>obs.errors.push(err.message))
  p.on('request',r=>{if(r.url().startsWith('http'))obs.requests.push([r.method(),r.url()])})
  await p.goto(entry);obs.entry=await travel()
  assert.equal(obs.entry.canonical,LIVE)
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  const action=sel=>mobile?p.locator(sel).tap():p.locator(sel).click()
  if(width===390){
   for(const name of ['sundown.webm','sundown.vtt','timed.vtt']){
    await download(p,'nav a[href="'+name+'"]','observations/'+name)
   }
   await ctx.setOffline(true)
   const choose=async (id,f)=>{
    const [fc]=await Promise.all([p.waitForEvent('filechooser'),action('#welcome [data-open="'+id+'"]:visible, #editor [data-open="'+id+'"]:visible')])
    await fc.setFiles('observations/'+f)
   }
   await choose('video','sundown.webm')
   await p.locator('#play:enabled').waitFor()
   await choose('vtt','sundown.vtt')
   await action('#rows button:nth-of-type(2)')
  }else await action('.cover')
  await p.locator('#play:enabled').waitFor()
  assert.equal(await p.locator('#start').inputValue(),'00:03.100')
  await action('#later');await action('#undo');assert.equal(await p.locator('#start').inputValue(),'00:03.100')
  await action('#later');await p.locator('#caption').fill('聽到第二聲。\nA higher note follows.')
  const path='observations/journey-'+width+'.vtt'
  obs.name=await download(p,'#export',path)
  assert.equal(fs.readFileSync(path,'utf8'),fs.readFileSync(APP+'/timed.vtt','utf8'))
  if(width===390){await action('#files');await action('#menu a[href="playback.html"]')}
  else await action('#message a')
  await p.waitForURL('**/playback.html')
  obs.player=await travel();assert.equal(obs.player.canonical,LIVE+'playback.html')
  await p.waitForFunction(()=>document.querySelector('video').textTracks[0].cues?.length===4)
  obs.defaults=await p.evaluate(()=>[...document.querySelector('video').textTracks].map(t=>[t.label,t.mode,t.cues?.length]))
  await p.locator('#file').setInputFiles(path)
  await p.getByText('4 cues · Cue 02, 3.200–5.700 s').waitFor()
  obs.text=await p.locator('#result').innerText()
  obs.native=await p.evaluate(async()=>{
    const v=document.querySelector('video'),t=v.textTracks[2],second=t.cues[1]
    v.muted=true;v.currentTime=2.9;v.playbackRate=2
    const events=[]
    await new Promise((res,rej)=>{
      const timer=setTimeout(()=>rej(Error('no cue exit')),4300)
      second.onenter=()=>events.push(['entered',v.currentTime,[...t.activeCues].map(c=>c.text)])
      second.onexit=()=>{events.push(['exited',v.currentTime]);v.pause();clearTimeout(timer);res()}
      v.play().catch(rej)
    })
    return {events,loaded:[...t.cues].map(c=>[c.id,c.startTime,c.endTime,c.text])}
  })
  assert.equal(obs.native.events[0][2][0],'聽到第二聲。\nA higher note follows.')
  await p.screenshot({path:'observations/check-'+width+'.jpg',quality:85,fullPage:true})
  await action('main > a')
  await p.waitForURL(entry)
  await p.locator('#play:enabled').waitFor()
  obs.restored=await p.locator('#caption').inputValue()
  assert.equal(obs.restored,'聽到第二聲。\nA higher note follows.')
  assert.equal(await p.locator('#start').inputValue(),'00:03.200')
  assert.equal(obs.errors.length,0)
  assert.equal(obs.player.width,width)
  await ctx.close()
  log.runs.push(obs);console.log(width,obs.text,obs.native.events)
  fs.writeFileSync('observations/journey.json',JSON.stringify(log,null,2))
 }
 const p=await b.newPage({javaScriptEnabled:false})
 await p.goto(entry)
 await p.getByRole('link',{name:'Check playback'}).click()
 log.noJS=await p.locator('body').innerText()
 await p.waitForFunction(()=>document.querySelector('video').textTracks[0].cues?.length===4)
 log.noJSTrack=await p.evaluate(()=>Array.from(document.querySelector('video').textTracks[0].cues,x=>x.text))
 fs.writeFileSync('observations/journey.json',JSON.stringify(log,null,2))
 }finally{await b.close()}
})()
