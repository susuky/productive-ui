const {run,assert,get}=require('./kit.cjs')
run(async newPage=>{
 const p=await newPage(1440), initial=await get(p)
 const k=key=>p.keyboard.press(key)
 async function tabTo(sel) {
  for(let i=0;i<70;i++){
    if(await p.evaluate(s=>document.activeElement.matches(s),sel))return
    await k('Tab')
  }
  throw Error('No tab stop for '+sel)
 }
 await tabTo('.marker[data-id=R03]');await k('Enter')
 await tabTo('#left');await k('Alt+ArrowRight')
 await k('Tab');await k('Shift+ArrowRight')
 await k('Tab');await k('ArrowLeft')
 let changed=await get(p)
 assert.equal(changed.history.length,3)
 assert.equal(changed.regions[2].startMs,9301)
 assert.equal(changed.regions[2].endMs,10590)
 console.log('Normal Tab/Enter on R03, Alt+Right start +1ms, Shift+Right move +100ms, Left end -10ms passed')
 for(let i=0;i<3;i++)await k('Control+z')
 assert.deepEqual(await get(p),initial)
 console.log('3 keyboard undo steps passed')
 await tabTo('#start')
 const set=async v=>{await k('Control+a');await k('Backspace');if(v)await p.keyboard.insertText(v)}
 for(let [start,end] of [['10000','10000'],['-1','10000'],['','10000'],['321.5','650'],['1','20001']]){
   await tabTo('#start');await set(start);await tabTo('#end');await set(end)
   await tabTo('[type=submit]');await k('Enter')
   assert((await p.textContent('#error')).length>0)
   assert.deepEqual(await get(p),initial)
 }
 console.log('Rejected equal, negative, blank, fractional and >20000 ms without mutation')
 await tabTo('#cancel');await k('Enter')
 await tabTo('#find');await p.keyboard.insertText('noresults')
 await tabTo('.empty button');await k('Enter')
 assert.equal(await p.locator('article').count(),5)
 for(let i=0;i<5;i++){await tabTo('article .trash');await k('Enter')}
 assert.equal((await get(p)).regions.length,0)
 assert.equal(await p.locator('#preview').isDisabled(),true)
 await tabTo('#undo'); for(let i=0;i<5;i++) await k('Enter')
 assert.deepEqual(await get(p),initial)
 console.log('Cleared empty search, deleted all, restored original sequence via undo')
})
