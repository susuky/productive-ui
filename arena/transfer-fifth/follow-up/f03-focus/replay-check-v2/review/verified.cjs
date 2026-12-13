'use strict'
const {table,screens}=require('./harness.cjs')
const {isDeepStrictEqual:eq}=require('node:util')
const widths=process.argv[4]?process.argv[4].split(',').map(Number):screens.map(s=>s[0])
const mode=process.argv[3]||'palette'
const cases=widths.flatMap(w=>(mode==='focus'?['click-undo','click-redo','tab-undo','tab-redo','space-undo','enter-redo']:mode==='palette'?['create']:['import']).map(variant=>[w,'candidate',variant]))
const paletteName=w=>'墨水 '+w
const edited=['#2368CD','#F2A527','#D33377']
const before=['#102347','#2368CD','#F2A527']
const rgb='rgb(35, 104, 205)'
const sourceWidth=w=>({1440:320,390:1440,320:390}[w])
table(mode,cases,async ({start,act,key,state,check,save,open,download,shoot,note,args,fixtures,path,fs})=>{
 const [w,,variant]=args
 const srcWidth=mode==='palette'?w:sourceWidth(w)
 let {page:p,settle}=await start()
 const testPalette=(label,s,name,colors)=>check(label,s.paletteName===name&&eq(s.swatches,colors),[s.paletteName,s.swatches])
 const replace=async(sel,val)=>{
   await act(sel)
   await key('Control+a')
   await p.keyboard.insertText(val)
   await settle()
   note('replace',{sel,val,got:await p.locator(sel).inputValue()})
 }
 const hex=n=>'#palette-rows .palette-row:nth-child('+n+') input[type=text]'
 const row=(n,action)=>'#palette-rows .palette-row:nth-child('+n+') button[data-action="'+action+'"]'
 const indexFile=path.join(process.argv[5]||process.argv[2]||'replay','palette',srcWidth+'-candidate-create','swatches.json')
 if(mode==='palette'){
   await act('#palette-toggle')
   await act('#palette-new')
   await replace('#palette-name','Lakeside '+w)
   await replace(hex(1),before[0])
   await act('#palette-add')
   await replace(hex(2),before[1])
   await act('#palette-add')
   await replace(hex(3),before[2])
   await shoot('create')
   await act('#palette-save')
   testPalette('created',await state('created',true),'Lakeside '+w,before)
   await act('#palette-edit')
   await replace('#palette-name',paletteName(w))
   await replace(hex(1),edited[2])
   await act(row(1,'down'))
   await act(row(2,'down'))
   await act('#palette-add')
   await act(row(4,'remove'))
   await shoot('edit')
   await act('#palette-save')
   testPalette('edited',await state('edited',true),paletteName(w),edited)
   const same=p.context()
   await p.close()
   ;({page:p,settle}=await start(same))
   await act('#palette-toggle')
   testPalette('new tab, same browser',await state('persisted',true),paletteName(w),edited)
   const output=await download('swatches.json','#palette-export')
   const transfer=JSON.parse(fs.readFileSync(output,'utf8'))
   check('native download',transfer.name===paletteName(w)&&eq(transfer.colors,edited),transfer)
   return
 }
 const fixture=variant==='import'?'./opacity.svg':path.join(fixtures,'tags-implicit.svg')
 await open(fixture,'tag')
 await act('#palette-toggle')
 const clean=await state('before-import')
 check('empty context',clean.paletteName!==paletteName(srcWidth),clean.paletteName)
 const chooser=p.waitForEvent('filechooser').catch(()=>null)
 await act('#palette-import')
 await (await chooser).setFiles(path.resolve(indexFile))
 await p.waitForTimeout(180)
 const loaded=await state('imported',variant==='import')
 testPalette('cross-size import',loaded,paletteName(srcWidth),edited)
 const swatch='#palette-swatches button[data-color="'+edited[0]+'"]'
 const normalize=a=>Object.fromEntries(Object.entries(a.shapes).map(([id,{screen,...v}])=>[id,v]))
 const compare=(label,s,ref,change=false)=>{
   const expected=normalize(ref),actual=normalize(s)
   if(change)for(const k of ['tag','seal'])expected[k].fill=rgb
   check(label,eq(expected,actual),Object.keys(actual).filter(k=>!eq(expected[k],actual[k])))
 }
 if(variant==='import'){
   check('no-selection swatch disabled',await p.locator(swatch).getAttribute('aria-disabled')==='true')
   const empty=await state('none-selected',true)
   compare('no objects changed before selection',empty,loaded)
   check('unchanged history with none selected',eq(empty.history,loaded.history),empty.history)
   await download('transferred.json','#palette-export')
 }
 await act('#palette-multi')
 await act('#svgcontent #tag')
 await act('#svgcontent #seal')
 await act('#palette-multi')
 const base=await state('selected',true)
 check('two selected',eq(base.selected,['seal','tag']),base.selected)
 await act(swatch)
 const applied=await state('filled',true)
 compare('only two fills changed',applied,base,true)
 check('single history entry',applied.history.undo===base.history.undo+1&&applied.history.redo===0,[base.history,applied.history])
 const byKey=variant.startsWith('tab')||variant.startsWith('space')||variant.startsWith('enter')
 const button=async(id,k)=>{
   const selector='#tool_'+id
   if(!byKey)await act(selector)
   else {
     const seen=[]
     let hit=false
     for(let i=0;i<64;i++){
       await p.keyboard.press('Tab')
       await p.waitForTimeout(24)
       const focus=await p.evaluate(()=>{const a=document.activeElement;return [a.id,a.nodeName,a.title,a.matches(':focus-visible')]})
       seen.push(focus)
       if(focus[0]==='tool_'+id){hit=true;break}
     }
     note('native Tab navigation',{id,seen})
     check('reachable by Tab '+id,hit&&seen.at(-1)[3],seen.at(-1))
     if(!hit)throw Error('Tab did not reach '+id)
     await shoot('tab-'+id)
     await key(k)
   }
   const result=await state(id,true)
   if(byKey)check('focus after '+k+' on '+id,result.focus[0]==='tool_'+id,result.focus)
   return result
 }
 const undo=await button('undo',variant==='space-undo'?'Space':'Enter')
 compare('one Undo restores original fills, geometry, strokes, alpha',undo,base)
 check('one Undo in history',undo.history.undo===base.history.undo&&undo.history.redo===1,undo.history)
 const doRedo=variant.endsWith('redo')||variant==='import'
 let post=undo
 if(doRedo){
   post=await button('redo',variant==='enter-redo'?'Enter':'Space')
   compare('one Redo restores changed fill only',post,base,true)
   check('one Redo in history',post.history.undo===applied.history.undo&&post.history.redo===0,post.history)
 }
 if(variant==='import'){
   const file=await save('painted.svg')
   await p.context().close()
   ;({page:p,settle}=await start())
   await open(file,'tag')
   compare('same rendering values after native SVG reopen in new context',await state('reopened',true),base,true)
   return
 }
 await act('#svgcontent #ribbon')
 const picked=await state('canvas-selected',true)
 check('picked object has not moved yet',eq(normalize(picked),normalize(post)),picked.shapes.ribbon.bbox)
 check('next target is ribbon',eq(picked.selected,['ribbon']),picked.selected)
 await key('ArrowRight')
 await p.waitForTimeout(145)
 const moved=await state('moved',true)
 const expected=structuredClone(normalize(picked)),actual=normalize(moved)
 expected.ribbon.bbox[0]+=1
 check('arrow moves ribbon only, by 1',eq(expected,actual),[picked.focus,moved.focus,picked.shapes.ribbon.bbox,moved.shapes.ribbon.bbox])
 check('move creates one history entry',moved.history.undo===post.history.undo+1&&moved.history.redo===0,moved.history)
 await save('after-move.svg')
})

