import fs from 'node:fs/promises'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/subtitle-second-independent'
const {browser,server,origin,open,work,errors}=await import('../../../scripts/work-products/helpers.mjs')
const result={scope:'Independent original-requirement review; product frozen; no prior review evidence read',started:new Date().toISOString(),checks:[],observations:{},consumerCommands:[],runtimeErrors:[]}
const check=(name,pass,actual,expected)=>{const x={name,pass:!!pass,actual,expected};result.checks.push(x);console.log(JSON.stringify(x))}
const record=(name,data)=>{result.observations[name]=data;return data}
const file=(name)=>path.join(work,name)
const srt = '1\r\n00:00:00,800 --> 00:00:02,600\r\n<i>Morning</i> & <B>light</B>\r\nTickets < $5\r\n\r\n2\r\n00:00:03,000 --> 00:00:05,500\r\n<u>Second bell</u>\r\nListen again.\r\n\r\n3\r\n00:00:06,000 --> 00:00:09,500\r\n<i><b>Close the day.</b></i>\r\n'
const vtt = 'WEBVTT Independent editorial track\nLanguage: en\n\nNOTE timing review\n00:00:03.000 --> 00:00:05.500\nThis time line is a production note, not dialogue.\n\nSTYLE\n::cue(.bell) { font-style: italic; }\n\nREGION\nid:lower\nwidth:80%\nlines:2\n\nopening\n00:00:00.800 --> 00:00:02.600 align:start position:10%\n<v Ada><i>Morning</i> &amp; <b>light</b>\n\nNOTEbook-02\n00:00:03.000 --> 00:00:05.500 line:80%\n<v Mira><c.bell>Second <00:00:03.900>bell</c>\n\nclosing-03\n00:00:06.000 --> 00:00:09.500\nClose <00:00:07.000>the <00:00:08.000>day.\n'
const legacyTrack = delta => ({name:'legacy-studio.vtt',header:'WEBVTT Legacy project transfer',extras:['NOTE Old project without a separate payload field'],selected:1,cues:[
{id:'legacy-opening',start:800,end:2600,settings:' align:start',text:'Tickets < $5 & <i>morning light</i>'},
{id:'legacy-bell',start:3000+delta,end:5500+delta,settings:' line:80%',text:'<v Mira>Second <00:00:0'+(3+(3900+delta>=4000?1:0))+'.'+String((3900+delta)%1000).padStart(3,'0')+'>bell'}
]})
const legacy={track:legacyTrack(100),history:[{action:'timing change',track:legacyTrack(0),at:3000}],video:'sundown.webm',demo:false,at:3100}
await fs.writeFile(file('formatted-input.srt'),srt)
await fs.writeFile(file('editorial-input.vtt'),vtt)
await fs.writeFile(file('legacy-input.json'),JSON.stringify(legacy,null,2))
await fs.writeFile(file('timed.vtt'),vtt)
let app,consumer,phone,desktopContext,phoneContext
async function ui(page){
 return page.evaluate(()=>({rows:[...document.querySelectorAll('#rows .row')].map(x=>x.textContent),selected:document.querySelector('#number').textContent,start:document.querySelector('#start').value,end:document.querySelector('#end').value,caption:document.querySelector('#caption').value,preview:document.querySelector('#subtitles').textContent,filename:document.querySelector('#filename').textContent,alert:document.querySelector('#alert').textContent,message:document.querySelector('#message').textContent,save:document.querySelector('#save').textContent,video:{ready:document.querySelector('#film').readyState,source:document.querySelector('#film').getAttribute('src')},focus:document.activeElement?.id,history:JSON.parse(localStorage.getItem('subtitle-studio.project')||'{}').history?.length}))
}
async function choose(page,type,inputPath){
 await page.locator('#files').click()
 const fc=page.waitForEvent('filechooser')
 await page.locator('#options [data-open="'+type+'"]').click()
 await (await fc).setFiles(inputPath)
 if(type==='video') await page.waitForFunction(()=>document.querySelector('#film').readyState>=1)
 else if(type==='vtt') await page.waitForFunction(name=>document.querySelector('#filename').textContent===name,path.basename(inputPath))
 else {const name=JSON.parse(await fs.readFile(inputPath,'utf8')).track.name;await page.waitForFunction(name=>document.querySelector('#filename').textContent===name,name)}
}
async function download(page,selector,name){
 const event=page.waitForEvent('download')
 await page.locator(selector).click()
 const d=await event
 await d.saveAs(file(name))
 return fs.readFile(file(name),'utf8')
}
async function backup(page,name){await page.locator('#files').click();return download(page,'#backup',name)}
async function native(label,body,at=0){
 return consumer.evaluate(async({label,body,at,origin})=>{
  const film=document.querySelector('video')
  document.querySelector('h1').textContent=label
  for(const t of [...film.querySelectorAll('track')])t.remove()
  if(window.lastVttUrl)URL.revokeObjectURL(window.lastVttUrl)
  const t=document.createElement('track')
  t.kind='subtitles';t.srclang='en';t.label=label;t.default=true
  const pending=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Native text track load timed out: '+label)),8000)
    t.onload=()=>{clearTimeout(timer);resolve()};t.onerror=()=>{clearTimeout(timer);reject(Error('Native text track error: '+label))}
  })
  window.lastVttUrl=URL.createObjectURL(new Blob([body],{type:'text/vtt'}))
  t.src=window.lastVttUrl;film.append(t);t.track.mode='showing'
  await pending
  if(film.readyState<1)await new Promise(resolve=>film.addEventListener('loadedmetadata',resolve,{once:true}))
  if(Math.abs(film.currentTime-at)>0.00001){
   const seeked=new Promise(resolve=>film.addEventListener('seeked',resolve,{once:true}))
   film.currentTime=at;await seeked
  }
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  const extract=c=>{const div=document.createElement('div');div.append(c.getCueAsHTML());return {id:c.id,start:c.startTime,end:c.endTime,text:div.textContent,payload:c.text,html:div.innerHTML,align:c.align,line:c.line,position:c.position}}
  const parsed={label,readyState:t.readyState,at:film.currentTime,cues:[...t.track.cues].map(extract),active:[...(t.track.activeCues||[])].map(extract)}
  document.querySelector('#summary').textContent=parsed.cues.length+' native cues · '+parsed.at.toFixed(3)+' s · '+parsed.active.map(c=>c.text).join(' / ')
  const ol=document.querySelector('ol');ol.replaceChildren()
  for(const c of parsed.cues){const li=document.createElement('li');li.textContent=c.id+'  '+c.start.toFixed(3)+'–'+c.end.toFixed(3)+'  '+c.text;ol.append(li)}
  return parsed
 },{label,body,at,origin})
}
async function decodeSRT(name,label){
 const out=label+'.ass'
 const args=['-y','-hide_banner','-loglevel','warning','-i',file(name),'-map','0:s:0','-f','ass',file(out)]
 const p=spawnSync('ffmpeg',args,{encoding:'utf8'})
 const command={label,executable:'ffmpeg',args,status:p.status,signal:p.signal,stderr:p.stderr,stdout:p.stdout}
 result.consumerCommands.push(command)
 if(p.status!==0)throw Error('ffmpeg decoder failed '+JSON.stringify(command))
 const raw=await fs.readFile(file(out),'utf8')
 const cues=raw.split('\n').filter(l=>l.startsWith('Dialogue:')).map(line=>{
  const cells=line.split(',')
  const content=cells.slice(9).join(',')
  return {start:cells[1],end:cells[2],decoded:content,readable:content.replace(/\{\\[^}]*\}/g,'').replaceAll('\\N','\n')}
 })
 return record(label,{cues,raw})
}
const texts=x=>x.cues.map(c=>c.text)
const readable=x=>x.cues.map(c=>c.readable)
const noteText='This time line is a production note, not dialogue.'
try{
 app=await open('subtitle-studio',1440,900);desktopContext=app.context()
 app.on('dialog',d=>d.accept())
 consumer=await desktopContext.newPage()
 await consumer.setViewportSize({width:1280,height:900})
 await consumer.setContent('<!doctype html><meta charset="utf-8"><title>Independent native subtitle consumer</title><style>body{background:#10151b;color:#eef2f5;font:17px system-ui;margin:30px}h1{font-size:24px}video{width:960px;max-width:100%;background:#000}video::cue{font-size:25px}video::cue(:past){color:#8fe9c5}video::cue(:future){color:#bbb}li{margin:14px 0;white-space:pre-line}#summary{font-weight:600;color:#8fe9c5}</style><h1>Native consumer</h1><video controls preload="auto" src="'+origin+'/apps/subtitle-studio/sundown.webm"></video><p id="summary"></p><ol></ol>')
 record('srtOriginalConsumer',await decodeSRT('formatted-input.srt','srt-original-decoded'))
 await choose(app,'video',path.resolve('docs/apps/subtitle-studio/sundown.webm'))
 await choose(app,'vtt',file('formatted-input.srt'))
 let current=record('srtImportedUI',await ui(app))
 check('Files imports SRT as readable formatted text',current.caption==='Morning & light\nTickets < $5'&&current.rows.length===3,current,{caption:'Morning & light\nTickets < $5',cueCount:3})
 await app.locator('#rows .row').nth(1).click()
 await app.locator('#later').click()
 current=record('srtMovedUI',await ui(app))
 check('Move cue changes both boundaries by +100 ms',current.start==='00:03.100'&&current.end==='00:05.600',current,{start:'00:03.100',end:'00:05.600'})
 const srtExport=await download(app,'#srt','formatted-timed.srt')
 const srtVtt=await download(app,'#export','formatted-timed.vtt')
 const srtDecoded=await decodeSRT('formatted-timed.srt','srt-export-decoded')
 check('SRT consumer preserves readable lines after timing-only edit',JSON.stringify(readable(result.observations.srtOriginalConsumer))===JSON.stringify(readable(srtDecoded)),readable(srtDecoded),readable(result.observations.srtOriginalConsumer))
 const srtNative=record('srtToVttNative',await native('SRT → exported WebVTT',srtVtt,3.2))
 check('VTT consumer displays SRT readable lines and formatting',srtNative.cues[0].text==='Morning & light\nTickets < $5'&&srtNative.cues[0].html.includes('<i>Morning</i>')&&srtNative.cues[1].start===3.1,srtNative.cues,{firstText:'Morning & light\nTickets < $5',firstItalic:true,secondStart:3.1})
 await app.reload()
 await app.waitForFunction(()=>document.querySelector('#film').readyState>=1)
 current=record('srtReopenedUI',await ui(app))
 check('Reopening restores edited timing and saved local video',current.start==='00:03.100'&&current.end==='00:05.600'&&current.video.ready>=1,current,{start:'00:03.100',end:'00:05.600',videoReady:true})
 await app.locator('#next').focus()
 await app.keyboard.press('Control+z')
 current=record('srtUndoAfterReloadUI',await ui(app))
 check('Keyboard Undo after reload restores original cue time',current.start==='00:03.000'&&current.end==='00:05.500',current,{start:'00:03.000',end:'00:05.500'})
 await choose(app,'vtt',file('editorial-input.vtt'))
 const originalNative=record('vttOriginalNative',await native('Original editorial VTT',vtt,3.95))
 current=record('vttImportedUI',await ui(app))
 check('VTT notes remain metadata in editor',current.rows.length===originalNative.cues.length&&!current.rows.some(x=>x.includes(noteText)),current,{cueCount:originalNative.cues.length,notesAreNotCaptions:true})
 await app.locator('#rows .row').filter({hasText:'Second bell'}).click()
 await app.locator('#target').selectOption('both')
 await app.locator('#later').click()
 const movedVtt=await download(app,'#export','editorial-moved.vtt')
 const movedNative=record('vttMovedNative',await native('Exported VTT after +100 ms',movedVtt,3.95))
 const bell=movedNative.cues.find(c=>c.id==='NOTEbook-02')
 check('VTT cue ID and embedded word timestamp move together',bell?.start===3.1&&bell?.end===5.6&&bell?.payload.includes('<00:00:04.000>')&&bell?.text==='Second bell',bell,{id:'NOTEbook-02',start:3.1,end:5.6,wordAt:4,text:'Second bell'})
 check('VTT consumer retains cue count and text around NOTE block',JSON.stringify(texts(movedNative))===JSON.stringify(texts(originalNative)),texts(movedNative),texts(originalNative))
 await consumer.screenshot({path:file('native-vtt-move.jpg'),quality:88})
 await app.screenshot({path:file('desktop-note-import.jpg'),quality:88})
 await download(app,'#srt','editorial-moved.srt')
 const noteSrt=await decodeSRT('editorial-moved.srt','editorial-srt-decoded')
 check('VTT → SRT excludes production notes from spoken captions',!readable(noteSrt).includes(noteText)&&noteSrt.cues.length===originalNative.cues.length,readable(noteSrt),texts(originalNative))
 await app.locator('#target').selectOption('all');await app.locator('#later').click()
 const allVtt=await download(app,'#export','editorial-all-moved.vtt')
 const allNative=record('vttAllMovedNative',await native('All cues +100 ms',allVtt,4.15))
 const allBell=allNative.cues.find(c=>c.id==='NOTEbook-02')
 check('All cues moves boundaries and embedded word timestamps',allNative.cues[0].start===0.9&&allBell?.start===3.2&&allBell?.payload.includes('<00:00:04.100>'),allNative.cues,{openingStart:0.9,bellStart:3.2,wordAt:4.1})
 await app.reload();await app.waitForFunction(()=>document.querySelector('#film').readyState>=1)
 await app.locator('#undo').click()
 const revertedVtt=await download(app,'#export','editorial-undo.vtt')
 check('Undo after reload restores inline payload along with timing',revertedVtt===movedVtt,revertedVtt,movedVtt)
 await app.locator('#target').selectOption('start');await app.locator('#later').click()
 const boundaryVtt=await download(app,'#export','editorial-start-only.vtt')
 const boundaryNative=record('vttBoundaryNative',await native('Start boundary +100 ms',boundaryVtt,4.05))
 const boundary=boundaryNative.cues.find(c=>c.id==='NOTEbook-02')
 check('Start-only adjustment keeps word timestamp unchanged',boundary?.start===3.2&&boundary?.end===5.6&&boundary?.payload.includes('<00:00:04.000>'),boundary,{start:3.2,end:5.6,wordAt:4})
 await app.locator('#undo').click()
 const literal='Tickets < $5 & literal &lt;\nFile --> Open'
 await app.locator('#caption').fill(literal)
 const literalVtt=await download(app,'#export','literal-rewrite.vtt')
 const literalNative=record('literalNative',await native('Rewritten literal caption',literalVtt,3.2))
 check('Rewritten text reaches native player literally',literalNative.cues.find(c=>c.id==='NOTEbook-02')?.text===literal,literalNative.cues.find(c=>c.id==='NOTEbook-02'),literal)
 await backup(app,'current-transfer.json')
 await app.close()
 phoneContext=await browser.newContext({viewport:{width:390,height:568},hasTouch:true,isMobile:true})
 phone=await phoneContext.newPage();phone.setDefaultTimeout(5000);phone.on('dialog',d=>d.accept());phone.on('pageerror',e=>errors.push(e.message))
 await phone.goto(origin+'/apps/subtitle-studio/')
 await phone.evaluate(async()=>{await document.fonts.ready;await navigator.serviceWorker.ready})
 await choose(phone,'json',file('current-transfer.json'))
 current=record('phoneRestoredUI',await ui(phone))
 check('Fresh browser context restores project JSON text and timing',current.caption===literal&&current.start==='00:03.100'&&current.end==='00:05.600',current,{caption:literal,start:'00:03.100',end:'00:05.600'})
 await choose(phone,'video',path.resolve('docs/apps/subtitle-studio/sundown.webm'))
 await phone.locator('#caption').click()
 await phone.locator('#caption').press('Control+End')
 await phone.locator('#caption').press(']')
 current=record('phoneCaptionShortcutUI',await ui(phone))
 check('Caption focus treats timing shortcut as ordinary typing',current.start==='00:03.100'&&current.end==='00:05.600'&&current.caption.endsWith(']')&&current.focus==='caption',current,{timesUnchanged:true,typedBracket:true,focus:'caption'})
 await phone.locator('#caption').press('Control+z')
 current=record('phoneNativeUndoUI',await ui(phone))
 check('Text-field Undo restores typing without shifting cue',current.caption===literal&&current.start==='00:03.100',current,{caption:literal,start:'00:03.100'})
 await phone.locator('#start').fill('00:03.200')
 await phone.locator('#start').press('Enter')
 current=record('phoneTimeFieldUI',await ui(phone))
 check('Short phone time field commits exact start',current.start==='00:03.200'&&current.end==='00:05.600',current,{start:'00:03.200',end:'00:05.600'})
 await phone.locator('#undo').click()
 current=record('phoneUndoUI',await ui(phone))
 check('Short phone Undo restores timing edit',current.start==='00:03.100'&&current.end==='00:05.600',current,{start:'00:03.100',end:'00:05.600'})
 await phone.locator('#caption').scrollIntoViewIfNeeded();await phone.locator('#caption').click()
 await phone.screenshot({path:file('phone-input-focus.jpg'),quality:88})
 record('phoneFocusedViewport',await phone.evaluate(()=>({viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,focus:document.activeElement?.id,caption:document.querySelector('#caption').getBoundingClientRect().toJSON()})))
 await choose(phone,'json',file('legacy-input.json'))
 current=record('legacyRestoredUI',await ui(phone))
 check('Legacy project shows readable text and preserves prior time',current.caption==='Second bell'&&current.start==='00:03.100'&&current.end==='00:05.600',current,{caption:'Second bell',start:'00:03.100',end:'00:05.600'})
 const legacyExport=await download(phone,'#export','legacy-restored.vtt')
 const legacyNative=record('legacyNative',await native('Restored legacy project',legacyExport,3.95))
 check('Legacy transfer preserves literal less-than and inline time',legacyNative.cues[0]?.text==='Tickets < $5 & morning light'&&legacyNative.cues[1]?.payload.includes('<00:00:04.000>'),legacyNative.cues,{firstText:'Tickets < $5 & morning light',wordAt:4})
 await phone.reload()
 await phone.waitForSelector('#caption')
 await phone.locator('#undo').click()
 const legacyUndo=await download(phone,'#export','legacy-undo.vtt')
 const legacyUndoNative=record('legacyUndoNative',await native('Legacy history Undo after reopening',legacyUndo,3.95))
 check('Legacy history Undo survives transfer and reload',legacyUndoNative.cues[1]?.start===3&&legacyUndoNative.cues[1]?.end===5.5&&legacyUndoNative.cues[1]?.payload.includes('<00:00:03.900>'),legacyUndoNative.cues[1],{start:3,end:5.5,wordAt:3.9})
 await phone.close();await phoneContext.close();phoneContext=null
 await consumer.close();await desktopContext.close();desktopContext=null
 check('Browser completes without page script errors',errors.length===0,errors,[])
}catch(e){
 result.runtimeErrors.push({message:e.message,stack:e.stack})
 console.error(e.stack)
 if(app&&!app.isClosed())await app.screenshot({path:file('runtime-failure-desktop.jpg'),quality:85}).catch(()=>{})
 if(phone&&!phone.isClosed())await phone.screenshot({path:file('runtime-failure-phone.jpg'),quality:85}).catch(()=>{})
}finally{
 await browser.close().catch(e=>result.runtimeErrors.push({cleanup:e.message}))
 await new Promise(resolve=>server.close(resolve))
 result.finished=new Date().toISOString()
 result.summary={passed:result.checks.filter(c=>c.pass).length,failed:result.checks.filter(c=>!c.pass).length,runtimeErrors:result.runtimeErrors.length,browserClosed:!browser.isConnected(),serverClosed:!server.listening}
 await fs.writeFile(file('results.json'),JSON.stringify(result,null,2))
 await fs.writeFile(file('consumer-commands.json'),JSON.stringify(result.consumerCommands,null,2))
 console.log('SUMMARY '+JSON.stringify(result.summary))
 process.exitCode=result.summary.failed||result.summary.runtimeErrors?1:0
}
