const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
require('./host.cjs')(async open=>{
 const flow=require('./flow.cjs')
 const raw=await fs.readFile('input/samples/harbor.svg','utf8')
 const custom=raw.replace('id="mainsail"','id="mainsail" fill-opacity=".42"').replace('id="jib"','id="jib" fill-opacity=".75"')
 await fs.writeFile('output/opacity.svg',custom)
 async function trial(w,h) {
  const {p,act,shot,stats,load,shape,touch}=await flow(open,w,h,'-edges')
  const ctrl=k=>p.locator('se-palette #'+k)
  const tap=k=>act(ctrl(k))
  const key=k=>p.keyboard.press(k)
  const get=async()=>p.evaluate(()=>['mainsail','jib'].map(id=>['fill','fill-opacity','stroke','stroke-width','d'].map(k=>document.getElementById(id).getAttribute(k))))
  try {
   await load('output/opacity.svg')
   const initial=await get()
   await shape('mainsail')
   if(touch)await act('#tool_multi')
   await shape('jib',!touch)
   await tap('open')
   const data={name:'Voyage',colors:Array.from({length:41},(_,i)=>'#'+(i*188059+4567).toString(16).padStart(6,'0').toUpperCase())}
   const file={name:'Voyage.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))}
   for(const expected of ['Voyage','Voyage (2)']) {
     await ctrl('file').setInputFiles(file)
     await p.waitForTimeout(120)
     assert.equal(await ctrl('active').inputValue(),expected)
   }
   await tap('edit')
   await tap('add')
   await ctrl('entries').locator('.hex').last().fill('bCa')
   await shot('long')
   await tap('save')
   await shot('grid')
   if(!touch) {
    assert.equal(await p.evaluate(()=>document.querySelector('#palette').shadowRoot.activeElement.id),'active')
    await key('Tab')
    await key('Tab')
    await key('End')
    await key('ArrowLeft')
    await key('ArrowRight')
    await key('Enter')
   }else await act(ctrl('swatches').locator('[data-rgb="#BBCCAA"]'))
   const after=await get()
   const expected=initial.map(([color,...attrs])=>['#BBCCAA',...attrs])
   assert.deepEqual(after,expected)
   if(touch)await act('#tool_undo')
   else await key('Control+z')
   assert.deepEqual(await get(),initial)
   if(touch)await act('#tool_redo')
   else await key('Control+Shift+z')
   assert.deepEqual(await get(),expected)
   await shot('redone')
   console.log(w,'PASS duplicate import, 42-color editing, last swatch, opacity/stroke/geometry preserved, undo and redo',touch?'touch':'keyboard')
  }catch(e) {
    console.log(w,'FAIL',await stats(),e.stack)
    await shot('failure')
    process.exitCode=1
  }finally{await p.close()}
 }
 await Promise.all([[320,480],[1280,800]].map(([w,h])=>trial(w,h)))
})
