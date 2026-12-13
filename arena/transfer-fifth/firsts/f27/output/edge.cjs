const run=require('./browser.cjs'),assert=require('node:assert/strict'),{open,select}=require('./drawing.cjs'),fs=require('node:fs')
const prefix=process.argv[2]||'edge'; let fails=0
fs.writeFileSync('output/opacity.svg',fs.readFileSync('input/samples/harbor.svg','utf8').replace('id="mainsail"','id="mainsail" fill-opacity="0.42"').replace('id="jib"','id="jib" fill-opacity="0.81"'))
run(async ctx=>{
 const {page,width,tap,grab,height}=ctx
 const act=s=>tap('#palette '+s), p=s=>page.locator('#palette '+s)
 const info=()=>page.evaluate(()=>({history:svgEditor.svgCanvas.undoMgr.getUndoStackSize(),shapes:['mainsail','jib','hull'].map(id=>{const e=document.getElementById(id);return [e.getAttribute('fill'),e.getAttribute('fill-opacity'),e.getAttribute('stroke')]})}))
 try{
 await open(ctx,'output/opacity.svg');await select(ctx)
 const one=await info()
 await act('#toggle');await act('#new')
 const name='Sea and Sun 海港 — Very long palette name, with spaces and accents ÉÉÉ'
 await p('#name').fill(name)
 if(width<700){
  await page.setViewportSize({width,height:264});await page.waitForTimeout(240)
  await grab(prefix+'-short')
 }
 await p('.color-row input[type=text]').fill('#198495')
 for(const color of ['#88E2FC','#A00','#fff','#ABCDEF','#EF6951','#303644','#af4','#446','#888','#999','#FF0','#7245AF']){
  await act('#add')
  await p('.color-row input[type=text]').last().fill(color)
 }
 await grab(prefix+'-many')
 await act('#save')
 if(width<700){await page.setViewportSize({width,height});await page.waitForTimeout(260)}
 await grab(prefix+'-named')
 assert.equal(await p('#list').inputValue(),name)
 assert.equal(await p('#grid .square').count(),14)
 const overflow=await p('#dialog').evaluate(d=>d.scrollWidth-d.clientWidth)
 assert.equal(overflow,0)
 await act('#grid .square:last-child');await grab(prefix+'-single')
 const current=await info()
 assert.equal(current.history,one.history+1)
 assert.deepEqual(current.shapes[0],['#7245AF','0.42','#173949'])
 assert.deepEqual(current.shapes.slice(1),one.shapes.slice(1))
 await tap('#tool_undo');assert.deepEqual(await info(),one)
 await tap('#tool_redo');assert.deepEqual(await info(),current)
 await select(ctx)
 if(width<700)await tap('#touch_multi')
 await select(ctx,123,76,true)
 await act('#strip .square:first-child')
 const applied=await info()
 console.log(width,applied)
 assert.equal(applied.history,current.history+1)
 assert.deepEqual(applied.shapes[0],['#198495','0.42','#173949'])
 assert.deepEqual(applied.shapes[1],['#198495','0.81','#173949'])
 await tap('#tool_undo');assert.deepEqual(await info(),current)
 await tap('#tool_redo');assert.deepEqual(await info(),applied)
 console.log('PASS explicit opacity, 14 colors, long name, single and multi, prior history',width)
 }catch(e){console.log('FAIL',width,e);await grab(prefix+'-fail');fails++}
}).then(()=>{process.exitCode=fails?1:0})
