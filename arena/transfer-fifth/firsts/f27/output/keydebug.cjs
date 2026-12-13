const run=require('./browser.cjs'),{open,select}=require('./drawing.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const id=process.argv[2]||'keyboard'
run(async ctx=>{
 const {page,grab}=ctx
 const key=k=>page.keyboard.press(k)
 const tab=async target=>{
  const focus=()=>page.evaluate(()=>{let el=document.activeElement;while(el.shadowRoot?.activeElement)el=el.shadowRoot.activeElement;return el.id||el.getAttribute('aria-label')||el.tagName})
  const path=[]
  for(let i=0;i<32;i++){
   const current=await focus();path.push(current)
   if(current===target){ console.log('tab',path.join(' > '));return}
   await key('Tab')
  }
  throw new Error('tab missed '+target+' '+JSON.stringify(path))
 }
 const type=async s=>{await key('Control+a');await page.keyboard.type(s)}
 const palette=s=>page.locator('#palette '+s)
 const error=async()=>console.log('message',await palette('#form-error').textContent())
 const state=()=>page.evaluate(()=>[document.querySelector('#mainsail').getAttribute('fill'),document.querySelector('#jib').getAttribute('fill'),window.svgEditor.svgCanvas.undoMgr.getUndoStackSize()])
 try{
 await open(ctx);await select(ctx);await select(ctx,123,76,true)
 page.on('console', m=>console.log(m.text()))
 await page.evaluate(()=>{
 const c=svgEditor.svgCanvas
 const info=()=>{
  let el=document.activeElement
  while(el.shadowRoot?.activeElement)el=el.shadowRoot.activeElement
  return [el.id||el.getAttribute('aria-label')||el.tagName,c.getMode(),c.getSelectedElements().filter(Boolean).map(e=>e.id),c.undoMgr.getUndoStackSize(),c.undoMgr.getNextUndoCommandText?.(),document.querySelector('#jib').getAttribute('fill')]
 }
 for(const typ of ['focusin','keydown','click'])document.addEventListener(typ,e=>console.log(typ,e.key,JSON.stringify(info())),true)
 })
 await tab('toggle');await key('Enter');await tab('new');await key('Space')
 await tab('name');await key('Enter');await error()
 await type('Signal');await tab('Hex color 1');await type('XYZ');await key('Enter');await error()
 assert.equal(await palette('#form-error').textContent(),'Enter a hex color like #1789AB.')
 await type('#27C38B');await tab('add');await key('Enter');await tab('Hex color 2')
 await type('123456');await tab('save');await key('Space')
 await tab('Fill #27C38B');await key('ArrowRight');await key('Enter')
 assert.deepEqual(await state(),['#123456','#123456',2]);console.log('keyboard applied',await state())
 await key('Control+z');assert.deepEqual(await state(),['#E55D4F','#FFFEF5',1])
 await key('Control+y');assert.deepEqual(await state(),['#123456','#123456',2])
 await tab('tool_undo');await key('Enter');assert.deepEqual(await state(),['#E55D4F','#FFFEF5',1])
 await tab('tool_redo');await key('Space');assert.deepEqual(await state(),['#123456','#123456',2])
 await tab('toggle');await key('Enter');await tab('new');await key('Enter')
 await type(' signal ');await key('Enter');await error();assert.equal(await palette('#form-error').textContent(),'Choose a different palette name.')
 await type('Bravo');await key('Enter')
 await tab('list');await key('ArrowUp');await key('Enter')
 assert.equal(await palette('#list').inputValue(),'Signal')
 await tab('edit');await key('Enter');await type('Cancel draft');await key('Escape')
 assert.equal(await palette('#list').inputValue(),'Signal')
 await tab('edit');await key('Enter');await tab('delete');await key('Enter');await tab('back');await key('Enter')
 await tab('delete');await key('Enter');await tab('remove');await key('Enter')
 assert.deepEqual(await palette('#list option').allTextContents(),['Standard','Bravo'])
 await tab('import');const [input]=await Promise.all([page.waitForEvent('filechooser'),key('Enter')])
 await input.setFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"name":"Other","colors":["wrong"]}')})
 await palette('#error').waitFor({state:'visible'})
 assert.deepEqual(await palette('#list option').allTextContents(),['Standard','Bravo'])
 await grab(id+'-invalid');await key('Escape')
 await page.reload();await page.waitForTimeout(500)
 assert.deepEqual(await palette('#list option').allTextContents(),['Standard','Bravo'])
 console.log('PASS keyboard, errors, switched palettes, cancelled edits, deleted palettes, reload')
 }catch(e){await grab(id+'-fail');throw e}
},[[1280,800]])
