const {suite,screen,A,B}=require('./lib.cjs');
const tones=['#D4447C','#087976','#999125'];
async function dock(u,show=true){if((await u.p.locator('#palette-toggle').getAttribute('aria-expanded')==='true')!==show)await u.act('#palette-toggle')}
const hex=(u,i,v)=>u.p.locator('[aria-label="Hex color '+i+'"]').fill(v);
async function create(u){
 await dock(u);await u.act('#palette-new');await u.p.locator('#palette-name').fill('June Finch');for(let i=0;i<3;i++){if(i)await u.act('#palette-add');await hex(u,i+1,tones[i])}await u.act('#palette-save')
}
async function edit(u,doit){await dock(u);await u.act('#palette-edit');await doit();await u.act('#palette-save')}
async function imp(u,file){await dock(u);const [filechooser]=await Promise.all([u.p.waitForEvent('filechooser'),u.act('#palette-import')]);await filechooser.setFiles(file);await u.settle()}
async function apply(u,col=tones[0],stroke=false){await dock(u);await u.act('#palette-swatches [data-color="'+col+'"]',stroke?{modifiers:['Shift']}:{});}
async function history(u){
 const {open,pick,key,snap,undo,redo,shot,act,p,transfer,save}=u;
 await open(A,'plate');await pick('plate');const init=await snap('start');
 await create(u);await snap('add');await edit(u,async()=>{});await snap('unchanged');const exported=await transfer('june.json','#palette-export');
 await apply(u);await snap('fill');await dock(u,false);await pick('plate');await key('ArrowRight');await snap('move');
 await edit(u,async()=>p.locator('#palette-name').fill('August Gold'));await snap('rename');
 await edit(u,async()=>hex(u,1,'#285AA0'));await snap('recolor');
 await edit(u,async()=>{await act('#palette-add');await hex(u,4,'#AE6314')});await snap('more');
 await edit(u,async()=>act('[aria-label="Move color 1 down"]'));await snap('sort');
 await edit(u,async()=>act('[aria-label="Remove color 3"]'));await snap('remove');
 await act('#palette-edit');await act('#palette-delete');await act('#palette-delete');await snap('delete');
 await imp(u,exported);await snap('import');await shot('import');await apply(u,tones[1]);await snap('fill2');
 await dock(u,false);await open(B,'arch');await snap('open B');await pick('arch');await key('ArrowDown');let end=await snap('moved B');await save('b.svg',false);
 for(let i=end.hist[0]-init.hist[0];i>0;i--){await undo();await snap('undo '+i);if(i===12)await save('undo-open.svg',false)}
 for(let i=1;i<=end.hist[0]-init.hist[0];i++){await redo();await snap('redo '+i)}
 await save('b-redo.svg');await imp(u,exported);await snap('duplicate');await shot('duplicate');u.emit('duplicate message',{html:await p.locator('#palette-error').evaluate(x=>x.outerHTML)});
 await u.p.close();const ed=await require('../replay-support/editor.cjs').openEditorPage(p.context());u.emit('palette persisted',{options:await ed.page.locator('#palette-list').evaluate(x=>[x.value,...[...x.options].map(q=>q.text)])});await ed.page.context().close()
}
async function color(u,method,pal){
 const {act,pick,open,snap,shot,undo,redo,save,transfer}=u;
 await open(A,'plate');await pick('born');await snap('base');
 if(pal)await imp(u,pal);else await create(u);await snap('prepared');
 if(method==='single'){
 await apply(u,tones[1]);await snap('one fill');await shot('fill');await undo();await snap('one undo');await redo();await snap('one redo');await pick('last');await apply(u,tones[2],true);await snap('one stroke');await undo();await snap('stroke undo');await redo();await snap('stroke redo');await shot('stroke');await save('colored.svg');return}
 const shift=method==='shift';if(!shift)await act('#palette-multi');
 for(const [i,id] of ['core','fold','orb','last','fold','born','core','fold','core'].entries()){await pick(id,shift);await snap('toggle '+i+' '+id)}
 await apply(u);await snap('excluded');await shot('excluded');await undo();await snap('undo excluded');await redo();await snap('redo excluded');
 if(!shift&&await u.p.locator('#palette-multi').getAttribute('aria-pressed')==='true')await act('#palette-multi');
 await pick('born');if(!shift)await act('#palette-multi');await pick('core',shift);await pick('fold',shift);await snap('all');await apply(u,tones[1]);await snap('all fill');await shot('all');await undo();await snap('all undo');await redo();await snap('all redo');await save('colored.svg');
}
async function again(u,file){
 await u.open(file,'plate');await u.snap('reopened');await u.shot('reopened');await u.pick('born');await u.key('ArrowRight');await u.snap('resume');await u.save('continued.svg',false)
}
suite(async(b,s)=>{
 let file;
 if(!process.env.ONLY||process.env.ONLY==='history'){const log=await screen(b,s,history,'history');file=log.find(x=>x.label==='download june.json')?.path}
 for(const name of (process.env.ONLY?[process.env.ONLY]:['single','multi','shift'])){
 if(name==='history')continue;const log=await screen(b,s,u=>color(u,name,file),name),f=log.find(x=>x.label==='download colored.svg');if(f)await screen(b,s,u=>again(u,f.path),name+'again')
 }
})
