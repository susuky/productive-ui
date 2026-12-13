const assert=require('node:assert/strict')
const fs=require('node:fs')
const open=require('./open.cjs')
async function keys(b,url){
 const {p,state,point,snap,hit}=await open(b,url,1280,760)
 const focus = () =>p.evaluate(()=> {
 let e=document.activeElement
 while(e?.shadowRoot?.activeElement) e=e.shadowRoot.activeElement
 return e.id || e.dataset.rgb || e.tagName
 })
 const tab = async(target,dir='Tab')=>{
 const sequence=[]
 for(let i=0;i<25;i++){
 const f=await focus()
 if(f===target) return
 sequence.push(f)
 await p.keyboard.press(dir)
 }
 throw new Error('Tab to '+target+': '+sequence.join(' '))
 }
 const key=k=>p.keyboard.press(k)
 try {
 await point('#mainsail',.75,.76)
 await tab('open-palettes')
 await key('Enter')
 await tab('new-palette','Shift+Tab')
 await key('Enter')
 await p.keyboard.type('Sun Night')
 await key('Enter')
 await p.keyboard.type('274651')
 await key('Enter')
 await p.keyboard.type('#40AF8F')
 await key('Enter')
 await tab('save')
 await key('Enter')
 await tab('#274651')
 await key('ArrowRight')
 await key('Enter')
 console.log('keyboard apply', await state(),await focus())
 assert.equal((await state()).at(-2),'#40AF8F')
 await key('Control+z')
 assert.equal((await state()).at(-2),'#E55D4F')
 await key('Control+y')
 assert.equal((await state()).at(-2),'#40AF8F')
 await tab('tool_undo')
 await key('Enter')
 assert.equal((await state()).at(-2),'#E55D4F')
 await tab('tool_redo')
 await key('Space')
 assert.equal((await state()).at(-2),'#40AF8F')
 console.log('PASS keyboard tab create, arrow apply, Ctrl+z/y + keyboard history buttons')
 await hit('#open-palettes')
 await hit('#new-palette')
 await p.locator('#palette-name').fill('Winter')
 await p.locator('#hex').fill('123456')
 await p.evaluate(()=>{
 window.oldSet=Storage.prototype.setItem
 Storage.prototype.setItem=function(k,v){if(k==='svgedit-color-palettes')throw new Error('QuotaExceededError');window.oldSet.call(this,k,v)}
 })
 await hit('#save')
 assert.match(await p.locator('#notice').innerText(),/Could not save/)
 await snap('blocked')
 await p.evaluate(()=>{Storage.prototype.setItem=window.oldSet})
 await hit('#save')
 assert.equal(await p.locator('#palette-list option').count(),3)
 await p.locator('#palette-list').selectOption({label:'Sun Night'})
 await hit('#edit')
 await p.locator('#palette-name').fill('Winter')
 await hit('#save')
 assert.match(await p.locator('#notice').innerText(),/already in use/)
 await key('Escape')
 assert.equal(await p.locator('#palette-list option:checked').innerText(),'Sun Night')
 await hit('#delete')
 await hit('#keep')
 assert.equal(await p.locator('#palette-list option').count(),3)
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),hit('#import')])
 await chooser.setFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"name":"Invalid","colors":["bad!"]}')})
 await p.waitForFunction(()=>document.querySelector('#palette').shadowRoot.querySelector('#notice').textContent.includes('JSON'))
 assert.equal(await p.locator('#palette-list option').count(),3)
 await hit('#delete')
 await hit('#remove-palette')
 assert.equal(await p.locator('#palette-list option').count(),2)
 await p.reload()
 await hit('#open-palettes')
 assert.equal(await p.locator('#palette-list option').count(),2)
 await p.locator('#palette-list').selectOption({label:'Default'})
 await hit('#close')
 console.log('PASS storage error recovery, duplicate names, switching, cancel edit/delete, bad JSON, delete on reload')
 } catch(e){console.log('FAIL keys',e.stack);await snap('keyfail')}
}
async function draw(b,url,w,h){
 const {p,hit,point,state,snap}=await open(b,url,w,h)
 try{
 const touch=w<500
 const mode=()=>p.evaluate(()=>svgEditor.svgCanvas.getMode())
 const drag=async(x,y,x2,y2)=>{
 if(touch){
 const cdp=await p.context().newCDPSession(p)
 const send=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
 await send('touchStart',[{x,y}])
 for(let i=1;i<=6;i++) await send('touchMove',[{x:Math.round(x+(x2-x)*i/6),y:Math.round(y+(y2-y)*i/6)}])
 await send('touchEnd',[]); await cdp.detach()
 }else{
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x2,y2,{steps:6});await p.mouse.up()
 }
 await p.waitForTimeout(90)
 }
 const box=await p.locator('#sky').boundingBox()
 const start=await state()
 await hit('#tools_rect')
 console.log('mode',w,await mode())
 await drag(Math.round(box.x+25),Math.round(box.y+20),Math.round(box.x+78),Math.round(box.y+54))
 await snap('draw')
 const id=await p.evaluate(()=>document.querySelector('#svgcontent g.layer rect:last-of-type')?.id)
 console.log('draw',w,id,await state())
 assert.ok(id&&id!=='sky')
 await hit('#tool_select')
 if(!(await state()).includes(id)) await point('#'+id,.5,.5)
 await hit('#open-palettes')
 await hit('#palette #colors [data-rgb="#007fff"]')
 const attrs=()=>p.locator('#'+id).evaluate(e=>[e.getAttribute('fill'),e.getAttribute('stroke')])
 assert.equal((await attrs())[0],'#007fff')
 await hit('#tool_undo')
 assert.equal(await p.locator('#'+id).count(),1)
 await hit('#tool_undo')
 assert.equal(await p.locator('#'+id).count(),0)
 await hit('#tool_redo')
 await hit('#tool_redo')
 assert.equal((await attrs())[0],'#007fff')
 if(!touch){
 await point('#'+id,.5,.5)
 await p.locator('#js-se-palette [data-rgb="#ff007f"]').click({modifiers:['Shift']})
 assert.deepEqual(await attrs(),['#007fff','#ff007f'])
 await hit('#tool_undo')
 assert.equal((await attrs())[0],'#007fff')
 }
 await hit('#main_button')
 const [file]=await Promise.all([p.waitForEvent('download'),hit('#tool_save_as')])
 await file.saveAs('output/drawing'+w+'.svg')
 console.log('PASS draw + stack order + save as',w,file.suggestedFilename())
 }catch(e){console.log('FAIL drawing',w,e.stack);await snap('drawfail')}
}
require('./base.cjs')(async (b,url)=>{await Promise.all([keys(b,url),draw(b,url,1280,760),draw(b,url,320,480),draw(b,url,390,640)])})
