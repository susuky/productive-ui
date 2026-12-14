import fs from 'node:fs/promises'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/subtitle-second-independent'
const {browser,server,origin,open,work,errors}=await import('../../../scripts/work-products/helpers.mjs')
const file=n=>path.join(work,n)
const r={started:new Date().toISOString(),purpose:'Resolve the original NOTE-fixture expectation and verify real playback after the original native media seek stayed at zero. Original results.json and screenshots are retained unchanged.',checks:[],observations:{},runtimeErrors:[]}
const check=(name,pass,actual,expected)=>{const a={name,pass:!!pass,actual,expected};r.checks.push(a);console.log(JSON.stringify(a))}
const original=await fs.readFile(file('editorial-input.vtt'),'utf8')
const valid=original.replace('NOTE timing review\n00:00:03.000 --> 00:00:05.500\nThis time line is a production note, not dialogue.','NOTE timing review\nBell target: 3.100 s; keep the visible dialogue concise.\nThis block is a production note, not dialogue.')
await fs.writeFile(file('valid-notes-input.vtt'),valid)
let page,consumer
async function down(sel,name){const w=page.waitForEvent('download');await page.locator(sel).click();const d=await w;await d.saveAs(file(name));return fs.readFile(file(name),'utf8')}
async function native(label,body){
 return consumer.evaluate(async({label,body})=>{
  const v=document.querySelector('video')
  for(const t of [...v.querySelectorAll('track')])t.remove()
  if(window.lastTrack)URL.revokeObjectURL(window.lastTrack)
  const t=document.createElement('track');t.kind='subtitles';t.label=label;t.srclang='en';t.default=true
  const wait=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('track load timeout')),5000);t.onload=()=>{clearTimeout(timer);resolve()};t.onerror=()=>{clearTimeout(timer);reject(Error('track load error'))}})
  window.lastTrack=URL.createObjectURL(new Blob([body],{type:'text/vtt'}));t.src=window.lastTrack;v.append(t);t.track.mode='showing';await wait
  document.querySelector('h1').textContent=label
  const extract=c=>{const d=document.createElement('div');d.append(c.getCueAsHTML());return {id:c.id,start:c.startTime,end:c.endTime,text:d.textContent,payload:c.text,html:d.innerHTML}}
  const cues=[...t.track.cues].map(extract)
  const ol=document.querySelector('ol');ol.replaceChildren()
  for(const c of cues){const li=document.createElement('li');li.textContent=c.id+' '+c.start.toFixed(3)+'–'+c.end.toFixed(3)+' '+c.text;ol.append(li)}
  return {cues,media:{duration:v.duration,readyState:v.readyState,seekable:[...Array(v.seekable.length)].map((_,i)=>[v.seekable.start(i),v.seekable.end(i)])}}
 },{label,body})
}
async function at(time){
 const state=await consumer.evaluate(async time=>{
  const v=document.querySelector('video');v.pause()
  if(Math.abs(v.currentTime-time)>0.001){const w=new Promise(resolve=>v.addEventListener('seeked',resolve,{once:true}));v.currentTime=time;await w}
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  const state={requested:time,at:v.currentTime,readyState:v.readyState,active:[...(v.textTracks[0].activeCues||[])].map(c=>({id:c.id,start:c.startTime,end:c.endTime,text:c.getCueAsHTML().textContent}))}
  document.querySelector('#summary').textContent=state.at.toFixed(3)+' s · '+state.active.map(c=>c.text).join(' / ')
  return state
 },time)
 if(Math.abs(state.at-time)>0.01)throw Error('Native video failed to reach '+time+': '+JSON.stringify(state))
 return state
}
try{
 page=await open('subtitle-studio',1440,900)
 consumer=await page.context().newPage()
 await consumer.setViewportSize({width:1280,height:900})
 await consumer.goto(origin+'/player.html')
 await consumer.setContent('<!doctype html><meta charset="utf-8"><title>Independent native rendering proof</title><style>body{background:#10151b;color:#eef2f5;font:17px system-ui;margin:28px}h1{font-size:25px}video{width:960px;background:#000}video::cue{font-size:34px}video::cue(:past){color:#8fe9c5}video::cue(:future){color:#ffb0a6}li{margin:12px 0}#summary{font-weight:600;color:#8fe9c5}</style><h1>Native player</h1><video controls muted playsinline></video><p id="summary"></p><ol></ol>')
 await consumer.evaluate(async origin=>{
  const v=document.querySelector('video')
  const blob=await(await fetch(origin+'/apps/subtitle-studio/sundown.webm')).blob()
  v.src=URL.createObjectURL(blob)
  await new Promise((resolve,reject)=>{v.oncanplay=resolve;v.onerror=()=>reject(Error(v.error?.message));v.load()})
 },origin)
 const baseline=await native('Original VTT with a production NOTE',valid)
 r.observations.baseline=baseline
 await page.locator('#files').click()
 const fc=page.waitForEvent('filechooser')
 await page.locator('#options [data-open="vtt"]').click()
 await (await fc).setFiles(file('valid-notes-input.vtt'))
 await page.waitForFunction(()=>document.querySelector('#filename').textContent==='valid-notes-input.vtt')
 const imported=await page.evaluate(()=>({rows:[...document.querySelectorAll('#rows .row')].map(n=>n.textContent),caption:document.querySelector('#caption').value}))
 r.observations.imported=imported
 check('Conforming production NOTE is metadata in Files import',imported.rows.length===3&&!imported.rows.some(x=>x.includes('production note'))&&baseline.cues.length===3,{imported,native:baseline.cues},{cueCount:3,commentExcluded:true})
 await page.locator('#rows .row').filter({hasText:'Second bell'}).click()
 await page.locator('#later').click()
 const output=await down('#export','valid-notes-moved.vtt')
 const moved=await native('Exported VTT · word timing at 4.000 s',output)
 r.observations.moved=moved
 const beforeWord=await at(3.95)
 r.observations.beforeWord=beforeWord
 check('Native renderer displays the moved caption at 3.950 s',beforeWord.active.length===1&&beforeWord.active[0].text==='Second bell',beforeWord,{time:3.95,active:['Second bell']})
 await consumer.screenshot({path:file('native-playback-before-word.jpg'),quality:90})
 const afterWord=await at(4.05)
 r.observations.afterWord=afterWord
 await consumer.screenshot({path:file('native-playback-after-word.jpg'),quality:90})
 const boundary=[]
 for(const t of [3.05,3.11,5.59,5.61])boundary.push(await at(t))
 r.observations.boundary=boundary
 check('Native playback follows exported start/end boundaries',boundary[0].active.length===0&&boundary[1].active.length===1&&boundary[2].active.length===1&&boundary[3].active.length===0,boundary,{beforeStart:0,afterStart:1,beforeEnd:1,afterEnd:0})
 const bell=moved.cues.find(c=>c.id==='NOTEbook-02')
 check('Native cue parser recognizes the shifted word timestamp',bell?.html.includes('<?timestamp 00:00:04.000?>')&&bell?.start===3.1&&bell?.end===5.6,bell,{start:3.1,end:5.6,wordTime:4})
 check('Export retains complete NOTE block without spoken output',output.includes('NOTE timing review\nBell target: 3.100 s; keep the visible dialogue concise.\nThis block is a production note, not dialogue.')&&moved.cues.length===3,moved.cues,{notesRetainedInFile:true,playableCueCount:3})
 await down('#srt','valid-notes-moved.srt')
 const args=['-y','-hide_banner','-loglevel','warning','-i',file('valid-notes-moved.srt'),'-f','ass',file('valid-notes-srt.ass')]
 const p=spawnSync('ffmpeg',args,{encoding:'utf8'})
 r.observations.ffmpeg={args,status:p.status,stderr:p.stderr,stdout:p.stdout}
 const raw=await fs.readFile(file('valid-notes-srt.ass'),'utf8')
 const decoded=raw.split(/\r?\n/).filter(l=>l.startsWith('Dialogue:')).map(l=>{const c=l.split(',');return {start:c[1],end:c[2],readable:c.slice(9).join(',').replace(/\{\\[^}]*\}/g,'').replaceAll('\\N','\n')}})
 r.observations.srtDecoded={raw,cues:decoded}
 check('FFmpeg SRT decoding retains only real captions',p.status===0&&decoded.length===3&&JSON.stringify(decoded.map(c=>c.readable))===JSON.stringify(baseline.cues.map(c=>c.text)),decoded,baseline.cues.map(c=>c.text))
 for(const [name,expectedTime] of [['legacy-restored.vtt','00:00:04.000'],['legacy-undo.vtt','00:00:03.900']]){
  const parsed=await native(name,await fs.readFile(file(name),'utf8'))
  const active=await at(3.95)
  r.observations[name]={parsed,active}
  check(name+' actual playback',active.active.length===1&&active.active[0].text==='Second bell'&&parsed.cues[1].html.includes('<?timestamp '+expectedTime+'?>'),{parsed,active},{visible:'Second bell',time:3.95,wordTime:expectedTime})
 }
 await at(3.95)
 await consumer.screenshot({path:file('native-legacy-undo.jpg'),quality:90})
 check('Focused follow-up has no page script errors',errors.length===0,errors,[])
}catch(e){r.runtimeErrors.push({message:e.message,stack:e.stack});console.error(e.stack)}
finally{
 await browser.close()
 await new Promise(resolve=>server.close(resolve))
 r.finished=new Date().toISOString()
 r.summary={passed:r.checks.filter(c=>c.pass).length,failed:r.checks.filter(c=>!c.pass).length,runtimeErrors:r.runtimeErrors.length,browserClosed:!browser.isConnected(),serverClosed:!server.listening}
 await fs.writeFile(file('focused-results.json'),JSON.stringify(r,null,2))
 console.log('FOCUSED SUMMARY '+JSON.stringify(r.summary))
 process.exitCode=r.summary.failed||r.summary.runtimeErrors?1:0
}
