import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/subtitle-independent'
const {work,open,productOrigin,done,browser,download}=await import('../../../scripts/work-products/helpers.mjs')
const results={journeys:[],variants:[],srtConsumer:null}
const project=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('subtitle-studio.project')))
async function native(p,text) {
 return p.evaluate(text=>new Promise((resolve,reject)=>{
  const v=document.createElement('video'),t=document.createElement('track'),u=URL.createObjectURL(new Blob([text],{type:'text/vtt'}))
  const finish=()=>{v.remove();URL.revokeObjectURL(u)}
  const timer=setTimeout(()=>{finish();reject(Error('Native track load timeout'))},3000)
  t.onload=()=>{clearTimeout(timer);const rows=[...t.track.cues].map(c=>{
   const f=c.getCueAsHTML(),w=document.createTreeWalker(f,NodeFilter.SHOW_PROCESSING_INSTRUCTION),words=[]
   while(w.nextNode())words.push(w.currentNode.data)
   const r=c.region
   return {id:c.id,start:c.startTime,end:c.endTime,text:f.textContent,raw:c.text,words,line:c.line,position:c.position,size:c.size,align:c.align,vertical:c.vertical,region:r?{id:r.id,width:r.width,lines:r.lines,regionAnchorX:r.regionAnchorX,regionAnchorY:r.regionAnchorY,viewportAnchorX:r.viewportAnchorX,viewportAnchorY:r.viewportAnchorY}:null}
  });finish();resolve(rows)}
  t.onerror=()=>{clearTimeout(timer);finish();reject(Error('Native rejected track'))}
  v.append(t);document.body.append(v);t.track.mode='hidden';t.src=u
 }),text)
}
async function choose(p,id,file){
 await p.locator('#files').click()
 const pending=p.waitForEvent('filechooser')
 await p.locator('#options [data-open="'+id+'"]').click()
 await (await pending).setFiles(file)
}
async function captions(p,name,text){
 await choose(p,'vtt',{name,mimeType:name.endsWith('.srt')?'application/x-subrip':'text/vtt',buffer:Buffer.from(text)})
 await p.waitForFunction(name=>document.querySelector('#filename').textContent===name,name)
}
async function localVideo(p){
 await choose(p,'video','docs/apps/subtitle-studio/sundown.webm')
 await p.waitForFunction(()=>document.querySelector('#film').readyState>=1 && document.querySelector('#film').src.startsWith('blob:'))
}
async function exportNative(p,name){const text=await download(p,'#export',name);return {text,cues:await native(p,text)}}
const raw='WEBVTT Community captions\nLanguage: zh-Hant\n\nNOTE Bilingual draft for the café.\n\nSTYLE\n::cue(.aside) { color: lime; }\n\nREGION\nid:bottom\nwidth:80%\nlines:3\nregionanchor:0%,100%\nviewportanchor:10%,95%\n\narrival\n00:00:00.500 --> 00:00:02.200 line:80% position:25% size:50% align:start\n<v Mei><b>到了 &amp; Hello.</b></v>\n\ntea\n00:00:03.100 --> 00:00:05.600 align:start line:80%\n<c.aside>倒茶 <00:00:03.600>pour <00:00:04.200>slowly.</c>\n\noverlap\n00:00:04.900 --> 00:00:06.000 region:bottom\n<v Ben><i>杯子 &lt; $5。</i></v>\n\nleaving\n00:00:08.000 --> 00:00:10.500\nÀ bientôt — 下次見。\nType &amp;lt; literally.\n'
const edited='茶 & sugar < $5。\nType &lt; as text; choose File --> Open.'
const stage=(name)=>console.log('STEP',name)
try {
 let p
 try {
  stage('desktop import local video and WebVTT')
  p=await open('subtitle-studio',1440,900)
  const original=await native(p,raw)
  await localVideo(p)
  await captions(p,'cafe.vtt','\uFEFF'+raw.replaceAll('\n','\r\n'))
  assert.deepEqual((await project(p)).track.cues.map(c=>c.text),original.map(c=>c.text))
  await p.locator('#rows .row').nth(1).click()
  await p.locator('#target').selectOption('both')
  await p.locator('#later').focus()
  await p.keyboard.press(']')
  await p.keyboard.press('Shift+]')
  await p.locator('#target').selectOption('all')
  await p.locator('#earlier').click()
  await p.locator('#target').selectOption('start')
  await p.locator('#later').click()
  await p.locator('#target').selectOption('end')
  await p.locator('#later').click()
  let e=await exportNative(p,'desktop-timing.vtt')
  assert.deepEqual(e.cues.map(c=>[c.start,c.end]),[[.4,2.1],[3.21,5.71],[4.8,5.9],[7.9,10.4]])
  assert.deepEqual(e.cues[1].words,['00:00:03.610','00:00:04.210'])
  for(let i=0;i<4;i++)for(const k of ['id','text','line','position','size','align','vertical','region'])assert.deepEqual(e.cues[i][k],original[i][k])
  assert(e.text.includes('NOTE Bilingual draft'));assert(e.text.includes('Language: zh-Hant'));assert(e.text.includes('::cue(.aside)'))
  stage('desktop edit validation and independent playback')
  const beforeInvalid=await project(p)
  await p.locator('#start').fill('00:06.000')
  await p.locator('#start').press('Enter')
  assert.deepEqual((await project(p)).track,beforeInvalid.track)
  assert.equal((await project(p)).history.length,beforeInvalid.history.length)
  assert.match(await p.locator('#message').innerText(),/End must be after start/)
  await p.locator('#end').fill('00:05.800')
  await p.locator('#end').press('Enter')
  await p.locator('#caption').fill(edited)
  e=await exportNative(p,'desktop-edited.vtt')
  assert.equal(e.cues[1].text,edited);assert.deepEqual(e.cues[1].words,[]);assert.equal(e.cues[1].end,5.8)
  const srt=await download(p,'#srt','desktop-edited.srt')
  assert(srt.includes('00:00:03,210 --> 00:00:05,800\n'+edited))
  const player=await p.context().newPage()
  await player.goto(productOrigin+'/apps/subtitle-studio/playback.html')
  await player.setInputFiles('#file',work+'/desktop-edited.vtt')
  await player.waitForFunction(()=>[...document.querySelector('video').textTracks].some(t=>t.mode==='showing'&&t.cues?.length===4))
  const playing=await player.evaluate(async()=>{
   const v=document.querySelector('video');v.muted=true;v.currentTime=4.95;await v.play()
   await new Promise(r=>{const f=()=>v.currentTime>5.02?r():requestAnimationFrame(f);f()})
   const showing=[...v.textTracks].filter(t=>t.mode==='showing'),out={paused:v.paused,at:v.currentTime,tracks:showing.length,text:showing.flatMap(t=>[...t.activeCues].map(c=>c.getCueAsHTML().textContent))}
   v.pause();return out
  })
  assert.equal(playing.paused,false);assert.equal(playing.tracks,1);assert.deepEqual(playing.text,[edited,original[2].text])
  await player.screenshot({path:work+'/desktop-native.png'})
  await player.close()
  await p.screenshot({path:work+'/desktop-editor.png'})
  stage('desktop reload offline transfer and Undo')
  const saved=await project(p)
  await p.reload()
  await p.waitForFunction(()=>document.querySelector('#film').readyState>=1)
  assert.equal(await p.locator('#caption').inputValue(),edited)
  assert.deepEqual((await project(p)).track,saved.track)
  await p.context().setOffline(true)
  await p.reload()
  await p.waitForFunction(()=>document.querySelector('#film').readyState>=1)
  assert.equal(await p.locator('#caption').inputValue(),edited)
  await p.context().setOffline(false)
  await p.locator('#files').click()
  const json=await download(p,'#backup','desktop-project.json')
  const q=await open('subtitle-studio',1440,900)
  await choose(q,'json',work+'/desktop-project.json')
  await q.waitForFunction(()=>document.querySelector('#caption').value.includes('choose File'))
  assert.deepEqual((await project(q)).track,JSON.parse(json).track)
  assert.equal(await q.locator('#reconnect').innerText(),'Reopen sundown.webm')
  await localVideo(q)
  await q.locator('#undo').click()
  let restored=await exportNative(q,'desktop-undo.vtt')
  assert.equal(restored.cues[1].text,original[1].text)
  assert.deepEqual(restored.cues[1].words,['00:00:03.610','00:00:04.210'])
  assert(restored.text.includes('<c.aside>倒茶'))
  const beforeDelete=(await project(q)).track
  await q.locator('#remove').click()
  assert.equal(await q.locator('#rows .row').count(),3)
  await q.locator('#undo').click()
  assert.deepEqual((await project(q)).track,beforeDelete)
  const beforeCancel=await project(q)
  q.once('dialog',d=>d.dismiss())
  await q.locator('#files').click();await q.locator('#clear').click()
  assert.deepEqual(await project(q),beforeCancel)
  await q.context().close()
  results.journeys.push({name:'desktop',passed:true,viewport:[1440,900],playback:playing,timing:e.cues.map(c=>[c.start,c.end]),originalSettings:original.map(c=>({id:c.id,line:c.line,position:c.position,size:c.size,align:c.align,region:c.region}))})
 } catch(e){results.journeys.push({name:'desktop',passed:false,error:e.stack});console.error('DESKTOP FAILURE',e.stack)} finally{if(p)await p.context().close()}
 for(const [width,height] of [[390,640],[320,568]]){
  let p
  try {
   stage('mobile '+width+' touch SRT editing')
   p=await open('subtitle-studio',width,height)
   await localVideo(p)
   const srt='\uFEFF7\r\n00:00:00,400 --> 00:00:02,000\r\n早安，café。\r\n\r\n14\r\n00:00:03,100 --> 00:00:05,600\r\nTwo cups & one spoon.\r\n第二行。\r\n\r\n29\r\n00:00:07,900 --> 00:00:10,500\r\n最後一行。\r\n'
   await captions(p,'morning.srt',srt)
   assert.equal(await p.locator('#rows .row').count(),3)
   await p.locator('#next').tap()
   await p.locator('#target').selectOption('all')
   await p.locator('#later').tap()
   await p.locator('#target').selectOption('start')
   await p.locator('#earlier').tap()
   await p.locator('#caption').fill('Two cups & sugar < $5。\n第二行：照字面輸出 &lt;。')
   let e=await exportNative(p,'mobile-'+width+'.vtt')
   assert.deepEqual(e.cues.map(c=>[c.start,c.end]),[[.5,2.1],[3.1,5.7],[8,10.6]])
   assert.equal(e.cues[1].text,'Two cups & sugar < $5。\n第二行：照字面輸出 &lt;。')
   const text=await download(p,'#srt','mobile-'+width+'.srt')
   assert(text.startsWith('1\n'));assert(text.includes('第二行：照字面輸出 &lt;。'))
   const before=(await project(p)).track
   await p.reload()
   await p.waitForFunction(()=>document.querySelector('#film').readyState>=1)
   assert.deepEqual((await project(p)).track,before)
   await p.locator('#undo').tap()
   assert.equal(await p.locator('#caption').inputValue(),'Two cups & one spoon.\n第二行。')
   await p.locator('#files').tap()
   assert(await p.locator('#backup').isVisible())
   await p.locator('#menu [aria-label="Close"]').tap()
   const overflow=await p.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,height:innerHeight,body:document.documentElement.scrollHeight}))
   assert.equal(overflow.doc,overflow.width)
   await p.evaluate(()=>scrollTo(0,0))
   await p.screenshot({path:work+'/mobile-'+width+'-top.png'})
   await p.locator('#caption').scrollIntoViewIfNeeded()
   await p.screenshot({path:work+'/mobile-'+width+'-edit.png'})
   results.journeys.push({name:'mobile '+width,passed:true,viewport:[width,height],overflow,cues:e.cues.map(c=>({start:c.start,end:c.end,text:c.text}))})
  } catch(e){results.journeys.push({name:'mobile '+width,passed:false,error:e.stack});console.error('MOBILE FAILURE',width,e.stack)}finally{if(p)await p.context().close()}
 }
 stage('independent WebVTT syntax neighbours')
 {
  const p=await open('subtitle-studio')
  const variants=[
   ['note-arrow','WEBVTT\n\nNOTE Editing instructions\nUse File --> Open to choose the film.\n\none\n00:00:01.000 --> 00:00:03.000\nFirst line.\n\ntwo\n00:00:04.000 --> 00:00:06.000\nSecond line.\n'],
   ['note-time-text','WEBVTT\n\nNOTE Previous draft\nOld interval: 00:00:01.000 --> 00:00:03.000\n\none\n00:00:01.000 --> 00:00:03.000\nFirst line.\n'],
   ['whitespace-lines','WEBVTT\n \n00:00:01.000 --> 00:00:03.000\nFirst line.\n \n00:00:04.000 --> 00:00:06.000\nSecond line.\n'],
   ['ordinary-srt-markup','1\n00:00:01,000 --> 00:00:03,000\n<i>Bonjour &amp; bonsoir.</i>\n2 < 3\n\n2\n00:00:04,000 --> 00:00:06,000\n<b>第二行</b>\n']
  ]
  for(const [name,text] of variants){
   const ext=name==='ordinary-srt-markup'?'.srt':'.vtt'
   await writeFile(work+'/'+name+ext,text)
   let original
   if(ext==='.vtt')original=await native(p,text)
   const model=await p.evaluate(({text,name})=>{
    try{const t=VTT.parse(text,name);return {ok:true,track:t,export:VTT.encode(t)}}
    catch(e){return {ok:false,error:e.message}}
   },{text,name:name+ext})
   const exported=model.ok?await native(p,model.export):null
   results.variants.push({name,original,model,exported})
   console.log('VARIANT',name,JSON.stringify({nativeCount:original?.length,ok:model.ok,error:model.error,text:model.track?.cues.map(c=>c.text)}))
  }
  const srt=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-i',work+'/ordinary-srt-markup.srt','-f','webvtt','-'],{encoding:'utf8',maxBuffer:1024*1024})
  results.srtConsumer={status:srt.status,error:srt.error?.message,stderr:srt.stderr,output:srt.stdout,native:srt.status===0?await native(p,srt.stdout):null}
  await p.context().close()
 }
} finally {
 await writeFile(work+'/results.json',JSON.stringify(results,null,2))
 console.log('RESULTS',JSON.stringify(results.journeys.map(r=>({name:r.name,passed:r.passed,error:r.error}))))
 await done()
}
if(results.journeys.some(r=>!r.passed))process.exitCode=1
