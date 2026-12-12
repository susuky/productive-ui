const {withUI,save,read,dst}=require('./fixture.cjs')
const id=process.argv[2]||'play'
const source=process.argv[3]||'caption.vtt'
const expectedLine=process.argv[4]||'聽到第二聲。\nA higher note follows.'
const times=[.6,2.8,3.2,5.7,6,8.3,8.8,11.7]
withUI(id,async({start,browser,base,check,attempt})=>{
 for(const useProduct of [false,true])await attempt(useProduct?'public player':'new plain player',async()=>{
  const n=id+(useProduct?'-provided':'-external')
  let p,ctx
  if(useProduct)({p,ctx}=await start('s',1440,900,'playback.html'))
  else{
   ctx=await browser.newContext({viewport:{width:1080,height:710}})
   p=await ctx.newPage()
   const html='<!doctype html><meta charset="utf-8"><title>Plain native player</title><style>body{background:#181c24;color:white;display:grid;justify-content:center;gap:14px;font:16px system-ui}video{width:960px}</style><input type=file accept=".vtt"><video controls muted src="'+base+'/apps/subtitle-studio/sundown.webm"></video>'
   save(n+'.html',html)
   await p.setContent(html)
   await p.evaluate(()=>document.querySelector('input').addEventListener('change',e=>{
    const t=document.createElement('track')
    t.kind='subtitles';t.label='Downloaded VTT'; t.srclang='zh';t.default=true
    t.src=URL.createObjectURL(e.target.files[0])
    document.querySelector('video').append(t)
    t.track.mode='showing'
   }))
  }
  await p.evaluate(()=>{
   const v=document.querySelector('video')
   const data=window.replay={changes:[],events:[],frames:[],first:performance.now()}
   const state=()=>{
    const all=Array.from(v.textTracks)
    const tracks=all.filter(t=>t.mode==='showing')
    const active=tracks.flatMap(t=>Array.from(t.activeCues||[]).map(c=>({start:c.startTime,end:c.endTime,text:c.text,rendered:c.getCueAsHTML().textContent})))
    return {clock:performance.now()-data.first,time:v.currentTime,paused:v.paused,rate:v.playbackRate,active,showing:tracks.length,all:all.map(t=>[t.label,t.mode])}
   }
   const observe=t=>t.addEventListener('cuechange',()=>data.changes.push({track:t.label,...state()}))
   for(const t of v.textTracks)observe(t)
   v.textTracks.addEventListener('addtrack',e=>observe(e.track))
   for(const ev of ['play','playing','pause','seeking','seeked','waiting','ended'])v.addEventListener(ev,()=>data.events.push({type:ev,...state()}))
   const frame=()=>{if(!v.paused)data.frames.push(state());if(!v.ended)requestAnimationFrame(frame)}
   requestAnimationFrame(frame)
  })
  await p.locator('input[type=file]').setInputFiles(dst(source))
  await p.waitForTimeout(220)
  await p.evaluate(async()=>{const v=document.querySelector('video'); if(v.paused){v.muted=true; await v.play()}})
  for(const t of [.9,2.89,3.65,5.82,6.3,9.1]){
   await p.waitForFunction(t=>document.querySelector('video').currentTime>=t,t,{timeout:8500})
   await p.screenshot({path:dst(n+'-'+t+'.png')})
  }
  await p.waitForFunction(()=>document.querySelector('video').ended,null,{timeout:9000})
  const data=await p.evaluate(()=>window.replay)
  save(n+'-raw.json',data)
  const changes=data.frames.filter((f,i)=>i&&JSON.stringify(f.active)!==JSON.stringify(data.frames[i-1].active))
  const clockStart=data.events.find(e=>e.type==='playing').time;const observable=times.filter(t=>t>=clockStart);const second=observable.indexOf(3.2);const summary={source,events:data.events.map(e=>[e.type,e.time]),frames:data.frames.length,showing:[...new Set(data.frames.map(f=>f.showing))],maxActive:Math.max(...data.frames.map(f=>f.active.length)),changes:changes.map((f,i)=>({t:f.time,expected:observable[i],diff_ms:Math.round((f.time-observable[i])*1000),cue:f.active[0],tracks:f.all})),ended:data.events.some(e=>e.type==='ended')}
  save(n+'-summary.json',summary)
  console.log(n,JSON.stringify(summary))
  check(n+'-play',summary.ended&&summary.showing.length===1&&summary.showing[0]===1&&summary.maxActive===1&&changes.length===observable.length&&summary.changes.every(c=>Math.abs(c.diff_ms)<110)&&changes[second].active[0]?.rendered===expectedLine,'uninterrupted playback, one showing track, all entrance and exit changes after play starts observed at frame resolution; caption 2 retains both lines',summary,[n+'-raw.json',n+'-summary.json',n+'-3.65.png',n+'-5.82.png'])
  await ctx.close()
 })
})
