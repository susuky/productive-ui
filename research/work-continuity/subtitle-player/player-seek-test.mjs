import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {work,open,origin,done,browser,download} from './helpers.mjs'
const results=[]
try{
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
  const p=await open('subtitle-studio',width,height)
  await p.locator('.cover').click()
  await p.waitForFunction(()=>document.querySelector('#start').value==='00:03.100')
  await p.locator('#later').click();await p.locator('#caption').fill('聽到第二聲。\nA higher note follows.')
  const file='player-'+width+'.vtt';await download(p,'#export',file)
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<600}),q=await context.newPage();q.setDefaultTimeout(5000)
  await q.goto(origin+'/apps/subtitle-studio/playback.html',{waitUntil:'domcontentloaded'})
  await q.locator('#file').setInputFiles(work+'/'+file)
  await q.waitForFunction(()=>Array.from(document.querySelector('video').textTracks).some(t=>t.label==='Your export'&&t.cues?.length===4))
  await q.waitForFunction(()=>document.querySelector('video').readyState>=2)
  await q.waitForTimeout(200)
  const observations=await q.evaluate(async()=>{
   const video=document.querySelector('video'),tracks=()=>Array.from(video.textTracks,t=>({label:t.label,mode:t.mode,cues:Array.from(t.cues||[],c=>[c.startTime,c.endTime,c.text]),active:Array.from(t.activeCues||[],c=>c.text)}));const samples=[]
   for(const time of [3.15,3.25,5.8]){video.currentTime=time;await new Promise(r=>video.addEventListener('seeked',r,{once:true}));await new Promise(r=>requestAnimationFrame(r));samples.push({time,tracks:tracks()})}
   return {samples,overflow:document.documentElement.scrollWidth-innerWidth}
  })
  await q.evaluate(()=>{document.querySelector('video').currentTime=3.25});await q.screenshot({path:work+'/player-'+width+'.jpg',quality:85})
  const record={width,height,browser:browser.version(),observations}
  try{
   assert.equal(observations.overflow,0)
   for(const sample of observations.samples){const showing=sample.tracks.filter(t=>t.mode==='showing');assert.equal(showing.length,1,'One selected caption track');assert.equal(showing[0].label,'Your export');assert.deepEqual(showing[0].cues[1],[3.2,5.7,'聽到第二聲。\nA higher note follows.']);assert.deepEqual(showing[0].active,sample.time===3.25?['聽到第二聲。\nA higher note follows.']:[])}
   record.passed=true
  }catch(e){record.passed=false;record.error=e.message}
  results.push(record);console.log(width,record.passed,record.error||'single exported track')
  await p.context().close();await context.close()
 }
}finally{await writeFile(work+'/caption-player.json',JSON.stringify(results,null,2)+'\n');await done()}
if(results.some(x=>!x.passed))process.exitCode=1
