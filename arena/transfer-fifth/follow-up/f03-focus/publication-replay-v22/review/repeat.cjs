suite(async()=>{
 for(let [id,beg,len,repl] of [['swell',7,2,'WW'],['shell',2,2,'mm'],['mast2',4,3,'eas']]){
 await check(id,async()=>{
 const s=(label,ph=false)=>snap(id+'-'+label,ph)
 await boot(W);await open();await events();await startText(id);await key('Home');await repeat('ArrowRight',beg+len);await repeat('Shift+ArrowLeft',len);await s('pre')
 await commit(repl);await s('same',true);await type('n');await s('add');await z();await s('undoAdd',true)
 await key('Backspace');await s('backspace');await z();await s('backUndo');await zy();await s('backRedo');await z()
 await keys('Home','ArrowRight','Delete');await s('del');await z();await s('delUndo');await y();await s('delRedo');await type('x');await s('next')
 })
 }
})
