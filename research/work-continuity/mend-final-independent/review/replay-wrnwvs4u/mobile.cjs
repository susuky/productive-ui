const {test,orig,titles,sessions,full}=require('./controls2.cjs');
const s=orig.sessions;
function touch(width){return async({context,page,edit,note,fill,save,drop,close,undo,pair,screen,check,field,hit,button,log,value,details})=>{
 const ctx=await context(width),p=await page(ctx);
 let touches=0;p.on('console',e=>{if(e.text()==='real-touch')touches++});
 await p.evaluate(()=>document.addEventListener('touchstart',e=>{if(e.isTrusted)console.log('real-touch')},{passive:true}));
 const visible=async()=>p.getByRole('dialog').waitFor({state:'visible'}),hidden=async()=>p.getByRole('dialog').waitFor({state:'hidden'});
 const layout=async name=>{
  const info=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,sizes:[...document.querySelectorAll('dialog[open] h2,dialog[open] button,dialog[open] input[type=time]')].filter(el=>el.checkVisibility()).map(el=>{const {x,y,width,height}=el.getBoundingClientRect();return {text:el.textContent||el.value,x,y,width,height}})}));
  log('layout',width,name,info);check('width '+name,info.scroll,width);
 };
 await screen(p,'initial');await edit(p,1);await visible();await screen(p,'editor');await layout('editor');
 await hit(p,p.getByRole('checkbox',{name:/Tom Bennett/}));await fill(p,'Starts','09:41');await fill(p,'Ends','10:54');await screen(p,'time');
 const d={start:'09:41',end:'10:54',station:'東門 '+width,volunteers:['p1','p2'],notes:'工具，"膠帶"\nBox '+width};
 await fill(p,'Workbench',d.station);await fill(p,'Session notes',d.notes);await screen(p,'details');await layout('details');await close(p);await hidden();await screen(p,'draft');
 await pair(p,'unsaved',full(s,[],[['s1',d]]));await edit(p,1);await visible();await screen(p,'resume');await details(p);check('resume.station',await field(p,'Workbench').inputValue(),d.station);
 await save(p);await hidden();const row=sessions([1,d]);await pair(p,'save',full(row,[s]));
 const toggle=button(p,'Notes for Toasters & kettles'),link=button(p,'Edit notes for Toasters & kettles');await hit(p,toggle);await link.waitFor();await screen(p,'expanded');await hit(p,link);await visible();await screen(p,'note');await fill(p,'Handover notes','Discard '+width);await close(p,true);await hidden();await screen(p,'note-draft');if(await link.isVisible())await hit(p,toggle);await pair(p,'note-raw',full(row,[s],[],[['s1','Discard '+width]]));
 if(!await link.isVisible())await hit(p,toggle);await hit(p,link);await visible();await screen(p,'note-resume');await drop(p);await hidden();if(await link.isVisible())await hit(p,toggle);await pair(p,'note-discard',full(row,[s]));
 await edit(p,1);await fill(p,'Workbench','Drop '+width);await drop(p);await hidden();await pair(p,'edit-discard',full(row,[s]));
 await undo(p);await pair(p,'undo',orig);await layout('undo');log('trusted touches',width,touches);
}}
async function keyboard({context,page,edit,note,fill,save,drop,close,undo,pair,screen,check,field,hit,button,log,value,details,txt,focusEditor}){
 const p=await page(await context()),k=p.keyboard;
 async function tabTo(loc,name){
  const trail=[];
  for(let i=0;i<55;i++){
   if(await loc.evaluate(el=>el===document.activeElement)){log('tab path',name,trail);return}
   await k.press('Tab');trail.push(await p.evaluate(()=>{const x=document.activeElement;return x.getAttribute('aria-label')||x.name||x.textContent.trim().slice(0,40)}));
  }log('tab path failed',name,trail);throw Error('Unreachable via Tab '+name)
 }
 const press=async (loc,name)=>{await tabTo(loc,name);await k.press('Enter')};
 await press(focusEditor(p,1),'edit');await p.getByRole('dialog').waitFor();await screen(p,'editor');
 await press(txt(p,'Session details & notes'),'details');await tabTo(field(p,'Workbench'),'workbench');await k.press('Control+a');await k.type('Keyboard 1440');await screen(p,'writing');
 await k.press('Escape');await p.getByRole('dialog').waitFor({state:'hidden'});await screen(p,'escape');
 await press(focusEditor(p,1),'resume');await p.getByRole('dialog').waitFor();
 if(!await field(p,'Workbench').isVisible())await press(txt(p,'Session details & notes'),'details');
 check('resumed',await field(p,'Workbench').inputValue(),'Keyboard 1440');
 await press(button(p,'Save'),'save');await p.getByRole('dialog').waitFor({state:'hidden'});await screen(p,'save-key');
 await pair(p,'saved',full(sessions([1,{station:'Keyboard 1440'}]),[s]));await press(button(p,'Undo last change'),'undo');await pair(p,'undo',orig);
}
test('10-mobile',{phone390:touch(390),phone320:touch(320)})
