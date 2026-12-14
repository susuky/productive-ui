const {suite,screen,A,upstream,site}=require('./lib.cjs');
async function typeAt(u,id,msg=''){
 const {p,box,tap,act}=u;
 await act('#tool_text');const q=await box('#'+id);await tap(q.x+Math.min(6,q.width/2),q.y+q.height*.45);if(msg)await p.keyboard.type(msg)
}
async function ime(u){
 const {p,key,open,act,pick,cdp,box,tap,snap,undo,redo,shot,save}=u;
 const compose=text=>cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length}),commit=text=>cdp.send('Input.insertText',{text});
 const mod=process.env.META?'Meta':'Control';
 await open(A,'plate');await pick('plate');await key('ArrowRight');await snap('initial move');
 await typeAt(u,'rock','Q7Wps');await snap('fast');await key('Home');await key('ArrowRight');await p.keyboard.type('!');await key('End');await key('ArrowLeft');await p.keyboard.type('3');await snap('cursor');await key('End');
 await compose('ㄐㄧㄚ');await snap('pending');await compose('');await snap('cancel');
 await compose('ㄈㄥ');await commit('風');await compose('ㄏㄞˇ');await commit('海');await snap('2 commits');await shot('commits');
 for(const code of ["z","y","z","Shift+z"]){if(code!=="z")await typeAt(u,"rock");await snap("before "+code);await key(mod+"+"+code);await snap("inside "+code)}
 await key('Escape');await snap('canvas');for(const code of ['z','y','z','Shift+z']){await key(mod+'+'+code);await snap('outside '+code)}
 await undo();await snap('toolbar undo');await redo();await snap('toolbar redo');
 await act('#tool_text');let a=await box('#svgcontent');await tap(a.x+129,a.y+116);await p.keyboard.type('L4nT9');await snap('new');
 await key('Home');await compose('ㄙㄢ');await commit('三');await compose('ㄇㄨˋ');await commit('木');await snap('new IME');
 await key(mod+'+z');await snap('new undo');await key(mod+'+y');await snap('new redo');await key('Escape');await save('ime.svg');await shot('saved')
}
async function coords(u){
 const {open,pick,snap,undo,redo,box,drag,key,field,save,shot}=u;
 await open(A,'plate');await u.act('#vane',{position:{x:6,y:10}});await snap('vane0');await key('ArrowRight');await snap('right');await undo();await snap('undo right');await redo();await snap('redo right');
 await u.act('#vane',{position:{x:6,y:10}});let q=await box('#vane');await drag(q.x+6,q.y+q.height*.48,15,11);await snap('drag');await undo();await snap('undo drag');await redo();await snap('redo drag');
 for(const [fieldId,v,k] of [['selected_x','61.25','Tab'],['selected_y','53.5','Enter']]){
 await u.act('#vane',{position:{x:6,y:10}});await field(fieldId,v,k);await snap(fieldId);await undo();await snap('undo '+fieldId);await redo();await snap('redo '+fieldId)}
 await shot('position');await save('coords.svg')
}
async function edit(u,art){
 const {p,open,pick,key,snap,undo,redo,act,save,shot}=u;
 await open(art,'plate');await snap('reopened');
 for(const [id,n] of [['ash','oak'],['ship','lake'],['vane','vane']]){
 await typeAt(u,id);await snap(n+' start');for(const k of ['Home','ArrowRight','End','ArrowLeft'])await key(k);await snap(n+' nav');
 await p.keyboard.type('R');await snap(n+' edit');await key('Escape');await undo();await snap(n+' undo');await redo();await snap(n+' redo');await undo();await snap(n+' reset')
 }
 await u.act('#vane',{position:{x:6,y:10}});await key('ArrowDown');await snap('resume moved');await save('resume.svg');await shot('resumed')
}
suite(async (b,s)=>{
 if(!process.env.MODE||process.env.MODE==='ime')await screen(b,s,ime,process.env.META?'meta':'ime');
 if(!process.env.MODE||process.env.MODE==='coords'){
 const log=await screen(b,s,coords,'coords');let f=log.find(x=>x.label==='download coords.svg');if(f)await screen(b,s,u=>edit(u,f.path),'layout')}
 if(!process.env.MODE||process.env.MODE==='prior'){
 const log=await screen(b,s,async u=>{await u.open(A,'plate');await u.save('prior.svg')},'prior',upstream);
 const f=log.find(x=>x.label==='download prior.svg');if(f)await screen(b,s,u=>edit(u,f.path),'prelayout')
 }
})
