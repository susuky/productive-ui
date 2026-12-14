const {execute,inspect,event,shot,button,act,dir,path,download,field,save,restore,info}=require('./workflow.cjs');
execute('reimport-run',async({open})=>{
 for(const ext of ['vtt','srt']){
 const p=await open();
 await act(p,'Files');const [c]=await Promise.all([p.waitForEvent('filechooser'),act(p,'Import WebVTT or SRT')]);await c.setFiles(path.join(dir,'desktop2.'+ext));await p.waitForTimeout(350);
 const name='reimport-'+ext;
 save(name+'-ui.txt',await p.locator('body').ariaSnapshot());await shot(p,name+'-first');
 if(!await field(p,'Start').isVisible()){await inspect(p,name+'-prompt');continue}
 await act(p,'Next cue');await p.waitForTimeout(180);await shot(p,name+'-second');
 event('sign',{ext,start:await field(p,'Start').inputValue(),end:await field(p,'End').inputValue(),text:await field(p,'Caption text').inputValue()});
 await act(p,'Next cue');await p.waitForTimeout(180);
 event('emphasis',{ext,start:await field(p,'Start').inputValue(),end:await field(p,'End').inputValue(),text:await field(p,'Caption text').inputValue()});
 await download(p,'vtt',name);await download(p,'srt',name);await download(p,'json',name)
 }
 const p=await open();await restore(p);await info(p,'untouched-old');await download(p,'json','untouched');await download(p,'vtt','untouched');
 const q=await open();await restore(q,path.join(dir,'untouched.json'));await info(q,'untouched-reopened');await act(q,/^Undo/);await info(q,'untouched-undo');await download(q,'vtt','untouched-undo')
})
