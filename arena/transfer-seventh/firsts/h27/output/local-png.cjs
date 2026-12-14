const run=require('./host.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {openFile,paint,state,shot,download,readPNG,pixels,unchanged}=require('./check.cjs')
run(async({visit,fixtures})=>{
 for(const width of [1440,320,390]){
 const s=await visit(width)
 const {page,press,drag,snap}=s
 let file=fixtures+'/harbor.png'
 if(width===320){
   const data=await page.evaluate(()=>{
    const c=document.createElement('canvas')
    c.width=149;c.height=221
    const p=c.getContext('2d')
    p.fillStyle='#f59781';p.fillRect(0,0,c.width,c.height)
    p.fillStyle='#d04b35';p.fillRect(0,140,149,81)
    p.fillStyle='#ffe4b6';p.beginPath();p.arc(85,110,30,0,2*Math.PI);p.fill()
    return c.toDataURL()
   })
   file=__dirname+'/sunrise.png'
   fs.writeFileSync(file,Buffer.from(data.split(',')[1],'base64'))
 }
 await openFile(s,file)
 await paint(s,.18)
 const current=await state(s)
 const before=await shot(s)
 await press('#proof-pin')
 unchanged(current,await state(s),'pinning actual brush on PNG')
 await press('#undo_button')
 const undone=await state(s)
 const after=await shot(s)
 assert(undone.index<current.index)
 await press('#proof-compare')
 const rect=await page.locator('#proof-preview').boundingBox()
 const {x,y,width:w,height:h}=rect
 await drag(x+w*.5,y+h*.5,x+w*.77,y+h*.4)
 const split=Number(await page.locator('#proof-divider').getAttribute('aria-valuenow'))
 await snap('png-undo')
 const r=await pixels(s,null,before,after,split,'pinned native PNG brush after undo')
 assert(r.leftDifferent>0 && r.rightDifferent>0)
 await pixels(s,readPNG(await download(s,'#proof-export','edited-png-'+width)),before,after,split,'PNG proof after undo')
 await press('#proof-back')
 unchanged(undone,await state(s),'review while redo is available')
 await press('#redo_button')
 await pixels(s,await shot(s),before,before,0,'redo survived proof')
 await press('#proof-compare')
 await pixels(s,null,before,before,split,'return to same divider after redo')
 await press('#proof-back')
 await paint(s,.64)
 await press('#proof-compare')
 await pixels(s,null,before,await shot(s),split,'continued work')
 assert.deepEqual(s.errors,[])
 await s.context.close()
 console.log('PASS PNG',width)
 }
}).catch(e=>{console.error(e);process.exitCode=1})
