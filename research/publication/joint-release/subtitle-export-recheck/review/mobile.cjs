const {execute,restore,inspect,video,event,shot,button,act,dir,path,input,example,info,download,inputText,field,reopen,observeTouch}=require('./workflow.cjs');
const n=+process.argv[2],h=n===320?480:640,L='mobile'+n;
execute(L+'-run',async({open})=>{
 const p=await open(n,h);await observeTouch(p);await restore(p);await info(p,L+'-old',true);
 await act(p,/^Undo/);await info(p,L+'-inherited-undo',true);
 await act(p,'+100 ms move later');await info(p,L+'-reapply');
 await act(p,'+100 ms move later');await info(p,L+'-touch',true);await download(p,'vtt',L+'-touch');await act(p,/^Undo/);await info(p,L+'-touch-undo');
 await act(p,'Next cue');await info(p,L+'-next',true);await act(p,'Previous cue');await info(p,L+'-prev');
 await act(p,'Play');await p.waitForTimeout(450);await info(p,L+'-playing',true);await act(p,'Pause');
 await inputText(p,'End','00:05.400','Enter');await info(p,L+'-field',true);
 await act(p,/^Undo/);await info(p,L+'-field-undo');
 await inputText(p,'Caption text',example);await info(p,L+'-text',true);
 await act(p,/^Undo/);await info(p,L+'-text-undo');
 await inputText(p,'Caption text',example);await info(p,L+'-edited');
 await download(p,'vtt',L);await download(p,'srt',L);let file=await download(p,'json',L);await info(p,L+'-saved');
 await reopen(p,L+'-reopen');
 const newP=await open(n,h);await observeTouch(newP);await restore(newP,file);await info(newP,L+'-fresh-restore',true);
 await act(newP,'+100 ms move later');await info(newP,L+'-fresh-continued',true);await download(newP,'vtt',L+'-fresh-continued');
 await act(newP,/^Undo/);await info(newP,L+'-fresh-undo-new');await act(newP,/^Undo/);await info(newP,L+'-fresh-undo-text');await act(newP,/^Undo/);await info(newP,L+'-fresh-undo-time');
})
