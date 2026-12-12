const {withUI,save}=require('./fixture.cjs')
withUI('feedback',async({start,attempt,check})=>{
 for(const [w,h] of [[390,844],[1440,900],[320,480]])await attempt('feedback'+w,async()=>{
  const x=await start('g',w,h)
  const {p,ctx,at,role,btn,wait,shot,grid,key}=x
  const guess=role('textbox',/original area/)
  const prefix='feedback-'+w
  await p.evaluate(()=>{window.hit=[]; for(let t of ['input','blur','pointerdown','pointerup','click','change','focus']) document.addEventListener(t,e=>window.hit.push([t,e.target.tagName,e.target.id,e.target.textContent?.trim().slice(0,14),e.clientX,e.clientY,e.target.value]),true)})
  const act=async(tag)=>{
   await at('Check')
   await wait(500)
   const obj=await shot(prefix+'-'+tag)
   console.log(prefix,tag,obj.text.split('square units\nCheck').pop().slice(0,118))
   save(prefix+'-touches.json',await p.evaluate(()=>window.hit))
  }
  await at(guess);await key('3');await key('4');await act('wrong');await act('again')
  await guess.fill('35');await act('before')
  await grid([4,2],[4,7]);await at('Move');await grid([3.25,6],[10.25,6],true)
  await at(guess);await guess.fill('');await key('3');await key('5')
  await act('after');await act('final')
  await ctx.close()
 })
})
