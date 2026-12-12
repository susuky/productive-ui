const {chromium,entries,visit,save,viewports}=require('./common.cjs')
async function reach(s,loc,back=false){
 const {page,mobile,logs}=s
 if(mobile){
  await loc.tap()
  logs.push({tap:loc.toString(),box:await loc.boundingBox().catch(()=>null)})
  return
 }
 const key=back?'Shift+Tab':'Tab'
 for(let count=1;count<=45;count++){
  await page.keyboard.press(key)
  if(await loc.evaluateAll(els=>els.includes(document.activeElement))){
   logs.push({key,count,to:loc.toString()})
   return
  }
 }
 throw Error('Cannot reach '+loc.toString()+' using '+key)
}
async function action(s,b,back=false){
 await reach(s,b,back)
 if(!s.mobile)await s.page.keyboard.press('Enter')
}
async function one(browser,e,size){
 const s=await visit(browser,e,size),{alias,page,mobile,logs,snap,tree}=s
 const file='first-adapted/'+alias+'/'+size.join('x')+'-'
 const btn=(name)=>page.getByRole('button',{name})
 const k=page.keyboard
 try{
  await snap(file+'start')
  if(alias==='D09')await action(s,btn(/Final volume 75\.00/))
  else await reach(s,page.getByRole('textbox',{name:/Final volume.*Deep blue/}))
  logs.push({focus:await page.locator(':focus').ariaSnapshot(),selection:await page.evaluate(()=>String(window.getSelection()))})
  await snap(file+'focus')
  await k.press('Control+a')
  if(mobile)await k.insertText('125')
  else await k.type('125')
  if(mobile)await page.touchscreen.tap(4,Math.floor(size[1]*.58))
  else await k.press('Enter')
  await snap(file+'changed')
  if(mobile&&alias==='D09'){
   await action(s,btn(/^Save changes/))
   await snap(file+'committed')
  }
  const visible=await page.evaluate(()=>[...document.querySelectorAll('body :not(script,style)')].filter(el=>el.getClientRects().length>0&&el.children.length===0&&/short|12\.10|132\.10/i.test(el.innerText||'')).map(el=>({text:el.innerText,y:el.getBoundingClientRect().y})))
  logs.push({visible,changedTree:await tree()})
  await page.waitForTimeout(550)
  if(mobile){
   await snap(file+'settled')
   const session=await page.context().newCDPSession(page)
   for(let t=0;t<5&&await page.evaluate(()=>scrollY)>0;t++){
    const x=Math.floor(size[0]*.6), y=Math.floor(size[1]*.27)
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    for(let n=1;n<=8;n++)await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+Math.floor(size[1]*.065*n)}]})
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await page.waitForTimeout(220)
   }
  }
  await snap(file+'summary')
  await action(s,btn(/^Undo/),true)
  await snap(file+'undone')
  logs.push({undoneTree:await tree()})
  await action(s,btn(/^Add mixture/))
  await snap(file+'add')
  logs.push({addTree:await tree()})
 }catch(err){
  logs.push({error:err.stack,tree:await tree()})
  await snap(file+'error')
 }finally{
  save(file+'steps.json',logs)
  console.log(file,JSON.stringify(logs.map(x=>x.file?x.box.scrollY:x.visible?x.visible:x.key?x.count:x.focus?x.focus:x.error?x.error.slice(0,240):'').filter(x=>x!=='')))
  await s.context.close()
 }
}
;(async()=>{
 const b=await chromium.launch({headless:true})
 try{for(const e of entries.filter(x=>x.alias==='D09')) await Promise.all(viewports.map(size=>one(b,e,size)))}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
