const fs=require('node:fs'),{out,fixture,main,vps,aliases,file}=require('./common.cjs');
const input=JSON.parse(fs.readFileSync(fixture)),edits={Trigger:'Door closes — after 2 beats',Action:'Side light to 47%',Note:'Après la porte, wait.\n再等兩拍。'};
const rids=process.argv.slice(2),read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const aliasList=aliases.filter(a=>!rids.length||rids.includes(a));
async function journey(session,a,vp,index){
 const dir=out+'/core/'+a+'/'+vp.join('x'),log=[],start=new Date().toISOString(),report={start,alias:a,contexts:[],steps:[],log,controls:[]};
 let s,u,k,step;
 const bind=async label=>{
  s=await session(a,vp,dir,label,log);
  report.contexts.push(await s.meta());
  const originalTap=s.tap;
  s.tap=async(loc,title)=>{
   const l=typeof loc==='string'||loc instanceof RegExp?s.btn(loc):loc;
   let bounds=await l.boundingBox({timeout:1600}).catch(()=>null);
   let c={action:log.length,stage:k,box:bounds?Object.fromEntries(Object.entries(bounds).map(([k,v])=>[k,Math.round(v)])):null};
   let titleText=title||await l.innerText({timeout:600}).then(t=>t.trim().slice(0,60)).catch(()=>'');c.text=titleText;
   report.controls.push(c);await originalTap(loc,title)
  };
  u=require('./'+a+'.cjs')(s)
 };
 const flush=()=>file(dir+'/observed.json',report);
 const stage=i=>{if(step)step.lastAction=log.length;flush();k='CQ'+String(i).padStart(2,'0');step={id:k,firstAction:log.length,states:[],downloads:[],screens:[]};report.steps.push(step)};
 const capture=async(name,ms=180)=>{await s.shot(name,ms);step.screens.push(name+'.png')};
 const view=async (label,full=false)=>{
  const content=(await s.body()).replace(/\s+/g,' ').trim();
  let state={label,actionCount:log.length,content:full?content:content.slice(0,420),viewport:await s.meta()};step.states.push(state);return state;
 };
 const reopen=async()=>{await s.wait(700);await s.p.close();log.push('close tab');await s.open();log.push('open tab same origin');report.contexts.push({...await s.meta(),reopen:true})};
 const undo=()=>s.tap(/^Undo\b/);
 const download=async(name,type='json')=>{
  const path=await u.download(type,name+'.'+type),record={name:name+'.'+type,actionCount:log.length};
  step.downloads.push(record);
  if(type==='json') {try{const data=read(path);Object.assign(record,{next:data.nextCueId,called:data.calledCueIds,count:data.cues.length,lastHistory:data.history?.at(-1)?.type})}catch(e){record.error=e.message}}
  return path
 };
 const rowTexts=()=>s.p.getByRole(a==='Y26'?'article':'listitem').allInnerTexts();
 const sheetEdit=async id=>{
  if(a!=='Y25')return u.editor(id);
  await u.sheet();let c=input.cues.find(x=>x.id===id);
  await s.tap(s.role('list','Running order').getByRole('button',{name:'Edit '+c.department+' '+c.number,exact:true}))
 };
 const inspect=async(id,shot=false)=>{
  await sheetEdit(id);let dialog=s.p.getByRole('dialog');let control={caption:(await dialog.innerText()).split(/trigger/i)[0].trim().replace(/\s+/g,' ')};
  for(const name of ['Trigger','Action','Note'])control[name.toLowerCase()]=await s.role('textbox',name).inputValue();
  if(shot)await capture(shot);
  await s.tap('Cancel');return control;
 };
 const filter=async(query)=>{let search=s.role('searchbox','Search cues');await s.put(search,query);await s.wait(360);step.search=await search.inputValue();step.rows=await rowTexts();await view('filter '+query)};
 const receiver=async path=>{await s.close();log.push('fresh receiving context');await bind('receiver');await view('clean receiver');await u.importFile(path);await s.wait(460);await view('received')};
 try{
  await bind('source');
  if(index>0){
   stage(10+index);
   await u.importFile(fixture);await view('S0');await u.go();await view('call 1');await u.go();await view('call 2');
   await undo();await view('undo call 2');
   await u.edit('C-006',{Trigger:edits.Trigger});await u.next6();await view('corrected and selected');await capture('selected',450);
   await u.go();await view('GO 6');
   const hand=await download('transfer');await receiver(hand);await u.go();await view('GO 7');await capture('continued',2900);await download('continued');
  }else{
   stage(1);
   await u.importFile(fixture);await view('S0');step.rows=await rowTexts();step.editors=[];
   for(const cue of input.cues)step.editors.push(await inspect(cue.id,cue.id==='C-018'?'identity-018':false));
   await download('S0');
   stage(2);await u.go();await view('GO 1');await u.go();await view('GO 2');await download('two-calls');await undo();await view('undo 2');await download('undo-second');await u.go();await view('GO 2 again');await download('S2');
   stage(3);await filter('knock');step.inspected=await inspect('C-017');await s.put(s.role('searchbox','Search cues'),'');await s.wait(380);step.restoredRows=await rowTexts();await view('unfiltered');await download('after-search');
   stage(4);await u.edit('C-006',edits);step.inspected=await inspect('C-006','edited');await download('edited');
   stage(5);await u.move8();await view('move C-008');await download('moved');
   stage(6);await u.next6();await view('selected C-006');await capture('before-call',700);await download('selected');await u.go();await view('GO 6');await download('H-before-close');
   stage(7);await reopen();await view('reopened H');await download('H-reopened');await undo();await view('undo call 6');await download('reopened-undo');await u.go();await view('GO 6 again');await download('H-restored');
   stage(8);await filter('knock');await capture('filtered-H',650);const hand=await download('H');step.afterDownloadRows=await rowTexts();
   stage(9);step.search=await s.role('searchbox','Search cues').inputValue();step.rows=await rowTexts();await download('sheet','csv');
   stage(10);await receiver(hand);await download('received');await undo();await view('receiver undo');await download('receiver-undo');
   await s.tap(s.p.getByRole('heading',{level:1}));let button=s.btn(/^GO\b/);
   step.visibleGO=await button.innerText();let key=/Space/i.test(step.visibleGO)?'Space':/\bG\b/i.test(step.visibleGO)?'g':null;
   if(!key)throw Error('Inspect calling shortcut visually: '+step.visibleGO);
   step.shortcut=key;await s.key(key);await view('shortcut one');await s.key(key);await view('shortcut two');await download('after-shortcuts');
   await sheetEdit('C-009');const field=s.role('textbox','Note');await s.tap(field);await s.key('Home');for(let i=0;i<5;i++)await s.key('ArrowRight');step.noteBefore=await field.inputValue();step.focused=await field.evaluate(el=>el===document.activeElement);
   await s.key('Space');step.noteAfterSpace=await field.inputValue();await view('typed space');await s.key(key);step.noteAfterShortcut=await field.inputValue();await view('typed calling key');await capture('note-typing');
   await s.tap('Save changes');await view('save note');await download('continued');await reopen();await view('reopen continued work');await capture('continued-reopened');await download('continued-reopened');step.inspected=await inspect('C-009');
  }
  step.complete=true;
 }catch(e){
  report.interruption={stage:k,reason:e.message.slice(0,1100),where:e.stack.split('\n').filter(w=>w.includes('.cjs:')).slice(0,4)};
  if(step&&s&&!s.p.isClosed()){await capture('first-blocked',500);await view('blocked');report.interruption.ui=(await s.aria()).slice(-1350)}
  console.log(a,vp[0],k,JSON.stringify(report.interruption));
 }finally{
  if(step)step.lastAction=log.length;report.end=new Date().toISOString();flush();await s?.close();
  console.log(a,vp[0],report.steps.map(t=>t.id+'='+t.downloads.map(d=>d.name+' '+d.next+' '+d.called).join(' / ')).join('\n'),report.steps.find(t=>t.id==='CQ10')?.noteAfterShortcut);
 }
}
main(async session=>{for(const a of aliasList){await Promise.all(vps.map((v,i)=>!process.env.WIDTH||process.env.WIDTH==v[0]?journey(session,a,v,i):null))}})

