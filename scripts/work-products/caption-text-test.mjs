import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {work,open,productOrigin,done,browser,download} from './helpers.mjs'

const text='麵 & 茶 < $5。\nType &lt; and &amp; literally.'
const raw='<v Alice><i>麵 &amp; 茶</i></v>\nA &lt; B &amp; C'
const styled='WEBVTT Caption fixture\n\nNOTE Keep this note\n\nSTYLE\n::cue(i) { color: yellow; }\n\nspoken-1\n00:00:03.200 --> 00:00:05.700 align:start line:80%\n'+raw+'\n'
const project=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('subtitle-studio.project')))
const ready=p=>p.waitForFunction(()=>document.querySelectorAll('.row').length>0)
const upload=async(p,name,content)=>{
 await p.setInputFiles('#vtt',{name,mimeType:name.endsWith('.srt')?'application/x-subrip':'text/vtt',buffer:Buffer.from(content)})
 await ready(p)
 await p.waitForFunction(name=>document.querySelector('#filename').textContent===name,name)
}
const results=[]
async function playback(file,expected,w,h){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<600})
 const p=await ctx.newPage()
 await p.goto(productOrigin+'/apps/subtitle-studio/playback.html')
 await p.setInputFiles('#file',work+'/'+file)
 await p.waitForFunction(()=>[...document.querySelector('video').textTracks].some(t=>t.mode==='showing'&&t.cues?.length))
 const actual=await p.evaluate(async()=>{
  const v=document.querySelector('video')
  v.muted=true;v.currentTime=3.55
  await v.play()
  await new Promise(r=>{const step=()=>v.currentTime>=3.68?r():requestAnimationFrame(step);step()})
  const showing=[...v.textTracks].filter(t=>t.mode==='showing')
  const result={at:v.currentTime,paused:v.paused,tracks:showing.length,text:showing.flatMap(t=>[...t.activeCues].map(c=>c.getCueAsHTML().textContent))}
  v.pause();return result
 })
 assert.equal(actual.paused,false)
 assert.equal(actual.tracks,1)
 assert.deepEqual(actual.text,[expected])
 await p.screenshot({path:work+'/'+file+'.png'})
 await ctx.close()
 return actual
}
try {
 for(const [w,h] of [[1440,900],[390,844],[320,568]]){
  const p=await open('subtitle-studio',w,h)
  await p.click('.cover')
  await ready(p)
  await p.click('#later')
  await p.fill('#caption',text)
  assert.equal(await p.locator('#subtitles').textContent(),text)
  await p.reload();await ready(p)
  assert.equal(await p.inputValue('#caption'),text)
  await p.context().setOffline(true);await p.reload();await ready(p)
  assert.equal(await p.inputValue('#caption'),text)
  await p.context().setOffline(false)
  const vtt=await download(p,'#export','caption-'+w+'.vtt')
  assert(vtt.includes('麵 &amp; 茶 &lt; $5。\nType &amp;lt; and &amp;amp; literally.'))
  const srt=await download(p,'#srt','caption-'+w+'.srt')
  assert(srt.includes(text))
  results.push({width:w,playback:await playback('caption-'+w+'.vtt',text,w,h)})
  await p.click('#files')
  await download(p,'#backup','caption-'+w+'.json')
  const q=await open('subtitle-studio',w,h)
  await q.setInputFiles('#json',work+'/caption-'+w+'.json');await ready(q)
  assert.equal(await q.inputValue('#caption'),text)
  await q.click('#undo')
  assert.equal(await q.inputValue('#caption'),'A higher note follows.')
  // Every import/export cycle must retain literal reference-looking text.
  let previous=vtt
  for(let cycle=0;cycle<3;cycle++){
   await upload(q,'cycle.vtt',previous)
   await q.click('#next')
   assert.equal(await q.inputValue('#caption'),text)
   previous=await download(q,'#export','cycle-'+w+'-'+cycle+'.vtt')
  }
  await upload(q,'literal.srt','1\n00:00:03,200 --> 00:00:05,700\n'+text+'\n')
  assert.equal(await q.inputValue('#caption'),text)
  const srtAgain=await download(q,'#srt','srt-'+w+'.srt');assert(srtAgain.includes(text))
  await upload(q,'styled.vtt',styled)
  assert.equal(await q.inputValue('#caption'),'麵 & 茶\nA < B & C')
  await q.click('#later')
  const retained=await download(q,'#export','styled-'+w+'.vtt')
  assert(retained.includes(raw));assert(retained.includes('line:80%'));assert(retained.includes('NOTE Keep this note'));assert(retained.includes('::cue(i)'))
  await q.fill('#caption','<i>literal</i> &lt;')
  const edited=await download(q,'#export','styled-edited-'+w+'.vtt')
  assert(edited.includes('&lt;i>literal&lt;/i> &amp;lt;'))
  await q.click('#undo')
  assert((await download(q,'#export','styled-undo-'+w+'.vtt')).includes(raw))
  // Recover a real pre-fix project, including its Undo history.
  const legacy=await project(q)
  legacy.track.cues[0].text='票價 < $5。\nTickets < $5.'
  delete legacy.track.cues[0].payload
  for(const item of legacy.history)for(const c of item.track.cues){if(c.payload!==null)c.text=c.payload;delete c.payload}
  await writeFile(work+'/legacy-'+w+'.json',JSON.stringify(legacy))
  q.once('dialog',d=>d.accept())
  await q.setInputFiles('#json',work+'/legacy-'+w+'.json')
  await q.waitForFunction(()=>document.querySelector('#caption').value.includes('Tickets <'))
  assert.equal(await q.inputValue('#caption'),legacy.track.cues[0].text)
  assert((await download(q,'#export','legacy-'+w+'.vtt')).includes('Tickets &lt; $5.'))
  await q.click('#undo')
  assert.equal(await q.inputValue('#caption'),'麵 & 茶\nA < B & C')
  await p.context().close();await q.context().close()
  console.log('Caption text: native playback, literal references, SRT, 3 cycles, styled timing, Undo, transfer and legacy recovery',w)
 }
 await writeFile(work+'/caption-text-results.json',JSON.stringify(results,null,2))
} finally {await done()}
