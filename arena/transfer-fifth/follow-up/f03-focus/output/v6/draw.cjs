const {batch,assert}=require('./harness.cjs')
async function draw(c){
 await c.begin()
 const before=await c.read('before')
 const line=await c.act('#tool_line','line-tool',true)
 assert.equal(line.mode,'line')
 const box=await c.p.locator('#svgcontent #teak').boundingBox()
 const x=box.x+110,y=box.y+100
 if(c.width===1440){
   await c.p.mouse.move(x,y);await c.p.mouse.down()
   await c.p.mouse.move(x+40,y+20,{steps:8});await c.p.mouse.up()
 }else{
   const s=await c.p.context().newCDPSession(c.p)
   const action=(type,i)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:i==null?[]:[{x:x+i*5,y:y+i*2.5}]})
   await action('touchStart',0)
   for(let i=1;i<=8;i++){await action('touchMove',i);await c.p.waitForTimeout(16)}
   await action('touchEnd');await s.detach()
 }
 await c.read('released')
 await c.p.waitForFunction(n=>window.svgEditor.svgCanvas.undoMgr.getUndoStackSize()>n,before.undo)
 const state=await c.read('line',true)
 await c.act('#tool_select')
 await c.save('line')
 assert.equal(state.undo,before.undo+1)
 await c.history('undo');await c.save('undone')
 await c.history('redo');const file=await c.save('redone')
 await c.begin(file);await c.read('reopen',true)
}
batch([0,1,2].map(i=>['v6',i,'draw',draw]))
