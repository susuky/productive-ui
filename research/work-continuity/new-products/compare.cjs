const {withUI,save,dst,read,sample}=require('./fixture.cjs')
const n=process.argv[2]||'compare'
const text='票價 < $5。\nTickets < $5.'
save(n+'-source.srt','1\n00:00:00,600 --> 00:00:02,800\nThe first bell carries over the lake.\n\n2\n00:00:03,200 --> 00:00:05,700\n'+text+'\n\n3\n00:00:06,000 --> 00:00:08,300\nThe third rings an octave above the first.\n\n4\n00:00:08,800 --> 00:00:11,700\nTwo last notes, then quiet.\n')
withUI(n,async({start,check,attempt})=>{
 await attempt('SRT with a literal comparison',async()=>{
  const x=await start('s')
  await x.choose('Open video',sample('s','sundown.webm'))
  await x.choose('Import VTT / SRT',dst(n+'-source.srt'))
  await x.at(/Tickets/)
  await x.at('Play'); await x.wait(440);await x.shot(n+'-in-editor');await x.at('Pause')
  await x.dl(/Download VTT/,n+'.vtt');await x.dl(/Download SRT/,n+'.srt')
  await x.ctx.close()
 })
 await attempt('typed from scratch',async()=>{
  const x=await start('s',390)
  await x.at(/Try Sundown/)
  await x.at(/\+100 ms/)
  const area=x.role('textbox','Caption text')
  await x.at(area);await area.fill(text);await x.wait(500)
  await x.at('Play');await x.wait(400);await x.shot(n+'-touch');await x.at('Pause')
  await x.dl(/Download VTT/,n+'-touch.vtt');await x.ctx.close()
 })
})
