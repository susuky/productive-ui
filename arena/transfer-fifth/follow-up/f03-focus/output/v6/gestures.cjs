const {batch,assert}=require('./harness.cjs')
const slide=require('./slide.cjs')

async function swipe(c,tag,from,to) {
 const before=await c.read(tag+'-before')
 const trace=await slide(c,21,from,to)
 const state=await c.read(tag,true)
 state.trace=trace
 console.log(c.width,tag,trace.start[1],before.toolbar.scroll,'to',state.toolbar.scroll,state.selected)
 assert.notEqual(state.toolbar.scroll,before.toolbar.scroll)
 for(const key of ['selected','children','undo','redo','next','focus'])assert.deepEqual(state[key],before[key],tag+' '+key)
 return state
}
async function gestures(c) {
 await c.begin();await c.shape('teak');await c.read('selected',true)
 const first=await swipe(c,'gesture-1')
 if(c.width===320){
   const second=await swipe(c,'gesture-2');assert.equal(second.trace.start[1],'tool_delete')
 } else assert.equal(first.trace.start[1],'tool_clone')
 await c.save('swipe')
}
async function afterField(c) {
 await c.begin();await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id')
 await c.key('Control+a');await c.insert('松灣5');await c.p.waitForTimeout(550)
 await c.read('after-replacement',true)
 if(c.width<600){
   await swipe(c,'gesture-1')
   if(c.width===320)await swipe(c,'gesture-2')
 }
 await c.key('End','caret-end',true);await c.key('r','after-suffix',true);await c.key('Tab','class-tab',true)
 await c.save('swipe')
 await c.history('undo');await c.save('undo-suffix')
 await c.history('redo');const f=await c.save('redo-suffix')
 await c.begin(f,'lagoon');await c.shape('松灣5r');await c.read('reopened',true)
}
async function entry(c){
 await c.begin();await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id');await c.key('Tab')
 await c.key('Control+a');await c.insert('晴灣 松林');await c.read('replaced',true)
 if(c.width<600)await swipe(c,'away')
 await c.insert('遠');await c.read('direct-insert',true)
 await c.key('Shift+Tab','back-id',true)
 await c.key('End');await c.key('t');await c.key('Tab')
 await c.save('after-entry')
}
async function buttonPoint(c,tool) {
 const box=await c.p.locator('#tool_'+tool).boundingBox()
 const x=Math.floor(box.x+box.width/2),y=21
 const target=await c.p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y})
 return {x,y,target}
}
async function tools(c){
 for(const tool of ['clone','delete','move_top']){
   await c.begin();const orig=await c.shape('teak')
   if(c.width<600){
     await swipe(c,tool+'-reveal')
     if(c.width===320&&tool==='move_top')await swipe(c,tool+'-reveal2')
     if(tool==='move_top'){
       const p=await buttonPoint(c,tool)
       assert.equal(p.target,'tool_'+tool)
       const moved=await swipe(c,'command-drag',p.x,c.width-3)
       assert.equal(moved.trace.start[1],'tool_move_top')
       await c.save('drag-move-top')
       await c.begin();await c.shape('teak')
       await swipe(c,'move-top-again')
       if(c.width===320)await swipe(c,'move-top-again2')
     }
   }
   const pos=await buttonPoint(c,tool)
   assert.equal(pos.target,'tool_'+tool,JSON.stringify(pos))
   await c.clickAt(pos.x,pos.y)
   const applied=await c.read('tap-'+tool,true)
   applied.tap=pos
   await c.save(tool)
   assert.equal(applied.undo,orig.undo+1)
   await c.history('undo');await c.save(tool+'-undo')
   await c.history('redo');await c.save(tool+'-redo')
 }
}
async function shortcut(c){
 await c.begin();await c.shape('teak');await c.key('d','keyboard-clone',true)
 await c.save('cloned')
 await c.history('undo');await c.save('undo-clone')
 await c.history('redo');await c.save('redo-clone')
}
const jobs=[]
for(const [name,fn] of Object.entries({gestures,afterField,entry,tools,shortcut})){
 if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
 for(const i of (name==='gestures'?[1,2]:[0,1,2]))jobs.push(['v6',i,name,fn])
}
batch(jobs)
