const {run,screens,flow}=require('./basics.cjs')
run(async()=>{for(const s of screens.slice(1)){
const file=await flow(s,'one-char',async r=>{
 await r.button('#tool_undo')
 await r.button('#tool_redo')
 await r.shape('dot91')
 await r.key('Tab')
 await r.report('tab',true,true,500)
 await r.key('End');await r.key('k');await r.report('typed',true,true)
 await r.key('Tab');await r.report('left',true,true)
 return r.save()})
 if(file)await flow(s,'one-char-open',r=>r.report('opened-again'),file,'tail29')
 await flow(s,'touch-text',async r=>{
  await r.button('#tool_text');await r.point(90,132);await r.report('one-tap',true,true)
  await r.key('Home');await r.key('ArrowRight');await r.key('k');await r.report('typed',true,true)
 })
}
await flow(screens[0],'pick',async r=>{
 await r.shape('block77');await r.shape('dot91',true)
 console.log('potential colors', await r.p.locator('#js-se-palette [data-rgb="#007fff"]').count())
 await r.button('#palette-toggle')
 console.log(await r.p.evaluate(()=>Array.from(document.querySelectorAll('button, input, [role=button], [role=dialog], select')).filter(e=>e.offsetWidth).map(e=>[e.id,e.getAttribute('title'),e.getAttribute('aria-label'),e.textContent.trim().slice(0,50),e.getAttribute('class')]).slice(-40)))
 await r.report('palette',true,true)
})
})
