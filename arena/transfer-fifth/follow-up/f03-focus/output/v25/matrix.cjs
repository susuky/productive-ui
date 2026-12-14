const {run,screens,util,fs} = require('./baseline/util.cjs')
const assert = require('node:assert/strict')
const kind=process.argv[2]||'upstream'
const file='../'+kind+'.svg'
const words={oak:'Azul Noon',iris:'Lime Cove',bay:'Otter Lake'}
const field=kind==='upstream'?'   Azul Noon   Lime Cove   Otter Lake  ':'Azul NoonLime CoveOtter Lake'
const bounds=(id,n=0)=>field.indexOf(words[id])+n
const check=({a,b,field,dir},i,j=i,expected,orientation)=>{
  assert.deepEqual([a,b],[i,j])
  if(expected!==undefined) assert.equal(field.slice(i,j),expected)
  if(orientation!==undefined) assert.equal(dir,orientation)
}
const rows=(row,expected=Object.values(words))=>{
  assert.deepEqual(row.sub.map(v=>v[1]),expected)
  assert.equal(row.text.replace(/[\r\n]/g,''),row.field)
  assert.equal(row.active,'text')
}
const near=(x,y,title)=>assert.ok(Math.abs(x-y)<1.4,title+' '+x+' ≠ '+y)
run(async e=>{
 const {p,touch,ss,open,tx,edit,glyph,point,drag,act,key,k,settle,download,say,record,errors}=util(e)
 const state=async (label,extra)=>{
   await settle()
   const caret=await p.locator('#text_cursor').evaluate(c=>{
     const a=new DOMPoint(c.x1.baseVal.value,c.y1.baseVal.value).matrixTransform(c.parentNode.getScreenCTM())
     return {cursor:[a.x,a.y],blink:c.getAttribute('display'),visibility:c.getAttribute('visibility')}
   })
   return {...await tx(label,'tide',{...extra,...caret}),...caret}
 }
 const restore=async (label,expected=initial)=>{await key('Control+z');const u=await state(label);rows(u);assert.equal(u.xml,initial.xml);assert.equal(u.undo,initial.undo);assert.equal(u.field,expected.field);return u}
 await open(file,'sail')
 await edit('bay',2,.2)
 const initial=await state('initial')
 rows(initial);assert.equal(initial.field,field);check(initial,bounds('bay',2))
 await ss('start')
 for(const [id,n,t] of [['oak',0,.2],['oak',8,.79],['iris',0,.19],['iris',0,.8],['iris',2,.21],['iris',8,.79],['bay',0,.24],['bay',9,.78]]){
   const g=await glyph(id,n,t); await point(g)
   const c=await state('point-'+id+n+'-'+t,{g})
   check(c,bounds(id,n)+(t>.5?1:0))
   near(c.cursor[0],t>.5?g.right:g.left,'cursor x '+id)
   near(c.cursor[1],g.top,'cursor y '+id)
 }
 for(const nav of ['Home','End','ArrowLeft','ArrowRight']) await key(nav)
 let nav=await state('navigation');rows(nav);assert.equal(nav.xml,initial.xml);assert.equal(nav.undo,initial.undo)
 await key('Control+a')
 let all=await state('select-all');check(all,0,field.length,field)
 await ss('all');assert.ok(all.highlight[3]>65)
 await k.insertText('Seasalt')
 let replaced=await state('whole');assert.equal(replaced.text,'Seasalt');assert.equal(replaced.undo,initial.undo+1)
 check(await restore('all-undo'),0,field.length,field)
 await key('Control+y');assert.equal((await state('all-redo')).text,'Seasalt');await restore('all-back')
 for(const [id,n,t,expected] of [['oak',8,.8,['Azul NoonOx','Lime Cove','Otter Lake']],['iris',0,.2,['Azul Noon','OxLime Cove','Otter Lake']]]){
   await point(await glyph(id,n,t))
   const before=await state('boundary-'+id)
   await k.type('Ox')
   let typed=await state('typing-'+id);rows(typed,expected);check(typed,before.a+2);assert.equal(typed.undo,initial.undo+2)
   await key('Control+z');await key('Control+Shift+z');rows(await state('redo-'+id),expected)
   await key('Control+z');const back=await restore('undo-'+id);check(back,before.a)
   near(back.cursor[0],before.cursor[0],'undo x');near(back.cursor[1],before.cursor[1],'undo y')
 }
 await drag(await glyph('bay',1,.8),await glyph('iris',5,.18))
 let cross=await state('cross');check(cross,bounds('iris',5),bounds('bay',2),field.slice(bounds('iris',5),bounds('bay',2)),'backward')
 await ss('cross')
 await k.insertText('Lake')
 let partial=await state('cross-edited');rows(partial,['Azul Noon','Lime Lake','ter Lake'])
 const back=await restore('cross-undo');check(back,cross.a,cross.b,undefined,'backward');assert.deepEqual(back.highlight,cross.highlight)
 await key('Control+y');assert.equal((await state('cross-redo')).xml,partial.xml)
 await restore('cross-back')
 await drag(await glyph('iris',0,.19),await glyph('iris',3,.82))
 let word=await state('drag-word');check(word,bounds('iris'),bounds('iris',4),'Lime','forward')
 await k.type('Pear')
 let pear=await state('rapid');rows(pear,['Azul Noon','Pear Cove','Otter Lake']);assert.equal(pear.undo,initial.undo+4)
 for(let i=0;i<3;i++) await key('Control+z')
 check(await restore('rapid-undo'),word.a,word.b,'Lime','forward')
 for(let i=0;i<4;i++) await key('Control+y')
 assert.equal((await state('rapid-redo')).xml,pear.xml)
 for(let i=0;i<4;i++) await key('Control+z')
 if(!touch){
   for(const [id,n,t,expected] of [['oak',8,.85,'Noon'],['iris',0,.16,'Lime'],['iris',8,.78,'Cove'],['bay',0,.22,'Otter'],['bay',9,.85,'Lake']]){
     const g=await glyph(id,n,t);await p.mouse.dblclick(g.x,g.y,{delay:18});const w=await state('dbl-'+expected,{g})
     const index=field.indexOf(expected);check(w,index,index+expected.length,expected)
     near(w.highlight[1],g.top,'word y')
   }
   const g=await glyph('iris',2,.19)
   await p.mouse.click(g.x,g.y,{clickCount:3,delay:17})
   let triple=await state('triple');check(triple,0,field.length,field);assert.deepEqual(triple.highlight,all.highlight)
   await p.mouse.dblclick(g.x,g.y,{delay:18})
 }else await drag(await glyph('iris',0,.19),await glyph('iris',3,.82))
 let before=await state('choice');check(before,bounds('iris'),bounds('iris',4),'Lime')
 let gl=await glyph('iris',0,.2),gr=await glyph('iris',3,.8)
 near(before.highlight[0],gl.left,'highlight x');near(before.highlight[0]+before.highlight[2],gr.right,'highlight end');near(before.highlight[1],gl.top,'highlight y')
 await ss('choice')
 await k.insertText('Mint')
 let m=await state('mint');rows(m,['Azul Noon','Mint Cove','Otter Lake']);check(m,bounds('iris',4))
 for (let i=0;i<3;i++){near(m.sub[i][2][0],initial.sub[i][2][0],'row x');near(m.sub[i][2][1],initial.sub[i][2][1],'row y')}
 check(await restore('mint-undo'),before.a,before.b,'Lime');await key('Control+y')
 await k.type('!');let end=await state('immediate');rows(end,['Azul Noon','Mint! Cove','Otter Lake']);check(end,bounds('iris',5));assert.equal(end.redo,0)
 await ss('after')
 await download('edit')
 await key('Control+z');await key('Control+z');let original=await state('save-original');assert.equal(original.text,initial.text);await p.locator('#tool_save').waitFor({state:'hidden'});await download('undo','#tool_save')
 await key('Control+y');await key('Control+y');let redo=await state('save-redo');assert.equal(redo.text,end.text);await p.locator('#tool_save').waitFor({state:'hidden'});await download('redo','#tool_save')
 assert.deepEqual(errors,[])
 record('complete',{kind,selection:[before.a,before.b],saved:end.sub})
 say('PASS',before.a,before.b,end.sub[1][1])
},{sizes:screens,name:kind})
