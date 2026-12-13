const {main,file}=require('./base.cjs')
const {save}=require('./save.cjs')
main(async({start,w,write})=>{
 for(const mode of ['commit','cancel']){
  const e=await start(),{p,act,open,snapshot,shot,key,settle}=e
  await open('A.svg','sign')
  await act('#tool_text');await act('#svgcontent #sign');await key('End');await key('ArrowLeft');await key('ArrowLeft')
  const snap=async tag=>{
    const s=await snapshot(mode+'-'+tag)
    write(mode,tag,await p.locator('#svgcontent #sign').textContent().catch(()=>null),s.history,s.focus[0].slice(0,5))
  }
  await snap('before')
  const c=await p.context().newCDPSession(p)
  for(const text of ['ㄊ','ㄊㄞ','ㄊㄞˊ']){
   await c.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
   await p.waitForTimeout(70)
  }
  await snap('composing')
  if(mode==='commit')await c.send('Input.insertText',{text:'臺'})
  else await c.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0})
  await c.detach();await p.waitForTimeout(550)
  await snap('ended');await shot(mode+'-ended')
  if(mode==='cancel')write(mode,'saveEnded',await save(e,file(w+'-'+mode+'-ended.svg')))
  await act('#tool_undo');await snap('undo');await shot(mode+'-undo')
  write(mode,'saveUndo',await save(e,file(w+'-'+mode+'-undo.svg')))
  await act('#tool_redo');await snap('redo');await shot(mode+'-redo')
  write(mode,'saveRedo',await save(e,file(w+'-'+mode+'-redo.svg')))
  await e.close()
 }
})
