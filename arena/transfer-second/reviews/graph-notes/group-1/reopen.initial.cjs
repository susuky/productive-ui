const {fs,path,aliases,sizes,dot,design,access,wait,snap,dump,boot}=require('./common.cjs');
const {ui}=require('./interactions.cjs');
const dir=process.argv[2]||'first';
boot(async open=>{for(let alias of aliases){
 const folder=dir+'/work/'+alias, f=folder+'/'+fs.readdirSync(folder).find(s=>s.startsWith('07-')&&s.endsWith('.json'));
 const x=await open(alias,sizes[0]),u=ui(x);
 try{
  await u.receive(f);await x.photo(folder+'/17-from-file');console.log(alias,'opened file',await u.summary());
  await u.note().focus();await x.p.keyboard.press('Control+End');await x.p.keyboard.insertText(' [edit]');await wait(800);await x.photo(folder+'/18-before-undo');
  await x.p.keyboard.press('Control+z');await wait(800);await x.photo(folder+'/19-note-undo');console.log(alias,'undo',await u.summary());
  await u.choose('review_design');await x.photo(folder+'/20-verify-design');
  for(let i=0;i<2;i++){
   await x.act(u.btn(/^Print queue(?![ ·,]+(?:Design[ ·,]+)?print_queue$)/).last());await wait(380);await x.photo(folder+'/21-print-'+i);
   const choices=u.btn(/^Copy review/);await x.act(choices.last());await wait(380);await x.photo(folder+'/22-back-'+i)
  }
  console.log(alias,'back',await u.summary());
 }catch(e){console.log('ERROR',alias,String(e).slice(0,550));await x.photo(folder+'/reopen-error')}
 await x.ctx.close()
}})
