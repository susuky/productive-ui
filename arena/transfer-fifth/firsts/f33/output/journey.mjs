import {browser,startup} from './common.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const version=process.argv[2]||'v1'
let failures=0
for (const [w,h] of [[320,480],[390,640],[1280,800]]) {
 const phone=w!==1280
 const {p,context,snap,open,act,docTap,state}=await startup(w,h,phone)
 const shot=name=>snap(version+'-'+name)
 const focus=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.getAttribute('aria-label')||document.activeElement.tagName)
 const key=async k=>p.keyboard.press(k)
 const gotoKey=async id=>{
   for(let i=0;i<35;i++){
     if(await focus()===id)return
     await key('Tab')
   }
   throw Error('Tab did not reach '+id+' from '+await focus())
 }
 const use=async id=>{if(phone)await act('#'+id);else{await gotoKey(id);await key('Enter')}}
 const field=async (id,value)=>{
   if(phone){
     const l=id.startsWith('HEX')?p.getByLabel(id,{exact:true}):p.locator('#'+id)
     await l.tap()
     await l.fill(value)
   } else {
     await gotoKey(id)
     await key('Control+a')
     await p.keyboard.type(value)
   }
 }
 const swatch=color=>'#palette_colors button[data-color="'+color+'"]'
 const selected=async()=>{
   await docTap(77,78)
   if(phone) await act('#multi_select')
   await docTap(116,80,!phone)
   console.log('selection',w,await state())
   assert.deepEqual((await state()).sel.sort(),['jib','mainsail'])
 }
 try {
   await shot('entry')
   await open()
   await selected()
   await shot('selected')
   if(phone)await act('#palettes_toggle')
   else await key('Alt+p')
   await shot('empty')
   await use('palette_new')
   await field('palette_name','Atlantic')
   await field('HEX color 1','#0f62c3')
   await use('palette_add')
   await field('HEX color 2','12WX45')
   await use('palette_save')
   assert.match(await p.locator('#palette_error').textContent(),/HEX/)
   await shot('invalid')
   await field('HEX color 2','1A9D89')
   await use('palette_add')
   await field('HEX color 3','#FBBD37')
   await shot('draft')
   await use('palette_save')
   await shot('saved')
   assert.equal(await p.locator('#palette_choice').inputValue(),'Atlantic')
   const before=await state()
   if(phone) await act(swatch('#0F62C3'))
   else {assert.equal(await focus(),'Fill selection with #0F62C3');await key('Space')}
   await shot('applied')
   const applied=await state()
   console.log('applied',applied)
   assert.equal(applied.undo,before.undo+1)
   assert.deepEqual(applied.fills,['#0F62C3','#0F62C3','#F19A58'])
   await act('#tool_undo')
   console.log('undo',await state())
   assert.deepEqual((await state()).fills,before.fills)
   await shot('undone')
   await act('#tool_redo')
   assert.deepEqual((await state()).fills,applied.fills)
   await shot('redone')
   await use('palette_edit')
   await field('palette_name','Atlantic 雲')
   await field('HEX color 2','#116663')
   await use('palette_save')
   const exp=p.waitForEvent('download')
   await use('palette_export')
   const file=await exp
   const out='output/'+version+'-'+w+'.json'
   await file.saveAs(out)
   const palette=JSON.parse(await fs.readFile(out,'utf8'))
   console.log('export',file.suggestedFilename(),palette)
   assert.deepEqual(palette,{name:'Atlantic 雲',colors:['#0F62C3','#116663','#FBBD37']})
   await act('#palettes_close')
   await act('#main_button')
   const dl=p.waitForEvent('download')
   await act('#tool_save')
   const saved=await dl
   const svg='output/'+version+'-'+w+'.svg'
   await saved.saveAs(svg)
   console.log('SVG download',saved.suggestedFilename())
   await p.reload()
   await p.waitForSelector('#tool_open',{state:'attached'})
   await p.waitForTimeout(240)
   if(await p.locator('#storage_ok').isVisible())await act('#storage_ok')
   await act('#palettes_toggle')
   assert.equal(await p.locator('#palette_choice').inputValue(),'Atlantic 雲')
   console.log('reload ok',await p.locator('#palette_colors button').allTextContents())
   await shot('reloaded')
   const fresh=await startup(w,h,phone)
   try{
    await fresh.open(svg)
    assert.deepEqual((await fresh.state()).fills.map(s=>s.toUpperCase()),applied.fills)
    await fresh.docTap(77,78)
    await fresh.act('#palettes_toggle')
    const chooser=fresh.p.waitForEvent('filechooser')
    await fresh.act('#palette_import')
    await (await chooser).setFiles(out)
    await fresh.act(swatch('#116663'))
    console.log('fresh client imported and used',await fresh.state())
    assert.deepEqual((await fresh.state()).fills.map(s=>s.toUpperCase()),['#116663','#0F62C3','#F19A58'])
    await fresh.snap(version+'-imported')
   } finally {await fresh.context.close()}
   console.log(w,'PASS')
 }catch(e){failures++;console.log(w,'FAILED',String(e).slice(0,720),e.stack.split('\n').at(-1),'focus',await focus());await shot('fail')}
 finally{await context.close()}
}
await browser.close()
process.exitCode=failures
