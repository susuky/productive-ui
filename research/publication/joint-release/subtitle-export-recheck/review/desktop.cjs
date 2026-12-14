const {execute,restore,inspect,video,event,shot,button,act,dir,path,input,example,info,download,inputText,field,reopen}=require('./workflow.cjs');
execute('desktop',async({open})=>{
 const p=await open();await restore(p);await info(p,'desktop-old',true);
 await act(p,'Keyboard shortcuts');console.log(await p.getByRole('dialog').ariaSnapshot());await shot(p,'desktop-shortcuts');await p.keyboard.press('Escape');
 await act(p,/^Undo/);await info(p,'desktop-inherited-undo',true);
 await act(p,'+100 ms move later');await info(p,'desktop-reapply');
 await inputText(p,'Start','00:03.250','Enter');await info(p,'desktop-field',true);
 await act(p,/^Undo/);await info(p,'desktop-field-undo');
 await inputText(p,'Caption text',example);await info(p,'desktop-text',true);
 await act(p,/^Undo/);await info(p,'desktop-text-undo');
 await inputText(p,'Caption text',example);await info(p,'desktop-edited');
 await download(p,'vtt','desktop');await download(p,'srt','desktop');let file=await download(p,'json','desktop');await info(p,'desktop-saved');
 await reopen(p,'desktop-reopen');
 const newP=await open();await restore(newP,file);await info(newP,'fresh-restore',true);
 await act(newP,'+100 ms move later');await info(newP,'fresh-continued',true);await download(newP,'vtt','fresh-continued');await download(newP,'srt','fresh-continued');await download(newP,'json','fresh-continued');
 await act(newP,/^Undo/);await info(newP,'fresh-undo-new');await act(newP,/^Undo/);await info(newP,'fresh-undo-text');await act(newP,/^Undo/);await info(newP,'fresh-undo-time');
})
