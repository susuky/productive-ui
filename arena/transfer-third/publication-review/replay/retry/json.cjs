'use strict'
const {file,id,shot,wait,btn,choose,center,series,root,fs,path}=require('./common.cjs')
function work(a){
 const n=id(a).repetition
 const src=[null,a+'/1440x900-work-desktop.json','downloads/'+a+'-1440x900-origin-work-to-phone.json','desktop/'+a+'-1440x900-work.json'][n]
 return path.join(root,'reviews','json-notes','group-'+n,src)
}
const cell=(p,n)=>p.locator('.jsoneditor-value').filter({hasText:new RegExp('^'+n+'$')}).first()
async function state(p){
 return p.evaluate(()=>{
  const vals=[...document.querySelectorAll('.jsoneditor-value')].filter(x=>x.closest('table')?.querySelector('.jsoneditor-field')?.textContent==='copies')
  const target=vals.find(e=>e.textContent.trim()==='7'||e.textContent.trim()==='8')
  const active=document.activeElement
  return {westCellText:target?.textContent,active:[active.tagName,active.id,active.getAttribute('class')],isTarget:active===target,edit:target?.isContentEditable,note:document.querySelector('#note')?.value,undoEnabled:!document.querySelector('button.jsoneditor-undo')?.disabled,cellClass:target?.getAttribute('class'),rowClass:target?.closest('table')?.parentElement?.closest('tr')?.getAttribute('class')}
 })
}
async function go(p,r,region){
 await btn(p,/^書籤\s*2/).first().tap()
 await wait(p)
 await p.locator('button:visible').filter({hasText:new RegExp(region+'(只展示|留三本)')}).last().tap()
 await wait(p,460)
 r[region]=await state(p)
}
const change=async p=>{
 await p.keyboard.press('Home');await p.keyboard.press('Shift+End')
 await p.keyboard.insertText('8');await p.keyboard.press('Tab');await wait(p,350)
}
async function journey(p,r,key){
 const a=r.alias
 const fileName=work(a)
 r.source=path.relative(root,fileName)
 if(r.variant==='clear-row'){
   // Diagnostic in fresh memory only. Preserve the host expansion, breadcrumb, visual mark, drawer and positioning.
   await p.evaluate(()=>{
     const nativeSelection=editor.setSelection.bind(editor)
     editor.setSelection=()=>nativeSelection()
   })
 }
 if(!await btn(p,'匯入工作檔').isVisible())await btn(p,a==='V17'?'檔案':'工作檔').tap()
 await choose(p,btn(p,'匯入工作檔'),fileName)
 r.received=await state(p)
 if(r.variant==='original') await shot(p,key+'-received')
 await go(p,r,'東區')
 await go(p,r,'西區')
 if(r.variant==='native-row'){
   // Inverse control. Select the same west data path in the host, without changing geometry.
   await p.evaluate(()=>editor.setSelection({path:['branches',1,'stops',1,'books',0,'copies']}))
   await wait(p)
 }
 const target=cell(p,7)
 r.before=await state(p)
 if (r.variant==='fill-control'){
    await target.fill('8')
    await p.keyboard.press('Tab')
    await wait(p,350)
    r.edited=await state(p)
    await shot(p,key+'-edit')
    return
 }
 r.touch=await center(p,target)
 r.tapped=await state(p)
 await shot(p,key+'-first-tap')
 await change(p)
 r.edited=await state(p)
 await shot(p,key+'-first-edit')
 if(r.variant!=='original')return
 if(r.edited.westCellText!=='8'){
   r.reopened={}
   await go(p,r.reopened,'西區')
   r.repeatFirst=await center(p,target)
   r.retry=await center(p,target)
   r.retried=await state(p)
   await change(p)
   r.secondEdit=await state(p)
   await shot(p,key+'-second-edit')
 }
 const mode=p.locator('button.jsoneditor-modes')
 r.openMode=await center(p,mode)
 const code=btn(p,'Code').first()
 const box=await code.boundingBox()
 r.menuBox=box
 if(!box)throw Error('Missing Code option')
 if(box.x+box.width>p.viewportSize().width)await p.touchscreen.tap(Math.floor(box.x+10),Math.floor(box.y+box.height/2))
 else await code.tap()
 await wait(p,380)
 r.inCode=await mode.innerText()
 await shot(p,key+'-code')
 r.returnTouch=await center(p,mode)
 r.menuOpened=await btn(p,'Tree').first().isVisible()
 if(r.menuOpened){
   const tree=btn(p,'Tree').first()
   r.treeMenuBox=await tree.boundingBox()
   if(r.treeMenuBox.x+r.treeMenuBox.width>p.viewportSize().width)await p.touchscreen.tap(Math.floor(r.treeMenuBox.x+10),Math.floor(r.treeMenuBox.y+r.treeMenuBox.height/2))
   else await tree.tap()
   await wait(p,320)
   r.returned=await mode.innerText()
 }
 await shot(p,key+'-return')
}
const runs=['V17','V29','V02','V14','V01','V19'].map(a=>[a,'original'])
for(const a of ['V14','V19'])runs.push([a,'clear-row'])
for(const a of ['V02','V01'])runs.push([a,'native-row'])
for(const a of ['V14','V19'])runs.push([a,'fill-control'])
series('json',runs,journey,r=>JSON.stringify({hit:r.touch?.inside,focus:r.tapped?.isTarget,edit:r.edited.westCellText,undo:r.edited.undoEnabled,retry:r.secondEdit?.westCellText,modeHit:r.returnTouch?.hit,opened:r.menuOpened})).catch(e=>{console.error(e);process.exitCode=1})
