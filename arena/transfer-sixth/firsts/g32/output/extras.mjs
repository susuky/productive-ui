import {test,sizes} from './test-lib.mjs'
import {strict as assert} from 'node:assert'
import {writeFile} from 'node:fs/promises'
const tag=process.argv[2]
await test('site',async open=>{
 for(const size of sizes){
  const p=await open(size)
  const w=size[0],mobile=w<700
  const box=await p.locator('#paper').boundingBox()
  const position=(u,v)=>({x:box.x+u*box.width/210,y:box.y+v*box.height/297})
  const a=position(50,181),b=position(54,206)
  const drag=async()=>{
    if(mobile){
     const cdp=await p.context().newCDPSession(p)
     for(const [type,touchPoints] of [['touchStart',[a]],['touchMove',[b]],['touchEnd',[]]]) await cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
     await cdp.detach()
    }else{
     await p.mouse.move(a.x,a.y);await p.mouse.down()
     await p.mouse.move(b.x,b.y,{steps:4});await p.mouse.up()
    }
  }
  await drag()
  await p.waitForFunction(()=>!gesture)
  const result=await p.evaluate(()=>[item.id,item.x,item.y,historyStack.length])
  console.log('drag',w,result)
  assert.equal(result[0],'workshop');assert(Math.abs(result[1]-16)<.2);assert(Math.abs(result[2]-178)<.2);assert.equal(result[3],1)
  await p.locator('#undo')[mobile?'tap':'click']()
  assert.deepEqual(await p.evaluate(()=>[item.id,item.x,item.y]),['workshop',12,153])
  const widthInput=p.locator('input[name=width]')
  await widthInput.fill('0');await widthInput.press('Enter');assert.equal(await widthInput.inputValue(),'186')
  const y=await p.locator('label:has([name=y])').boundingBox()
  if(mobile)await p.touchscreen.tap(y.x+8,y.y+8)
  else await p.mouse.click(y.x+4,y.y+4)
  assert.equal(await p.evaluate(()=>document.activeElement.name),'y')
  const yField=p.locator('input[name=y]')
  await yField.fill('235.25');await yField.press('Enter')
  assert.equal(await yField.inputValue(),'235.25')
  assert(await p.locator('#status').isDisabled())
  await p.locator('input[name=rotation]').fill('1.75');await p.keyboard.press('Enter')
  assert.match(await p.innerText('#warning'),/safe area/)
  await p.locator('#resolve')[mobile?'tap':'click']()
  assert(await p.locator('#status').isDisabled())
  await p.screenshot({path:'output/'+tag+'-boundary'+w+'.png'})
  await p.locator('#undo')[mobile?'tap':'click']()
  assert.equal(await yField.inputValue(),'235.25')
  assert.equal(await p.locator('[name=rotation]').inputValue(),'1.75')
  const through=await p.evaluate(()=>[document.scrollingElement.scrollTop,document.scrollingElement.scrollLeft])
  assert.deepEqual(through,[0,0])
  if(!mobile){
   const original=await p.evaluate(()=>[item.id,item.x,item.y,item.rotation])
   await p.setViewportSize({width:320,height:480})
   await p.waitForSelector('#choose')
   await p.setViewportSize({width:1440,height:900})
   await p.waitForSelector('#list button')
   assert.deepEqual(await p.evaluate(()=>[item.id,item.x,item.y,item.rotation]),original)
   const data=await p.evaluate(()=>{
    const base={width:20,height:10,x:45,y:70,rotation:45};
    const a=bounds(base);
    const other=(distance)=>bounds({...base,x:45-distance/Math.sqrt(2),y:70+distance/Math.sqrt(2)});
    const touching=other(10);
    const clear=other(10.00001);
    const overlap=other(9.99999);
    const stats=[intersects(a,touching),intersects(a,clear),intersects(a,overlap),clearance(a,other(13.1)).distance];
    let flagged=0,solved=0,incorrect=0;
    const current=sheet.stickers.map(bounds);
    for(let i=0;i<126;i++){
      const s={x:(i*11)%222-9,y:(i*7)%310-4,width:40,height:19,rotation:i*7.85};
      const boxes=[...current,bounds(s)];
      const idx=boxes.length-1;
      if(!issue(inspect(boxes)[idx])) continue;
      flagged++;
      const result=correction(boxes,idx);
      if(!result) continue;
      solved++;
      boxes[idx]=bounds({...s,x:s.x+result.x,y:s.y+result.y});
      if(issue(inspect(boxes)[idx]))incorrect++;
    }
    return {stats,flagged,solved,incorrect}
   })
   console.log('Geometry',data)
   assert.deepEqual(data.stats.slice(0,3),[false,false,true]);assert(Math.abs(data.stats[3]-3.1)<.000001)
   assert.equal(data.incorrect,0)
  }
  console.log('PASS',w,'drag + undo, invalid field, inside label, rotated correction, scrolling')
  await p.context().close()
 }
})
