const {session,sleep,fs,path,media,legacy}=require('./fixture.cjs')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const run=process.argv[2] || 'run-'+Date.now()
const base=path.join(__dirname,run)
fs.mkdirSync(base)
const file=f=>path.resolve(base,f), src=f=>path.resolve(__dirname,f)
const prices='票價 < $5。\nTickets < $5.', lesson='Type &lt; and &amp;.'
const results={run,when:new Date().toISOString(),checks:[],downloads:[],dialogs:[],exceptions:[]}
function flush(){fs.writeFileSync(file('checks.json'),JSON.stringify(results,null,2)+'\n')}
function check(id,observed,expected=true){
 const pass=JSON.stringify(observed)===JSON.stringify(expected)
 const line={id,pass,observed,expected}
 results.checks.push(line)
 if(!pass) console.log('DIFF',JSON.stringify(line))
 flush()
}
const btn=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const cap=p=>p.getByRole('textbox',{name:'Caption text'})
const clock=p=>p.getByRole('textbox',{name:'Start'})
const touch=p=>p.viewportSize().width<600
async function click(p,loc){await (touch(p)?loc.tap():loc.click())}
const press=(p,name)=>click(p,btn(p,name))
async function pick(p,name,filename){
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),press(p,name)])
 await fc.setFiles(filename)
 await sleep(135)
}
async function snap(p,id){await p.screenshot({path:file(id+'.jpg'),type:'jpeg',quality:91,animations:'disabled'})}
async function top(p){
 if(touch(p)){
   const cdp=await p.context().newCDPSession(p)
   const h=p.viewportSize().height
   for(let k=0;k<4 && await p.evaluate(()=>scrollY>1);k++){
     const touchPoints=[{x:5,y:48}]
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints})
     for(let j=1;j<=7;j++){
       touchPoints[0].y=48+(h-90)*j/7
       await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints})
     }
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
     await sleep(200)
   }
   await cdp.detach()
 }else await p.keyboard.press('Home')
}
async function save(p,type,id){
 const isProject=type==='json'
 if(isProject) await press(p,'Files')
 const [d]=await Promise.all([p.waitForEvent('download'),press(p,isProject?'Download project JSON':new RegExp('Download '+type.toUpperCase()+' subtitles'))])
 const target=file(id+'.'+type)
 await d.saveAs(target)
 results.downloads.push({file:path.basename(target),suggestion:d.suggestedFilename()})
 if(isProject&&await btn(p,'Close').isVisible())await press(p,'Close')
 flush()
 return target
}
async function readField(p,id,text,at){
 check(id+' field',await cap(p).inputValue(),text)
 check(id+' start',await clock(p).inputValue(),at)
}
async function write(p,text){
 await click(p,cap(p))
 await p.keyboard.press('Control+a')
 for(const ch of text){
   if(ch==='\n') await p.keyboard.press('Enter')
   else if(ch.charCodeAt(0)<128) await p.keyboard.type(ch)
   else await p.keyboard.insertText(ch)
 }
 await p.keyboard.press('Tab')
 await sleep(150)
}
async function view(p,id,text,start='00:03.100',shot=true){
 await readField(p,id,text,start)
 await top(p)
 await press(p,'Play')
 await sleep(235)
 const overlay=await p.locator('#subtitles').evaluate(n=>{
   const bb=n.getBoundingClientRect(), video=document.getElementById('film'),vb=video.getBoundingClientRect()
   return {rendered:n.innerText,visible:bb.width>0&&bb.height>0&&bb.bottom<=innerHeight+1&&bb.top>=-1,playing:!video.paused,time:video.currentTime,rect:[bb.left,bb.top,bb.right,bb.bottom],video:[vb.top,vb.bottom]}
 })
 results.checks.push({id:id+' preview',pass:overlay.rendered===text&&overlay.visible&&overlay.playing,observed:overlay,expected:text})
 if(!results.checks.at(-1).pass) console.log('PREVIEW',id,overlay)
 if(shot)await snap(p,id+'-preview')
 await press(p,'Pause')
 flush()
}
async function pair(p,id){
 const v=await save(p,'vtt',id),s=await save(p,'srt',id)
 return {v,s}
}
async function loadTrack(p,srcfile){
 await pick(p,/Import VTT \/ SRT/,srcfile)
 await press(p,'Next cue')
 await sleep(95)
}
function raw(filePath){return fs.readFileSync(filePath,'utf8').replace(/\r/g,'')}
function auditSrt(s,id,withLesson=true){
 const str=raw(s), ff=execFileSync('ffmpeg',['-nostdin','-v','error','-i',s,'-f','ass','-'],{encoding:'utf8'})
 const decoded=ff.split(/\r?\n/).filter(row=>row.startsWith('Dialogue:')).map(line=>line.split(',').slice(9).join(',').replaceAll('\\N','\n'))
 fs.writeFileSync(file(id+'-decoded.ass'),ff)
 const expected=withLesson?[prices,lesson]:[prices]
 check(id+' SRT raw',str.trim().split(/\n\n+/).slice(1,1+expected.length).map(c=>c.split('\n').slice(2).join('\n')),expected)
 check(id+' FFmpeg subtitles',decoded.slice(1,1+expected.length),expected)
 if(/^(typed|imported|style-undo)$/.test(id)){
    for(const second of [4,7])execFileSync('ffmpeg',['-nostdin','-v','error','-threads','2','-filter_threads','1','-i',media,'-vf','subtitles='+path.basename(s),'-ss',String(second),'-frames:v','1','-q:v','2',id+'-srt-'+second+'.jpg'],{cwd:base})
 }
}
async function receiver(browser,url,v,id,kind,withLesson,styled,expectStart,shots){
 const r=await browser.newPage({viewport:{width:1050,height:815}})
 r.setDefaultTimeout(4200)
 try{
   if(kind==='native'){
      await r.goto(pathToFileURL(src('native.html')).href)
      await r.locator('#movie').setInputFiles(media)
      await r.waitForFunction(()=>document.querySelector('video').readyState>=2)
      await r.locator('#subtitle').setInputFiles(v)
   }else{
      await r.goto(url+'playback.html')
      await r.locator('input[type=file]').setInputFiles(v)
   }
   await r.waitForFunction(()=>Array.from(document.querySelector('video').textTracks).some(t=>t.mode==='showing'&&t.cues?.length>=2)&&document.querySelector('video').readyState>=2)
   const expect=withLesson?[prices,lesson]:[prices]
   for(const [index,expected] of expect.entries()){
     const t=index===0?3.85:6.51
     await r.locator('video').evaluate(async el=>{el.muted=true;el.playbackRate=3;await el.play()})
     await r.waitForFunction(t=>document.querySelector('video').currentTime>=t,t)
     await r.locator('video').evaluate(el=>el.playbackRate=1)
     await sleep(105)
     const active=await r.locator('video').evaluate(el=>{
       const track=Array.from(el.textTracks).find(t=>t.mode==='showing')
       const c=track.activeCues?.[0]
       return {time:el.currentTime,playing:!el.paused,mode:track.mode,count:track.cues?.length,text:c?.getCueAsHTML().textContent,data:c?.text,start:c?.startTime,end:c?.endTime,id:c?.id,line:c?.line,position:c?.position,size:c?.size,align:c?.align,italic:c?.getCueAsHTML().querySelector('i')?.textContent,voice:c?.getCueAsHTML().querySelector('span')?.title}
     })
     results.checks.push({id:id+' '+kind+' active '+(index+2),pass:active.playing&&active.mode==='showing'&&active.text===expected,observed:active,expected})
     if(!results.checks.at(-1).pass) console.log('RECEIVER',id,kind,active)
     if(!index){
       check(id+' '+kind+' timing',[active.start,active.end],[expectStart,expectStart+2.5])
       if(styled)check(id+' '+kind+' style',[active.id,active.line,active.position,active.size,active.align,active.italic,active.voice],['fare-zh-en',82,50,88,'center','票價 < $5。','May'])
     }
     if(shots)await snap(r,id+'-'+kind+'-'+(index+2))
     await r.locator('video').evaluate(el=>el.pause())
   }
   flush()
 }finally{await r.context().close()}
}
async function accept(browser,url,files,id,{withLesson=true,styled=false,when=3.1,shots=true,both=true}={}){
 const {v,s}=files
 if(s)auditSrt(s,id,withLesson)
 if(!v)return
 if(styled){
   const before=raw(src('style.vtt')).trim(),after=raw(v).trim()
   const source=before.replace('00:00:03.100 --> 00:00:05.600',when===3.2?'00:00:03.200 --> 00:00:05.700':'00:00:03.100 --> 00:00:05.600')
   check(id+' WebVTT header, NOTE, STYLE, identifiers, settings, markup and timing',after,source)
 }
 for(const kind of (both?['native','bundled']:['native'])) await receiver(browser,url,v,id,kind,withLesson,styled,when,shots)
}
session(async ({browser,url})=>{
 results.chromium=browser.version()
 async function editor(width=1440,height=900){
   const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,acceptDownloads:true})
   const p=await context.newPage()
   p.setDefaultTimeout(3800)
   p.on('dialog',async d=>{results.dialogs.push(d.message());await d.accept()})
   p.on('pageerror',e=>{results.exceptions.push(String(e));flush()})
   await p.goto(url)
   return p
 }
 async function go(name,task){
   if(process.argv[3]&&!process.argv[3].split(',').includes(name))return
   console.log('BEGIN',name)
   try{await task();console.log('END',name)}
   catch(e){console.log('ERROR',name,e.stack); results.exceptions.push({name,stack:e.stack})
     for(const ctx of browser.contexts()) for(const p of ctx.pages()) {
       try{await snap(p,name+'-halt');fs.writeFileSync(file(name+'-halt.txt'),await p.locator('body').ariaSnapshot())}catch{}
     }
   }finally{for(const ctx of browser.contexts())await ctx.close();flush()}
 }
 for (const id of ['typed','imported'])await go(id,async()=>{
   const p=id==='typed'?await editor():await editor(390,844)
   await press(p,/Try Sundown/)
   await cap(p).waitFor()
   if(id==='typed')await write(p,prices)
   else await loadTrack(p,src('prices.srt'))
   await view(p,id+'-price',prices)
   await press(p,'Next cue')
   if(id==='typed')await write(p,lesson)
   await view(p,id+'-lesson',lesson,'00:06.000')
   const original=await pair(p,id)
   await accept(browser,url,original,id)
   for(const ext of ['vtt','srt']){
     const key=ext[0]
     let artifact=original[key]
     for(let n=1;n<=3;n++){
       const label=id+'-'+ext+'-'+n
       await loadTrack(p,artifact)
       await view(p,label+'-price',prices,'00:03.100',n===3)
       await press(p,'Next cue')
       await view(p,label+'-lesson',lesson,'00:06.000',n===3)
       artifact=await save(p,ext,label)
       await accept(browser,url,{[key]:artifact},label,{shots:n===3,both:n===3})
     }
   }
 })
 await go('style',async()=>{
   const p=await editor()
   await press(p,/Try Sundown/)
   await cap(p).waitFor()
   await loadTrack(p,src('style.vtt'))
   await view(p,'style-original',prices)
   await p.keyboard.press(']')
   await sleep(160)
   await readField(p,'style timing',prices,'00:03.200')
   await accept(browser,url,await pair(p,'style-timed'),'style-timed',{styled:true,when:3.2,both:false})
   await write(p,'Tickets edited')
   await view(p,'style-edited','Tickets edited','00:03.200')
   const edited=raw(await save(p,'vtt','style-edited'))
   check('text edit rewrites a single cue',edited.includes('\nTickets edited\n')&&!edited.includes('<v May>')&&edited.includes('Type &amp;lt; and &amp;amp;.'))
   await p.keyboard.press('Control+z')
   await sleep(155)
   await view(p,'style-undo',prices,'00:03.200')
   await accept(browser,url,await pair(p,'style-undo'),'style-undo',{styled:true,when:3.2})
   const project=await save(p,'json','style-transfer')
   await p.context().close()
   const q=await editor(320,568)
   await pick(q,'Restore a project',project)
   await readField(q,'style transfer',prices,'00:03.200')
   await press(q,'Files')
   await pick(q,'Open or replace video',media)
   await q.locator('#film').evaluate(n=>n.readyState>=2||new Promise(y=>n.addEventListener('loadeddata',()=>y(true),{once:true})))
   await q.reload()
   await cap(q).waitFor()
   await sleep(350)
   await view(q,'style-restored',prices,'00:03.200')
   await accept(browser,url,await pair(q,'style-restored'),'style-restored',{styled:true,when:3.2})
   await press(q,/^Undo/)
   await view(q,'style-transfer-undo',prices,'00:03.100')
   await accept(browser,url,await pair(q,'style-transfer-undo'),'style-transfer-undo',{styled:true,when:3.1,both:false})
 })
 await go('legacy',async()=>{
   const p=await editor(320,480)
   await pick(p,'Restore a project',legacy)
   await cap(p).waitFor()
   await readField(p,'legacy JSON before video',prices,'00:03.200')
   await snap(p,'legacy-json')
   await press(p,'Files')
   await pick(p,'Open or replace video',media)
   await sleep(300)
   await view(p,'legacy',prices,'00:03.200')
   await accept(browser,url,await pair(p,'legacy'),'legacy',{withLesson:false,when:3.2})
   const saved=JSON.parse(raw(await save(p,'json','legacy-export')))
   check('legacy history actions survive import',saved.history.map(i=>i.action),JSON.parse(raw(legacy)).history.map(i=>i.action))
   for(const [i,t] of ['00:03.200','00:03.100','00:03.000'].entries()){
     await press(p,/^Undo/)
     await readField(p,'legacy undo '+(i+1),'A higher note follows.',t)
     await snap(p,'legacy-undo-'+(i+1))
   }
   await press(p,/^Undo/)
   await sleep(100)
   await snap(p,'legacy-undo-4')
   check('legacy empty project after undo 4',await btn(p,/^Undo/).isDisabled() || !await btn(p,/^Undo/).isVisible())
 })
 await go('offline',async()=>{
   const p=await editor(320,480)
   await pick(p,'Open video',media)
   await loadTrack(p,src('prices.srt'))
   await view(p,'phone-price',prices)
   await snap(p,'phone-target')
   await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
   await sleep(480)
   const ctx=p.context()
   await ctx.setOffline(true)
   const q=await ctx.newPage()
   await p.close()
   q.setDefaultTimeout(4100)
   await q.goto(url)
   await cap(q).waitFor()
   await sleep(400)
   check('offline state',await q.evaluate(()=>navigator.onLine),false)
   await view(q,'offline-reopen',prices)
   await press(q,/\+100 ms move later/)
   await view(q,'offline-touch-timing',prices,'00:03.200')
   await press(q,'Next cue')
   await write(q,lesson+' OK')
   await readField(q,'offline text edit',lesson+' OK','00:06.000')
   await snap(q,'offline-edit')
   await press(q,/^Undo/)
   await view(q,'offline-lesson',lesson,'00:06.000')
   await accept(browser,url,await pair(q,'offline'),'offline',{when:3.2})
 })
 console.log('TOTAL',results.checks.length,'DIFF',results.checks.filter(c=>!c.pass).length,'EXCEPTIONS',results.exceptions.length)
 flush()
 if(results.exceptions.length||results.checks.some(c=>!c.pass))process.exitCode=1
}).catch(e=>{console.error(e);process.exitCode=1})

