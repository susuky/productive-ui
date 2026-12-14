const {suite}=require('./support.cjs')
async function nav(g){
 const {snap,edit,key,keys,save,transfer,type,shot,hist}=g
 await snap('start',true)
 const f=await save('layout')
 await transfer(f,async n=>{
  await n.snap('reopen',true)
  await n.edit('#south');await n.keys('End','Home',...Array(6).fill('ArrowRight'));await n.snap('nav-second-line',true);await n.shot('second');await n.key('Escape')
  await n.edit('#drift tspan:nth-child(2)');await n.keys('Home','End','ArrowLeft','ArrowLeft');await n.snap('nav-relative',true);await n.key('Escape')
  await n.hist();await n.snap('nav-undo');await n.hist(true);await n.snap('nav-redo')
  await n.edit('#south');await n.keys('Home',...Array(6).fill('ArrowRight'));await n.snap('before-mid',true)
  await n.type('Z');await n.snap('after-mid',true);await n.shot('changed');await n.key('Control+z');await n.snap('undo-mid',true);await n.key('Control+y');await n.snap('redo-mid',true)
  await n.key('Escape');await n.edit('#drift tspan:nth-child(2)');await n.keys('End','ArrowLeft','ArrowLeft');await n.type('Y');await n.snap('dy-edit',true);await n.shot('changed-both')
  await n.key('Control+z');await n.snap('dy-undo',true);await n.key('Control+y');await n.snap('dy-redo',true);await n.key('Escape')
  return await n.save('edited',false)
 })
 await transfer(g.label+'-edited.svg',async n=>{
  await n.snap('flattened-reopen',true);await n.edit('#lines');await n.keys('Home','ArrowRight','ArrowRight');await n.type('M');await n.snap('reopen-edit',true);await n.key('Control+z');await n.snap('reopen-undo')
 })
}
async function other(g){
 const {click,key,keys,snap,edit,type,shot,tool,save,glyphs}=g
 await click('#mast');await key('ArrowRight');await snap('moved')
 await edit('#word');await keys('Home','ArrowRight','ArrowRight','Shift+ArrowRight','Shift+ArrowRight');await snap('sel-before',true)
 await key('Control+z');await snap('undo-other',true);await key('Control+Shift+z');await snap('redo-other',true);await type('D');await snap('replace-other',true)
 await key('Escape');await click('#palette-toggle');await click('#palette-new');await type('Maple');await click('#palette-save');await click('#palette-toggle')
 await edit('#word');await keys('End','ArrowLeft','Shift+ArrowLeft','Shift+ArrowLeft');await snap('reverse-before',true)
 await key('Control+z');await snap('undo-palette',true);await key('Control+y');await snap('redo-palette',true);await type('J');await snap('replace-pal',true);await shot('after');await key('Escape');await save()
}
async function metakeys(g){
 const {edit,key,keys,snap,ime,commit,hist}=g
 await edit('#word');await key('Home');await ime('ㄍㄨㄤ');await commit('光');await snap('start')
 for(const k of ['Meta+z','Meta+y','Meta+z','Meta+Shift+z']){await key(k);await snap(k)}
 await hist();await snap('click-undo');await hist(true);await snap('click-redo')
 for(const k of ['Meta+z','Meta+y','Meta+z','Meta+Shift+z']){await key(k);await snap('canvas-'+k)}
}
async function newtext(g){
 const {tool,point,p,key,keys,type,snap,save,transfer,ime,commit,shot}=g
 const pos=await p.evaluate(()=>{let t=document.querySelector('#svgcontent').getScreenCTM();return [t.e+113,t.f+153]})
 await tool('text');await point(...pos);await type('hazelnut');await snap('rapid',true);await keys('ArrowLeft','ArrowLeft');await ime('ㄌㄨ');await commit('露');await snap('insert',true)
 await key('Control+z');await snap('undo');await key('Control+Shift+z');await snap('redo');await type('77');await snap('after',true);await shot('rapid');await key('Escape')
 const f=await save('new');await transfer(f,async n=>{await n.snap('reopen',true)})
}
async function origin(g){
 const {snap,save,edit,key,keys,shot,type}=g
 await snap('start',true);await save('unmodified')
 await edit('#south');await keys('Home',...Array(6).fill('ArrowRight'));await snap('nav',true);await type('Z');await snap('edited',true);await shot('origin');await key('Escape');await save('multiline')
}
suite({nav,other,metakeys,newtext,origin})

