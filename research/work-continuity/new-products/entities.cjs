const {withUI,save,dst,read,sample}=require('./fixture.cjs')
const n=process.argv[2]||'entities'
const cases=[
 ['plain','麵 & 茶 < $5。\nNoodles & tea < $5.','typed'],
 ['amp','A & B 雙人票。\nTickets for A & B.','typed'],
 ['escaped','麵 & 茶 < $5。\nNoodles & tea < $5.','vtt'],
 ['named','原樣輸入 &lt; 和 &amp;。\nType &lt; and &amp; literally.','typed'],
 ['label','A & B > C。\nA & B > C.','srt']
]
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
withUI(n,async({start,base,browser,attempt,check})=>{
 for(const [name,text,from] of cases)await attempt(name,async()=>{
  const stem=n+'-'+name
  save(stem+'-input.txt',text)
  const rows=[]
  for(let r=0;r<=2;r++){
   const x=await start('s',r===1?390:1440)
   const {p,choose,at,wait,shot,ctx,dl,role}=x
   const k=stem+'-'+r
   if(!r&&from==='typed'){
    await at(/Try Sundown/);await at(/\+100 ms/)
    await at(role('textbox','Caption text'));await role('textbox','Caption text').fill(text)
   }else{
    const src=r?stem+'-'+(r-1)+'.vtt':stem+'-input.'+from
    if(!r) {
     const file=from==='vtt'?read('caption.vtt'):read('caption.srt')
     save(src,file.replace('聽到第二聲。\nA higher note follows.',from==='vtt'?esc(text):text))
    }
    await choose('Open video',sample('s','sundown.webm'))
    await choose('Import VTT / SRT',dst(src))
    await at(/^00:03.200/)
   }
   await wait(400)
   const actual=await role('textbox','Caption text').inputValue()
   await shot(k+'-editor');await dl(/Download VTT/,k+'.vtt');await dl(/Download SRT/,k+'.srt')
   const q=await ctx.newPage()
   await q.setContent('<input type="file"><video muted controls width="850" src="'+base+'/apps/subtitle-studio/sundown.webm"></video>')
   await q.locator('input').setInputFiles(dst(k+'.vtt'))
   const player=await q.evaluate(async()=>{
    const v=document.querySelector('video'), e=document.createElement('track')
    e.kind='subtitles';e.srclang='en';e.default=true;e.src=URL.createObjectURL(document.querySelector('input').files[0])
    v.append(e);e.track.mode='showing'
    v.playbackRate=2
    await v.play()
    await new Promise(resolve=>{const step=()=>v.currentTime>=3.67?resolve():requestAnimationFrame(step);step()})
    const active=[...e.track.activeCues]
    return {time:v.currentTime,paused:v.paused,rate:v.playbackRate,showing:[...v.textTracks].filter(t=>t.mode==='showing').length,raw:active.map(c=>c.text),rendered:active.map(c=>c.getCueAsHTML().textContent)}
   })
   await q.screenshot({path:dst(k+'-actual.png')})
   await ctx.close()
   const row={r,text,from,actual,player,srt:read(k+'.srt').replaceAll('\r','').includes(text)}
   rows.push(row);save(stem+'-cycles.json',rows)
   console.log(stem,r,JSON.stringify([actual,player.rendered,row.srt]))
   check(k+'-editor',actual===text&&row.srt,text,{actual,srt:row.srt},[stem+'-cycles.json',k+'-editor.png',k+'.srt'])
   check(k+'-native',player.rendered[0]===text&&!player.paused&&player.showing===1,text,player,[stem+'-cycles.json',k+'.vtt',k+'-actual.png'])
  }
 })
})
