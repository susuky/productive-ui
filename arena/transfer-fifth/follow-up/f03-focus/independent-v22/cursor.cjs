suite(async()=>{
for(const [id,dir,steps,len] of [['swell','forward',3,5],['mast2','backward',6,4],['shell','backward',4,2],['net','forward',1,2]]){
 await check(id,async()=>{
 const keep=(s,photo=false)=>snap(id+'-'+s,photo)
 await boot(W);await open();await events();await startText(id,1)
 await key('Home');await repeat('ArrowRight',steps);await repeat(dir==='forward'?'Shift+ArrowRight':'Shift+ArrowLeft',len)
 await keep('before',true);await compose('ㄈ');await compose('ㄈㄥ');await keep('ime');await compose('');await keep('cancel',true)
 await type('j');await keep('next',true);await z();await keep('undo',true)
 await compose('ㄧ');await commit('銀');await keep('commit');await z();await keep('commitUndo');await y();await keep('commitRedo')
 await z();await keep('reset');await compose('ㄨ');await compose('');await keep('cancel2');await compose('ㄈ');await commit('風');await keep('new');await z();await keep('restore');await key('ArrowRight');await keep('afterNav',true);await type('V');await keep('afterNavEdit',true);await z();await keep('restored')
 })
}
await check('external',async()=>{
 await boot(W);await open();await shape('barge');await key('ArrowRight');await snap('moved')
 await startText('shell');await key('Home');await repeat('ArrowRight',3);await repeat('Shift+ArrowRight',2);await snap('beforeExternal')
 await z();await snap('externalUndo',true);await y();await snap('externalRedo',true);await type('L');await snap('externalNext')
 await key('Escape');await act('#palette-toggle');await act('#palette-new');await edit('#palette-name','Tides');await act('#palette-save');await act('#palette-toggle')
 await startText('swell');await key('End');await repeat('Shift+ArrowLeft',3);await snap('beforePal')
 await z();await snap('palUndo',true);await zy();await snap('palRedo',true);await type('L');await snap('palNext')
})
await check('history',async()=>{
 await boot(W);await open();await events();await startText('shell',1);await key('Home');await repeat('ArrowRight',2)
 await type('m');await snap('repeat');await undo();await snap('undoTool');await startText('shell',0);await y();await snap('reentryRedo');await type('q');await snap('reentryType')
 for(let [n,k] of ['Meta+z','Meta+y','Meta+z','Meta+Shift+z'].entries()){await key(k);await snap('meta'+n)}
 await act('#tool_select');await snap('canvas')
 for(let [n,k] of ['Control+z','Control+y','Control+z','Control+Shift+z','Meta+z','Meta+y','Meta+z','Meta+Shift+z'].entries()){await key(k);await snap('canvas'+n)}
})
})
