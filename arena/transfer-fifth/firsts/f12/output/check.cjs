const assert=require('node:assert/strict')
const fs=require('node:fs')
const open=require('./open.cjs')
const stats = p=>p.evaluate(()=>Object.fromEntries(['body','#workarea','#mainsail','#jib','#tools_bottom','#tools_top','#paint_tools','#palette','#history_panel'].map(s=>{
 const e=document.querySelector(s), r=e.getBoundingClientRect()
 return [s,[r.x,r.y,r.width,r.height,e.scrollWidth,e.scrollHeight]]
})))
async function test(b,url,w,h){
 const {p,snap,point,state,hit,act}=await open(b,url,w,h)
 let step='select'
 try{
 const fill=(s,v)=>p.locator(s).fill(v)
 const get=async s=>p.locator(s).inputValue()
 const color=(container,c)=>p.locator('#palette '+container+' [data-rgb="'+c+'"]')
 const selection=async()=> (await state()).slice(-2)
 const original=['#E55D4F','#FFFEF5']
 const shade='#3294DB'
 await point('#mainsail',.75,.76)
 if(w<=500) await hit('#tool_multi')
 await point('#jib',.29,.79,w>500)
 console.log('select',w,await state(),JSON.stringify(await stats(p)))
 await snap('multi')
 const start=await state()
 assert.equal(start.indexOf('history'),2)
 const n=start.at(-4)
 step='open'
 await hit('#open-palettes')
 await snap('default')
 await hit('#new-palette')
 step='new'
 await hit('#save')
 assert.equal(await p.locator('#palette-name').getAttribute('aria-invalid'),'true')
 await fill('#palette-name','Night port')
 await fill('#hex','#QQGG22')
 await hit('#add-color')
 assert.equal(await p.locator('#hex').getAttribute('aria-invalid'),'true')
 await fill('#hex',shade)
 await hit('#add-color')
 await fill('#hex','f12')
 await hit('#add-color')
 await fill('#hex','FA823C')
 await hit('#add-color')
 await snap('new')
 await hit('#save')
 assert.equal(await p.locator('#palette-list option:checked').textContent(),'Night port')
 await snap('palette')
 step='apply'
 await act(color('#colors',shade))
 await p.waitForTimeout(130)
 console.log('apply',w,await state())
 await snap('applied')
 assert.deepEqual(await selection(),[shade,shade])
 assert.equal((await state()).at(-4),n+1)
 step='undo'
 await hit('#tool_undo')
 console.log('undo',w,await state())
 assert.deepEqual(await selection(),original)
 assert.equal((await state()).at(-4),n)
 await snap('undo')
 step='redo'
 await hit('#tool_redo')
 console.log('redo',w,await state())
 assert.deepEqual(await selection(),[shade,shade])
 await snap('redo')
 step='edit'
 await hit('#open-palettes')
 await hit('#edit')
 await fill('#palette-name','Night & Day')
 await act(color('#draft','#FF1122'))
 await snap('edit')
 await fill('#hex','B3319F')
 await hit('#add-color')
 await act(color('#draft','#FA823C'))
 await hit('#remove')
 await act(color('#draft','#B3319F'))
 await hit('#back')
 await hit('#save')
 assert.equal(await p.locator('#palette-list option:checked').textContent(),'Night & Day')
 step='export'
 const [download]=await Promise.all([p.waitForEvent('download'),hit('#export')])
 const fn='output/palette'+w+'.json'
 await download.saveAs(fn)
 const saved=JSON.parse(fs.readFileSync(fn,'utf8'))
 console.log('export',w,download.suggestedFilename(),saved)
 assert.deepEqual(saved,{name:'Night & Day',colors:['#B3319F',shade]})
 await hit('#close')
 step='save'
 await hit('#main_button')
 const [svg]=await Promise.all([p.waitForEvent('download'),hit('#tool_save')])
 const svgfile='output/reopen'+w+'.svg'
 await svg.saveAs(svgfile)
 console.log('save',w,svg.suggestedFilename(),fs.readFileSync(svgfile,'utf8').match(/#3294DB/gi)?.length)
 step='reload'
 await p.reload()
 await hit('#open-palettes')
 assert.equal(await p.locator('#palette-list option:checked').textContent(),'Night & Day')
 assert.equal(await p.locator('#colors .square').count(),2)
 console.log('reload',w,'ok')
 step='fresh'
 const q=await open(b,url,w,h,svgfile)
 assert.deepEqual((await q.state()).slice(-2).map(s=>s.toUpperCase()),[shade,shade])
 await q.hit('#open-palettes')
 assert.equal(await q.p.locator('#palette-list option').count(),1)
 const [chooser]=await Promise.all([q.p.waitForEvent('filechooser'),q.hit('#import')])
 await chooser.setFiles(fn)
 await q.p.locator('#palette-list option').nth(1).waitFor({state:'attached'})
 assert.equal(await q.p.locator('#palette-list option:checked').textContent(),'Night & Day')
 await q.hit('#close')
 await q.point('#mainsail',.75,.76)
 await q.hit('#open-palettes')
 await q.hit('#palette #colors [data-rgb="#B3319F"]')
 console.log('fresh',w,await q.state())
 assert.equal((await q.state()).at(-2),'#B3319F')
 await q.snap('imported')
 console.log('PASS',w)
 } catch(e){
 console.log('FAIL',w,step,e.message.slice(0,750))
 await snap('fail')
 }
}
require('./base.cjs')(async (b,url)=>{
const sizes=[[1280,760],[390,640],[320,480]]
await Promise.all(sizes.map(([w,h])=>test(b,url,w,h).catch(e=>console.log('FAIL open',w,e.message.slice(0,500)))))
})
