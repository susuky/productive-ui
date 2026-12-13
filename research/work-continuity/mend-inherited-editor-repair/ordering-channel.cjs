const {run,assert,btn,edit,field,note,saveS,saveN,dlg,log,download,write,shared,expected,hold,final,wait,undo,openN,allchecks}=require('./helpers.cjs')
run(async via=>{
 const list=[]
 for(const pause of [true])for(const value of ['pristine','match','different']){
  const name=(pause?'background-':'active-')+value
  list.push([name,async(a,id,c)=>{
   const [b,z]=await Promise.all([via.page(c),via.page(c)])
   const base=await download(z,id+'-original')
   const prior=base.sessions[3].notes,same=hold,other='  A自己修改\n notes  ',last='FINAL / B 已完成'
   await edit(a,'12:38',value==='pristine'?undefined:value==='match'?same:other)
   if(!await field(a).isVisible())await a.locator('#session-details summary').click()
   const ready=await download(z,id+'-ready')
   const client=await c.newCDPSession(a)
   await a.evaluate(()=>{
    const traces=window.traces=[]
    window.side=[]
    for(const ev of ['freeze','focus','resume','visibilitychange','blur'])window.addEventListener(ev,()=>window.side.push({event:ev,stamp:Date.now(),visibility:document.visibilityState}))
    window.observeChannel=new BroadcastChannel('mend-saturday-plan-v1')
    window.observeChannel.onmessage=e=>window.side.push({event:'broadcast',stamp:Date.now(),data:e.data?.find(s=>s.id==='s4')?.notes})
    function record(event){
     const input=document.querySelector('#notes')
     if(traces.at(-1)?.text!==input.value)traces.push({stamp:Date.now(),event,text:input.value,start:document.querySelector('#start').value})
    }
    record('initial')
    new MutationObserver(()=>record('draw')).observe(document.querySelector('#save-status'),{subtree:true,childList:true,attributes:true})
    document.addEventListener('resume',()=>record('resume'))
   })
   let interrupted
   if(pause){
    await client.send('Debugger.enable')
    const paused=new Promise(r=>client.once('Debugger.paused',r))
    interrupted=client.send('Runtime.evaluate',{expression:'debugger; Date.now()'})
    await paused
    log('paused',{id,stamp:Date.now()})
   }
   try{
    for(const entry of [same,last]){
     await openN(b).click();await note(b).fill(entry);await saveN(b);await dlg(b).waitFor({state:'hidden'})
    }
    const file=await download(z,id+'-before-resume')
    const expectedDraft=value==='different'?{start:'12:38',notes:other}:{start:'12:38'}
    assert.deepEqual(shared(file),expected(base,[{notes:same},{notes:last}],expectedDraft))
   }finally{if(pause){
    log('resume',{id,stamp:Date.now()})
    await client.send('Debugger.resume');await interrupted;await client.send('Debugger.disable')
   }}
   await a.bringToFront();await wait(a,1400);write(id+'-side.json',await a.evaluate(()=>window.side))
   const trace=await a.evaluate(()=>window.traces)
   write(id+'-trace.json',trace)
   log('observed',{id,trace})
   const observed=await field(a).inputValue()
   await saveS(a);await dlg(a).waitFor({state:'hidden'})
   const file=await download(z,id+'-saved')
   const patch=value==='different'?{start:'12:38',notes:other}:{start:'12:38'}
   const {check}=require('./helpers.cjs')
   check(id+'-field',observed,value==='different'?other:last)
   check(id+'-saved',shared(file),expected(base,[{notes:same},{notes:last},patch]))
   if(pause&&value==='pristine')check(id+'-only-latest',trace.map(t=>t.text),[prior,last])
  }])
 }
 await allchecks(via,list,1)
})
