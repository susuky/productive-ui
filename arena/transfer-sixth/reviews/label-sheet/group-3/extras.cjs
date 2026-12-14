const {main,ROOT,path,fs}=require('./lib.cjs')
const {typeText}=require('./core.cjs')
main(process.argv[2]||'extra',async t=>{
 const {open,upload,download,hit,press,inspect,edit,q,rec,act,mobile,alias,setSite}=t
 const file=path.join(ROOT,'judging/label-project.json')
 const snap=async name=>{await inspect(name,true);return download('#export',name+'.json')}
 const auto=({Y17:'#resolve',Y11:'#place'})[alias]||'#clear'
 await open();await upload(file)
 await hit('#status');await inspect('next-issue',true)
 await t.choose('2027-05-10')
 await hit(auto);await snap('auto-move')
 await hit('#undo');await snap('auto-undo')
 await t.choose('Guide');await inspect('guide',true);await hit(auto);await snap('auto-edge');await hit('#undo');await snap('edge-undo')
 await t.choose('Stage');await hit(auto);await snap('auto-rotate');await hit('#undo');await snap('rotate-undo')
 await edit('width','');await inspect('blank-width',true)
 await edit('height',0);await inspect('zero-height',true)
 await typeText(t,'');await snap('empty-text');await hit('#undo');await snap('empty-undo')
 await open()
 await edit('x',14);await edit('y',17)
 await snap('before-undo');await hit('#undo');await snap('undo')
 rec.redoButton=await q('#redo').isVisible()
 if(mobile){
   if(rec.redoButton){await hit('#redo');await snap('redo')}
   else {await hit('summary');await inspect('project-menu',true);await hit('summary');await edit('y',17);await snap('manual-redo')}
 }else {
   await press('Control+Shift+z');await snap('redo')
   if(rec.redoButton){await hit('#undo');await hit('#redo');await snap('redo-button')}
 }
 await open();await upload(file);await t.choose('Stage');await hit('#save')
 await edit('x',62.5);await t.page('Back');await inspect('unsaved',true)
 act(['reload-without-saving',t.p.url()]);await t.p.reload();await q('#pages button').first().waitFor()
 await snap('unsaved-reopen')
 if(!mobile){
   setSite(path.join(ROOT,'original/product'));await open()
   await edit('x',14);await edit('y',17);await hit('#undo');await inspect('original-undo',true)
   await press('Control+Shift+z');await snap('original-redo')
 }
})
