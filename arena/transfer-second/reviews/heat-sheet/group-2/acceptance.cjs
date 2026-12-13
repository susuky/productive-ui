const {serve,fs,root,p,path,qs,dims,ui,write,shot,settle}=require('./common.cjs');
const {button,use,opener,dialog,enterTime,withdraw,change}=require('./actions.cjs'),{dl,load}=require('./continue.cjs');
const folder=process.argv[2]||'acceptance';
async function run(open,q,mode){
 const prefix=folder+'/'+q+'/'+mode;fs.mkdirSync(path(folder+'/'+q),{recursive:true});const steps={};let pg,step;
 const log=async(s,screen=false)=>{step=s;steps[s]=await ui(pg);write(prefix+'.json',steps);if(screen)await shot(pg,prefix+'-'+s+'.png')};
 const closeDialog=async()=>{if(await dialog(pg).isVisible())await use(pg,button(pg,'Close').first())};
 const download=async(s)=>{step=s;await log(s);steps[s+'File']=await dl(pg,'json',prefix+'-'+s+'.json');await closeDialog();write(prefix+'.json',steps)};
 const undo=async()=>{await use(pg,button(pg,/^Undo/).first())};
 const openEdit=async()=>{if(!await pg.getByRole('textbox',{name:/Seed time/}).isVisible())await use(pg,opener(q,'S001','time'))};
 const importFile=async(f)=>{await load(pg,path(f));await use(pg,'Import meet');await settle(pg)};
 try{
  pg=await open(q,dims[0]);
  if(mode==='intake'){
   await log('fresh');await use(pg,/^Entries/);await log('entries',true);await closeDialog();await download('original');
   for(const name of ['entries.csv','meet.json']){step=name;await load(pg,p.join(root,'original',name));await log(name,true);console.log(q,name,steps[name].split('\n').filter(x=>/error|choose|valid|\.json|unchanged|could not|format/i.test(x)).slice(-3));await closeDialog()}
   await download('after');
  }else if(mode==='edit'){
   await log('initial');await use(pg,/100 m Freestyle/);await log('e100',true);await use(pg,/50 m Freestyle/);
   step='time';await enterTime(pg,q);await download('time');step='scratch';await withdraw(pg,q);await download('scratch');step='undo-scratch';await undo();await download('undo-scratch');await withdraw(pg,q);step='swap';await change(pg,q);await download('swap');step='undo-swap';await undo();await download('undo-swap');await change(pg,q);step='reseed';await use(pg,/^Reseed/);await log('reseed-confirm',true);await use(pg,dialog(pg).getByRole('button',{name:/^Reseed/}));await log('reseeded',true);await download('reseed');
  }else if(mode==='draft'){
   step='load-state';await importFile('continue/'+q+'-meet.json');await log('received');await use(pg,/100 m Freestyle/);await openEdit();const box=pg.getByRole('textbox',{name:/Seed time/});await box.focus();await pg.keyboard.press('Control+a');await pg.keyboard.type('01:11.72');await log('uncommitted',true);
   const ctx=pg.context();await pg.close();pg=await open(q,dims[0],ctx);await log('reopened',true);
   await openEdit();await log('resumed',true);steps.resumedTime=await pg.getByRole('textbox',{name:/Seed time/}).inputValue();await closeDialog();await download('draft');await ctx.close();
   pg=await open(q,dims[0]);await log('clean');step='draft-import';await importFile(prefix+'-draft.json');await log('received-draft',true);await openEdit();steps.transferredTime=await pg.getByRole('textbox',{name:/Seed time/}).inputValue();await log('transferred',true);await use(pg,'Save time');await download('continued');await undo();await download('undone');console.log(q,'times',steps.resumedTime,steps.transferredTime);
   step='recover';await importFile(folder+'/'+q+'/intake-original.json');await log('recover',true);await download('restored');
  }
  console.log(q,mode,'done');
 }catch(e){console.log(q,mode,step,String(e).slice(0,275));steps.failure={step,error:e.message};if(pg&&!pg.isClosed())await log('failure',true);else write(prefix+'.json',steps)}
 finally{if(pg&&!pg.isClosed())await pg.context().close()}
}
serve(async open=>{for(const q of qs){if(process.argv[3]&&!process.argv[3].includes(q))continue;let ms=['intake','edit','draft'].filter(m=>!process.argv[4]||process.argv[4].includes(m));await Promise.all([ms.includes("edit")&&run(open,q,"edit"),(async()=>{for(const mode of ms.filter(m=>m!=="edit"))await run(open,q,mode)})()])}})
