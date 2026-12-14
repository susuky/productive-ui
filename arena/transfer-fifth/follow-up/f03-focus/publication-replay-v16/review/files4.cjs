const {suite,screen,A,B}=require('./lib.cjs')
async function docs(u){
 const {p,open,act,undo,redo,pick,key,snap,shot}=u;
 const save=async (name,as=true)=>{
 const id=as?'#tool_save_as':'#tool_save';
 await act('#main_button');await shot('menu-'+name);
 if(!await p.locator(id).isVisible()){u.emit('toggle '+name,{});await act('#main_button')}
 await u.transfer(name,id)
 };
 await snap('blank');await open(A,'plate');await snap('A');await save('a-save.svg',false);await save('a-as.svg');await undo();await snap('blank undo');await save('blank.svg',false);await redo();await snap('A redo');await save('a-redo.svg');
 await act("#main_button");await shot("cancel-menu");if(!await p.locator("#tool_open").isVisible())await act("#main_button");const [ch]=await Promise.all([p.waitForEvent("filechooser"),act("#tool_open")]);await ch.setFiles([]);await u.settle();await snap('cancel A');
 await pick('plate');await key('ArrowDown');await snap('edited A');await open(B,'arch');await snap('B');await save('b-save.svg',false);await save('b-as.svg');await undo();await snap('A undo');await save('a-undo.svg',false);await save('a-undoas.svg');await redo();await snap('B redo');await save('b-redo.svg',false);await save('b-redoas.svg');await shot('B')
}
async function focus(u){
 const {p,open,act,key,pick,snap,undo,redo,save,field,shot}=u;
 await open(A,'plate');await pick('plate');await snap('initial');
 await field('elem_id','fold','Tab');await snap('duplicate');
 await field('elem_id','cobalt','Enter');await snap('ID');await undo();await snap('undo ID');await redo();await snap('redo ID');
 await pick('fold');await key('ArrowLeft');await snap('other move');await field('elem_class','westPort','Tab');await snap('class');await undo();await snap('undo class');await redo();await snap('redo class');
 await pick('cobalt');await key('ArrowRight');await snap('back move');await field('selected_x','16.75','Tab');await snap('coord');await pick('fold');await key('ArrowDown');await snap('coord exit');await field('elem_id','foldTwo','Tab');await snap('rename');await pick('cobalt');await key('ArrowRight');await snap('again move');await field('elem_class','velvet','Enter');await snap('again type');
 await pick('foldTwo');await key('ArrowRight');await snap('last move');await field('selected_y','9.625','Enter');await snap('last type');await pick('cobalt');await key('ArrowLeft');await snap('after coord enter');await save('focus.svg');await shot('focus')
}
async function tools(u){
 const {p,open,key,pick,snap,act,drag,mobile,shot,undo,redo,field,box,emit}=u;await open(A,'plate');await pick('plate');await key('ArrowRight');await key('ArrowDown');await key('ArrowRight');await snap('start');
 if(mobile){let b=await box('#tool_redo');let before=await p.locator('#tools_top').evaluate(x=>x.scrollLeft);await drag(b.x+12,b.y+10,-72,0);await u.settle();const after=await p.locator('#tools_top').evaluate(x=>x.scrollLeft);await snap('swipe',{before,after});await shot('swipe')}
 await undo();await snap('pointer undo');await redo();await snap('pointer redo');await pick('plate');await key('ArrowLeft');await snap('pointer move');
 for(let id of ['tool_undo','tool_redo']){
 const route=[];for(let i=0;i<80;i++){await key('Tab');let x=await p.evaluate(()=>document.activeElement.id||document.activeElement.tagName);route.push(x);if(x===id)break}
 emit('route '+id,{route});if(route.at(-1)!==id)break;
 await snap('at '+id);await key('Enter');await snap('enter '+id);await key('Space');await snap('space '+id);await shot(id)
 }
 await key('Escape');await snap('escape');await pick('plate');await key('ArrowRight');await snap('move')
}
async function shape(u){
 const {p,open,key,pick,snap,act,drag,shot,undo,redo,field,box,emit,save}=u;await open(A,'plate');await pick('plate');await field('angle','28.5','Enter');await snap('rotate');await undo();await snap('rotate undo');await redo();await snap('rotate redo');await save('rotate.svg');
 await pick('core');await key('ArrowRight');await snap('group move');await undo();await snap('group undo');await redo();await snap('group redo');
 const b=await box('#svgcontent');await act('#tool_line');await drag(b.x+130,b.y+102,45,18);await snap('line');await act('#tools_rect');await drag(b.x+49,b.y+86,23,29);await snap('rect');await shot('draw');await save('shapes.svg');
 await act('#tool_layerView');await u.settle();await shot('layer');emit('layer ui',{controls:await p.evaluate(()=>[...document.querySelectorAll('[id*="layer"],[title*="ayer"]')].filter(x=>x.getBoundingClientRect().width).map(x=>[x.id,x.innerText?.slice(0,160),x.tagName,x.title]))})
}
suite(async(b,s)=>{for (const [label,fn] of Object.entries({docs,focus,tools,shape})){
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(label))continue;
 const log=await screen(b,s,fn,label);
 const fname={docs:'b-redoas.svg',focus:'focus.svg',shape:'shapes.svg'}[label];if(!fname)continue;const file=log.find(x=>x.label==='download '+fname);
 if(file)await screen(b,s,async u=>{const id={docs:'arch',focus:'cobalt',shape:'plate'}[label];await u.open(file.path,id);await u.snap('reopen');await u.pick(id);await u.key('ArrowDown');await u.snap('move');await u.save('resumed.svg')},label+'again')
}})
