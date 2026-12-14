const {execute,restore,inspect,video,event,shot,button,act,dir,path,input,example,info,download,inputText,field,reopen}=require('./workflow.cjs');
execute('desktop2-run',async({open})=>{
 const p=await open();await restore(p);await info(p,'desktop2-old',true);
 await act(p,'Keyboard shortcuts');console.log(await p.getByRole('dialog').ariaSnapshot());await shot(p,'desktop2-shortcuts');await p.keyboard.press('Escape');
 await act(p,/^Undo/);await info(p,'desktop2-inherited-undo',true);
 await act(p,'+100 ms move later');await info(p,'desktop2-reapply');
 for(const key of [']','Control+z','k','k']){event('shortcut',key);await p.keyboard.press(key);if(key==='k')await p.waitForTimeout(270);await info(p,'desktop2-key-'+Date.now())}
 await inputText(p,'Start','00:03.250','Enter');await info(p,'desktop2-field',true);
 await act(p,/^Undo/);await info(p,'desktop2-field-undo');
 await inputText(p,'Caption text',example);await info(p,'desktop2-text',true);
 await act(p,/^Undo/);await info(p,'desktop2-text-undo');
 await inputText(p,'Caption text',example);await info(p,'desktop2-edited');
 await download(p,'vtt','desktop2');await download(p,'srt','desktop2');let file=await download(p,'json','desktop2');await info(p,'desktop2-saved');
 await reopen(p,'desktop2-reopen');
 const newP=await open();await restore(newP,file);await info(newP,'fresh2-restore',true);
 await act(newP,'+100 ms move later');await info(newP,'fresh2-continued',true);await download(newP,'vtt','fresh2-continued');await download(newP,'srt','fresh2-continued');await download(newP,'json','fresh2-continued');
 await act(newP,/^Undo/);await info(newP,'fresh2-undo-new');await act(newP,/^Undo/);await info(newP,'fresh2-undo-text');await act(newP,/^Undo/);await info(newP,'fresh2-undo-time');
})
