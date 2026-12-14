const {run,screens,util}=require('./baseline/util.cjs')
const assert = require('node:assert/strict')
run(async e=>{
 const {p,open,edit,glyph,point,drag,k,key,tx,ss,act,record,ime,submit,settle,download,history,say,errors,w}=util(e)
 const events=[]
 p.on('console',m=>{if(m.text().startsWith('preedit:'))events.push(JSON.parse(m.text().slice(8)))})
 await p.evaluate(()=>{for(const name of ['compositionstart','compositionupdate','compositionend','input','beforeinput','keydown','keyup'])window.addEventListener(name,v=>{
 const t=document.getElementById('text')
 console.debug('preedit:'+JSON.stringify({name,ts:v.timeStamp,trusted:v.isTrusted,data:v.data,key:v.key,inputType:v.inputType,field:t.value,selection:[t.selectionStart,t.selectionEnd,t.selectionDirection]}))
 },true)})
 const state=async(label)=>{
   await settle()
   const style=await p.evaluate(()=>['oak','iris','bay'].map(id=>{const e=document.getElementById(id);return e&&getComputedStyle(e).fill}))
   const name=await p.locator('#palette-list').inputValue()
   return {...await tx(label,'tide',{style,name}),style,name}
 }
 const rows=(s,middle='Lime Cove')=>{
   assert.deepEqual(s.sub.map(row=>row[1]),['Azul Noon',middle,'Otter Lake'])
   assert.equal(s.field,s.text.replace(/[\r\n]/g,''))
   assert.equal(s.active,'text')
 }
 const sameSelection=(s,r)=>{assert.deepEqual([s.a,s.b,s.dir],[r.a,r.b,r.dir]);assert.deepEqual(s.highlight,r.highlight)}
 const toggle=()=>act('#palette-toggle')
 try{
 await open('../upstream.svg','sail')
 await act('#svgcontent #iris',{position:{x:8,y:10}})
 let initial=await state('initial');assert.deepEqual(initial.sel,['tide'])
 await toggle();await act('#palette-new')
 const replace=async(id,value)=>{await act(id);await key('Control+a');await k.insertText(value)}
 await replace('#palette-name','Port '+w);await replace('[aria-label="Hex color 1"]','#458261')
 await act('#palette-save');await act('#palette-swatches [data-color="#458261"]');await toggle()
 const painted=await state('swatch');assert.deepEqual(painted.style,Array(3).fill('rgb(69, 130, 97)'));assert.equal(painted.undo,initial.undo+2)
 await edit('oak',1)
 await drag(await glyph('iris',3,.8),await glyph('iris',0,.2))
 const original=await state('original')
 assert.equal(original.dir,'backward');assert.equal(original.field.slice(original.a,original.b),'Lime')
 await ime('ㄏ');await ime('ㄏㄞ');const pending=await state('pending');rows(pending,'ㄏㄞ Cove')
 await ime('');const cancelled=await state('cancelled');rows(cancelled);sameSelection(cancelled,original)
 assert.equal(cancelled.xml,original.xml);assert.equal(cancelled.undo,original.undo);await ss('cancelled')
 await k.type('X');rows(await state('immediate-cancel'),'X Cove')
 await key('Control+z');sameSelection(await state('undo-X'),original)
 await ime('ㄏ');await ime('ㄏㄞ');await submit('海');let first=await state('first');rows(first,'海 Cove');assert.equal(first.undo,original.undo+1)
 await ime('ㄨ');await ime('ㄨㄢ');await submit('灣');let second=await state('second');rows(second,'海灣 Cove');assert.equal(second.undo,original.undo+2);await ss('second')
 await key('Meta+z');rows(await state('meta-undo'),'海 Cove')
 await key('Meta+y');rows(await state('meta-redo'),'海灣 Cove')
 await key('Control+z');await key('Control+z');const restored=await state('restore');rows(restored);sameSelection(restored,original);assert.equal(restored.xml,original.xml)
 await key('Control+z');let beforeFill=await state('undo-swatch');rows(beforeFill);sameSelection(beforeFill,original);assert.deepEqual(beforeFill.style,initial.style)
 await key('Control+z');let beforePalette=await state('undo-palette');rows(beforePalette);assert.equal(beforePalette.name,initial.name);sameSelection(beforePalette,original)
 await key('Control+Shift+z');const created=await state('redo-palette');assert.equal(created.name,'Port '+w)
 await key('Control+y');const repainted=await state('redo-swatch');assert.deepEqual(repainted.style,painted.style)
 await key('Control+y');await key('Control+y');let after=await state('redo-ime');rows(after,'海灣 Cove');assert.deepEqual(after.style,painted.style);sameSelection(after,second)
 await k.type('Q');let extra=await state('immediate-redo');rows(extra,'海灣Q Cove')
 await key('Control+z');await k.type('R');let branched=await state('branch');rows(branched,'海灣R Cove');assert.equal(branched.redo,0)
 await key('Escape');await history('undo');const u=await state('toolbar-undo');assert.equal(u.sub[1][1],'海灣 Cove')
 await history('redo');let r=await state('toolbar-redo');assert.equal(r.sub[1][1],'海灣R Cove')
 await ss('toolbar');await download('ime')
 assert.deepEqual(errors,[])
 say('PASS',r.sub[1][1],r.name,r.style)
 }finally{record('native-ime',{events})}
},{name:'history',sizes:screens})
