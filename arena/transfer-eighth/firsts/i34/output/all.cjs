const show=require('../input/show.json')
require('./runner.cjs')(async({context,dims,getSaved,assert,ready})=>{
 for(const dim of dims) {
   const {p,c}=await context(dim)
   const mobile=dim[0]<800
   const go=()=>mobile?p.tap('#go'):p.keyboard.press('g')
   const initial=await p.locator('#go').boundingBox()
   let tallest=0,overlaps=[],hidden=[]
   for(const [i,cue] of show.cues.entries()) {
    const next=await getSaved(p)
    assert.equal(next.nextCueId,cue.id)
    assert.deepEqual(next.calledCueIds,show.cues.slice(0,i).map(c=>c.id))
    assert.equal(await p.locator('#active h2').innerText(),cue.department+' '+cue.number)
    const geometry=await p.evaluate(()=>{
     const b=s=>document.querySelector(s)?.getBoundingClientRect()
     return {overlap:Math.round(b('.signal h2').right-b('.stage-art').left),clipped:Math.round((b('.upcoming')?.bottom||0)-b('#prompt').bottom),height:Math.round(b('#active').height)}
    })
    assert.deepEqual(await p.locator('#go').boundingBox(),initial)
    if(geometry.overlap>0)overlaps.push([cue.id,geometry.overlap])
    if(geometry.clipped>0)hidden.push([cue.id,geometry.clipped])
    tallest=Math.max(tallest,geometry.height)
    await go()
   }
   assert.equal((await getSaved(p)).nextCueId,null)
   assert.deepEqual((await getSaved(p)).calledCueIds,show.cues.map(c=>c.id))
   console.log(dim,'all cues in sequence, GO bounds steady',JSON.stringify({tallest,overlaps,hidden}))
   for(let i=0;i<24;i++) await (mobile?p.tap('#undo'):p.keyboard.press('Control+z'))
   const back=await getSaved(p)
   assert.equal(back.nextCueId,'C-001');assert.deepEqual(back.calledCueIds,[])
   await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error("simulated write failure")}})
   await go();assert.ok(await p.isVisible('#retry'))
   assert.equal((await getSaved(p)).nextCueId,'C-001')
   await p.evaluate(()=>{delete Storage.prototype.setItem})
   await p.reload();await ready(p)
   await p.evaluate(()=>{window.oldFn=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error("simulated write failure")}})
   await go()
   await p.evaluate(()=>{Storage.prototype.setItem=window.oldFn})
   if(mobile)await p.tap('#retry');else await p.click('#retry')
   await p.reload();await ready(p)
   assert.equal((await getSaved(p)).nextCueId,'C-002')
   console.log(dim,'all undo, local write failure, retry and reload passed')
   await c.close()
 }
})
