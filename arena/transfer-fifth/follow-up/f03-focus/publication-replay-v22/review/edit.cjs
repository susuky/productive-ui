suite(async()=>{
for(let id of ['shell','swell','mast2']){
await check(id,async()=>{
 await boot(W);await open();await events();await startText(id,1)
 const log=async(s,b=false)=>snap(id+'-'+s,b)
 await log('entry',true);await key('Home');await repeat('ArrowRight',id==='swell'?7:3);await log('cursor',true)
 await repeat('Shift+ArrowRight',2);await log('forward',true)
 await type('T');await log('replace');await z();await log('undoReplace',true);await y();await log('redoReplace');await type('mk');await log('rapid')
 await z();await log('undoK');await zy();await log('redoK');await type('7');await log('continue')
 await key('End');await repeat('Shift+ArrowLeft',id==='swell'?7:3);await log('backward',true)
 await compose('ㄒ');await compose('ㄒㄧ');await log('ime');await compose('');await log('cancel',true);await type('R');await log('afterCancel')
 await z();await log('undoR');await compose('ㄔ');await commit('潮');await log('commit');await compose('ㄊ');await commit('汀');await log('commit2',true)
 await z();await log('undo2');await z();await log('undo1');await zy();await log('redo1');await y();await log('redo2');await type('V');await log('afterRedo')
 await key('Home');await repeat('ArrowRight',2);await repeat('Shift+ArrowRight',2);await log('cutBefore');await key('Control+x');await log('cut');await z();await log('cutUndo');await y();await log('cutRedo');await key('Control+v');await log('paste');await z();await log('pasteUndo');await type('b');await log('branch');await y();await log('noRedo')
 await key('Escape');await log('leave');let fn=await save(id+'-saved');await reopen(fn);await log('reopen',true);await startText(({swell:'wave',mast2:'pier'})[id]||id,0);await key('Home');await key('End');await keys('ArrowLeft','ArrowRight');await log('nav');await type('o');await log('editAgain');await undo();await log('toolUndo');await redo();await log('toolRedo');await save(id+'-again','save')
})
}
})
