const {main,file}=require('./base.cjs')
const {save,heading}=require('./save.cjs')
main(async({start,w,write,mobile})=>{
 const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
 await open('A.svg','box')
 await act('#svgcontent #box');await key('ArrowRight')
 const snap=async(tag,dl=false)=>{
  const s=await snapshot(tag)
  write(tag,await heading(p),s.history,s.tree.children.map(n=>n.attrs.id),s.tree.children.at(-1).children.find(a=>a.attrs.id==='box')?.attrs.x)
  await shot(tag)
  if(dl)write('saved',tag,await save(e,file(w+'-'+tag+'.svg')))
 }
 const dialog=async label=>{
  const dlg=p.getByRole('dialog')
  await dlg.waitFor()
  write('dialog',label,await dlg.ariaSnapshot());await shot('dialog-'+label)
  const b=dlg.getByRole('button',{name:label,exact:true})
  if(mobile)await b.tap();else await b.click()
  await p.waitForTimeout(130)
 }
 await snap('dirty')
 await act('#main_button');await act('#tool_open');await dialog('Cancel');await snap('cancelled')
 await act('#main_button');const picker=p.waitForEvent('filechooser',{timeout:4100}).catch(()=>null);await act('#tool_open');await dialog('Ok')
 const ch=await picker
 if(!ch){write('intervening',await p.getByRole('dialog').ariaSnapshot().catch(()=>''));await shot('second-prompt');return}
 await ch.setFiles('B.svg')
 await p.locator('#svgcontent #ring').waitFor();await snap('b')
 await act('#tool_undo');await snap('undo',true)
 await act('#tool_undo');await snap('beforeEdit',true)
 await act('#tool_redo');await snap('redoEdit',true)
 await act('#tool_redo');await snap('redoB',true)
})
