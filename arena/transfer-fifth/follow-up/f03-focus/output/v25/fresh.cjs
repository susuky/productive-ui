const {run,screens,util,fs}=require('./baseline/util.cjs')
const assert=require('node:assert/strict')
const kind=process.argv[2]||'upstream', version=process.argv[3]||'edit'
run(async e=>{
 const {p,open,edit,point,glyph,k,key,record,tx,ss,download,say,errors,settle,w}=util(e)
 const file=kind+'-'+w+'-'+version+'.svg'
 const expected=version==='undo'?'Lime Cove':version==='ime'?'海灣R Cove':'Mint! Cove'
 const check=async(label,text)=>{
   await settle()
   const style=await p.evaluate(()=>['oak','iris','bay'].map(id=>getComputedStyle(document.getElementById(id)).fill))
   const s=await tx(label,'tide',{style})
   assert.deepEqual(s.sub.map(x=>x[1]),['Azul Noon',text,'Otter Lake'])
   assert.equal(s.field,s.text.replace(/[\r\n]/g,''))
   assert.equal(s.active,'text')
   assert.deepEqual(style,version==='ime'?Array(3).fill('rgb(69, 130, 97)'):['rgb(20, 73, 173)','rgb(132, 33, 60)','rgb(49, 64, 97)'])
   return s
 }
 await open(file,'sail')
 await edit('iris',0,.21)
 const start=await check('reopen',expected)
 assert.equal(start.a,start.field.indexOf(expected));assert.equal(start.a,start.b)
 await k.type('Z');await check('fresh-edit','Z'+expected)
 await key('Control+z');let u=await check('undo',expected);assert.equal(u.xml,start.xml);assert.equal(u.a,start.a)
 await key('Control+y');await k.type('R')
 const final=await check('continue','ZR'+expected);assert.equal(final.a,start.a+2)
 for(let i=0;i<3;i++) assert.deepEqual(final.sub[i][2].slice(0,2),start.sub[i][2].slice(0,2))
 await ss('continued')
 const name=await download('continued','#tool_save')
 assert.deepEqual(errors,[]);record('complete',{name,version,file,expected:'ZR'+expected})
 say('PASS',file,'→',final.sub[1][1])
},{sizes:screens,name:'fresh-'+kind+'-'+version})
