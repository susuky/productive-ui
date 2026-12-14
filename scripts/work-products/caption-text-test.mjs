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

async function nativeTrack(page,content){
 return page.evaluate(content=>new Promise((resolve,reject)=>{
  const video=document.createElement('video'),element=document.createElement('track')
  const url=URL.createObjectURL(new Blob([content],{type:'text/vtt'}))
  const cleanup=()=>{video.remove();URL.revokeObjectURL(url)}
  const timeout=setTimeout(()=>{cleanup();reject(Error('Native text track did not load'))},3000)
  element.onload=()=>{
   clearTimeout(timeout)
   const cues=[...element.track.cues].map(c=>{
    const fragment=c.getCueAsHTML(),walker=document.createTreeWalker(fragment,NodeFilter.SHOW_PROCESSING_INSTRUCTION)
    const timestamps=[]
    while(walker.nextNode())timestamps.push(walker.currentNode.data)
    return {id:c.id,start:c.startTime,end:c.endTime,text:fragment.textContent,timestamps}
   })
   cleanup();resolve(cues)
  }
  element.onerror=()=>{clearTimeout(timeout);cleanup();reject(Error('Native text track rejected export'))}
  video.append(element);document.body.append(video);element.track.mode='hidden';element.src=url
 }),content)
}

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
  legacy.track.cues[0].text='票價 < $5。\nTickets < $5. File --> Open.'
  delete legacy.track.cues[0].payload
  for(const item of legacy.history)for(const c of item.track.cues){if(c.payload!==null)c.text=c.payload;delete c.payload}
  await writeFile(work+'/legacy-'+w+'.json',JSON.stringify(legacy))
  q.once('dialog',d=>d.accept())
  await q.setInputFiles('#json',work+'/legacy-'+w+'.json')
  await q.waitForFunction(()=>document.querySelector('#caption').value.includes('Tickets <'))
  assert.equal(await q.inputValue('#caption'),legacy.track.cues[0].text)
  const legacyVtt=await download(q,'#export','legacy-'+w+'.vtt')
  assert(legacyVtt.includes('Tickets &lt; $5.'))
  assert.equal((await nativeTrack(q,legacyVtt))[0].text,legacy.track.cues[0].text)
  await q.click('#undo')
  assert.equal(await q.inputValue('#caption'),'麵 & 茶\nA < B & C')

  {
  const q=await open('subtitle-studio',w,h)
  // Subtitle text can contain a literal timing arrow without becoming a time line.
  const arrowText='Choose File --> Open.\nKeep --&gt; as written.'
  await upload(q,'arrow.srt','1\n00:00:03,200 --> 00:00:05,700\n'+arrowText+'\n')
  assert.equal(await q.inputValue('#caption'),arrowText)
  const arrowVtt=await download(q,'#export','arrow-'+w+'.vtt')
  assert.equal((await nativeTrack(q,arrowVtt))[0].text,arrowText)
  await upload(q,'arrow-cycle.vtt',arrowVtt)
  assert.equal(await q.inputValue('#caption'),arrowText)
  assert((await download(q,'#srt','arrow-'+w+'.srt')).includes(arrowText))
  assert.equal((await nativeTrack(q,await download(q,'#export','arrow-cycle-'+w+'.vtt')))[0].text,arrowText)

  await q.context().close()
  }
  {
  const q=await open('subtitle-studio',w,h)
  // Moving a karaoke cue keeps its word timings at the same relative positions.
  const karaoke='WEBVTT\n\nword-timing\n00:00:03.200 --> 00:00:05.700\nCount <00:00:03.400>two <00:00:04.000>three.\n\nnext-line\n00:00:08.000 --> 00:00:10.000\nNext <00:00:08.200>line.\n'
  await upload(q,'karaoke.vtt',karaoke)
  await q.selectOption('#target','both')
  for(let step=0;step<3;step++)await (w<600?q.tap('#later'):q.click('#later'))
  let timed=await nativeTrack(q,await download(q,'#export','karaoke-'+w+'.vtt'))
  assert.deepEqual(timed.map(c=>[c.start,c.end,c.timestamps]),[[3.5,6,['00:00:03.700','00:00:04.300']],[8,10,['00:00:08.200']]])
  await q.reload();await ready(q)
  assert.deepEqual((await nativeTrack(q,await download(q,'#export','karaoke-reload-'+w+'.vtt'))),timed)
  await q.click('#files')
  await download(q,'#backup','karaoke-'+w+'.json')
  const restored=await open('subtitle-studio',w,h)
  await restored.setInputFiles('#json',work+'/karaoke-'+w+'.json');await ready(restored)
  assert.deepEqual((await nativeTrack(restored,await download(restored,'#export','karaoke-transfer-'+w+'.vtt'))),timed)
  await restored.click('#undo')
  timed=await nativeTrack(restored,await download(restored,'#export','karaoke-undo-'+w+'.vtt'))
  assert.deepEqual([timed[0].start,timed[0].timestamps],[3.4,['00:00:03.600','00:00:04.200']])
  await restored.selectOption('#target','all');await restored.click('#earlier')
  timed=await nativeTrack(restored,await download(restored,'#export','karaoke-all-'+w+'.vtt'))
  assert.deepEqual(timed.map(c=>[c.start,c.timestamps]),[[3.3,['00:00:03.500','00:00:04.100']],[7.9,['00:00:08.100']]])
  await restored.selectOption('#target','start');await restored.click('#later')
  timed=await nativeTrack(restored,await download(restored,'#export','karaoke-start-'+w+'.vtt'))
  assert.deepEqual([timed[0].start,timed[0].timestamps],[3.4,['00:00:03.500','00:00:04.100']])
  await restored.selectOption('#target','end');await restored.click('#later')
  timed=await nativeTrack(restored,await download(restored,'#export','karaoke-end-'+w+'.vtt'))
  assert.deepEqual([timed[0].end,timed[0].timestamps],[5.9,['00:00:03.500','00:00:04.100']])
  await restored.context().close()

  await q.context().close()
  }
  {
  const q=await open('subtitle-studio',w,h)
  // STYLE/REGION can name timed cues; real metadata remains separate.
  const notes=['NOTE Editing instructions\nUse File --> Open to choose the film.','NOTE Previous draft\nOld interval: 00:00:01.000 --> 00:00:03.000']
  const ids=['STYLE guide','REGION north','STYLE','REGION','NOTE text','NOTE']
  const identified='WEBVTT\n\nSTYLE\n::cue { color: yellow; }\n\nREGION\nid:side\nwidth:40%\n\n'+notes.join('\n\n')+'\n\n'+ids.map((id,i)=>id+'\n00:00:0'+(i+1)+'.000 --> 00:00:0'+(i+2)+'.000\nInstruction '+(i+1)+'.').join('\n\n')+'\n'
  await upload(q,'identifiers.vtt',identified)
  assert.equal(await q.locator('.row').count(),ids.length)
  assert.equal((await project(q)).track.extras.length,4)
  await q.selectOption('#target','all');await q.click('#later')
  const identifiedVtt=await download(q,'#export','identifiers-'+w+'.vtt')
  for(const note of notes)assert(identifiedVtt.includes(note))
  assert.deepEqual((await nativeTrack(q,identifiedVtt)).map(c=>[c.id,c.start,c.text]),ids.map((id,i)=>[id,i+1.1,'Instruction '+(i+1)+'.']))


  // Recover actual old project structure, including a retained edit and its Undo.
  const kept={id:'ordinary',start:3200,end:5700,settings:'',text:'Saved correction.',payload:'Saved correction.'}
  const hidden='STYLE guide\n00:00:01.000 --> 00:00:02.000\nFirst instruction.'
  const oldTrack={name:'legacy-identifiers.vtt',header:'WEBVTT',extras:['NOTE Production note',...notes,hidden],cues:[kept],selected:0}
  const oldProject={track:oldTrack,history:[{action:'caption edit',at:3200,track:{...oldTrack,cues:[{...kept,text:'Original wording.',payload:'Original wording.'}]}}],at:3200,video:'',demo:false}
  q.once('dialog',d=>d.accept())
  await q.setInputFiles('#json',{name:'legacy-identifiers.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(oldProject))})
  await q.waitForFunction(()=>document.querySelector('#filename').textContent==='legacy-identifiers.vtt')
  assert.equal(await q.locator('.row').count(),2)
  assert.equal(await q.inputValue('#caption'),'Saved correction.')
  assert.equal((await project(q)).track.selected,1)
  assert.deepEqual((await project(q)).track.extras,['NOTE Production note',...notes])
  await q.reload();await ready(q)
  assert.equal(await q.locator('.row').count(),2)
  assert.equal(await q.inputValue('#caption'),'Saved correction.')
  assert.deepEqual((await nativeTrack(q,await download(q,'#export','legacy-identifiers-'+w+'.vtt'))).map(c=>[c.id,c.start,c.text]),[['STYLE guide',1,'First instruction.'],['ordinary',3.2,'Saved correction.']])
  await q.click('#undo')
  assert.equal(await q.inputValue('#caption'),'Original wording.')
  assert.equal(await q.locator('.row').count(),2)

  await q.context().close()
  }

  {
  const q=await open('subtitle-studio',w,h)
  // Common SRT tags describe formatting; literal references stay as written.
  const source='<i>Bonjour.</i>\n<b>第二行</b> <u>Ready & steady < $5.</u>\nType &lt; and &amp; literally.'
  const readable='Bonjour.\n第二行 Ready & steady < $5.\nType &lt; and &amp; literally.'
  await upload(q,'formatted.srt','1\n00:00:01,000 --> 00:00:03,000\n'+source+'\n')
  assert.equal(await q.inputValue('#caption'),readable)
  await q.click('#later')
  const exported=await download(q,'#export','formatted-'+w+'.vtt')
  assert(exported.includes('<i>Bonjour.</i>'))
  assert(exported.includes('<b>第二行</b> <u>Ready &amp; steady &lt; $5.</u>'))
  assert.deepEqual((await nativeTrack(q,exported)).map(c=>[c.start,c.end,c.text]),[[1.1,3.1,readable]])
  assert((await download(q,'#srt','formatted-'+w+'.srt')).includes(readable))
  await q.reload();await ready(q)
  assert.equal(await q.inputValue('#caption'),readable)
  await q.click('#undo')
  const restored=await nativeTrack(q,await download(q,'#export','formatted-undo-'+w+'.vtt'))
  assert.deepEqual(restored.map(c=>[c.start,c.end,c.text]),[[1,3,readable]])
  await q.context().close()
  }

  await p.context().close();await q.context().close()
  console.log('Caption text: native playback, literal references, SRT, 3 cycles, styled timing, Undo, transfer and legacy recovery',w)
 }
 await writeFile(work+'/caption-text-results.json',JSON.stringify(results,null,2))
} finally {await done()}
