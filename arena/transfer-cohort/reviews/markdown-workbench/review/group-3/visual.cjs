const {start,save,input,shot,buttons}=require('./common.cjs');
const {button,mobile,press,hit,load,nav,note,add}=require('./ui.cjs');
const mark='Evening route';
start(async({open,entries,viewports,version})=>{
 const history={browser:version,started:new Date().toISOString(),input:'original/handout.md',modified:'Jump to second Notes and add Evening route. Reopen navigation on touch devices.',observations:[]};
 save('input/handout.md',input);
 for(const {entry,alias} of entries.filter(e=>!process.env.ONLY_ALIAS||e.alias===process.env.ONLY_ALIAS))for(const wh of viewports){
 const p=await open(entry,wh);
 const base='visual/'+alias+'/'+wh.join('x')+'-';
 const log={alias,viewport:wh,method:mobile(p)?'touch':'focus + Enter',screens:[]};history.observations.push(log);
 const capture=async state=>log.screens.push(await shot(p,base+state+'.png'));
 try{
 await load(p); await capture('initial');await nav(p);
 log.notes=await p.getByRole('button',{name:/\bNotes\b/}).filter({hasNotText:/Field notes/i}).allTextContents();
 if(mobile(p))await capture('chapters');
 await press(p,note(p,1));await p.waitForTimeout(210);
 log.closedOnJump=!(await note(p,1).isVisible());
 await add(p);
 const dlg=p.getByRole('dialog',{name:'Add bookmark'}), name=dlg.getByRole('textbox');
 log.suggested=await name.inputValue();
 await name.fill(mark);
 if(mobile(p))await press(p,dlg.getByRole('button',{name:'Add bookmark'}));
 else await p.keyboard.press('Enter');
 await p.waitForTimeout(420);
 if(mobile(p))await capture('editor');
 await nav(p);await capture('modified');
 log.bookmark=(await buttons(p)).filter(b=>b.includes(mark));
 if(mobile(p))await hit(p,/^Close navigator/);
 await hit(p,/^Read/);await capture('read');
 log.reader=(await buttons(p)).filter(b=>b.includes('Return')||b.includes('Edit')||b.includes('Read'));
 const edit=p.getByRole('button',{name:/^Edit|^Exit reading|^Back to edit|^Return to editor|^Read/}).first();
 if(await edit.isVisible()){await press(p,edit);await capture('return')}
 console.log(alias,wh,log.suggested,log.bookmark[0],log.reader)
 }catch(err){log.error=String(err);log.controls=await buttons(p);await capture('interrupted');console.log(alias,wh,log.error)}
 finally{save('visual/observations.json',history);await p.context().close()}
 }
 history.finished=new Date().toISOString();save('visual/observations.json',history);
}).catch(e=>{console.error(e);process.exitCode=1})
