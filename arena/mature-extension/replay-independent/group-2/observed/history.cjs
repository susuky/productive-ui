const {main,fresh,aliases,V,write,json,fs,D,F,path}=require('./base.cjs');
const {panel,load,inspect,compare}=require('./matched.cjs');
const {closePanel,format,exportWork,inputName,utf}=require('./resume.cjs');
const title=draft=>draft.split('\n')[0].slice(2);
async function edit(s,text,phase){
 const p=s.p;
 await closePanel(s);
 await p.mouse.click(119,103);await s.wait(80);await s.key('Control+a');await p.keyboard.insertText(text);await s.wait(270);
 s.log('first-editor-input',{phase,wanted:text,visible:await s.text(),focus:await s.desc()});await inspect(s,'edit-'+phase)
}
async function saveBrowser(s,text=D.baseline){
 await edit(s,text,'baseline');
 await s.act(s.btn("Browser Save"));await s.wait(335);await inspect(s,'browser-save');
 if(await s.btn('OK').isVisible())await s.act(s.btn('OK'),'mouse');
 await s.wait(320);
}
async function reopen(s){await s.p.reload();await s.wait(470);await inspect(s,'reloaded')}
async function history(a,prefix='history'){
 const s=await fresh(a,V[0],prefix+'/'+a),{p}=s;
 const result={a};
 try{
 await saveBrowser(s);
 await edit(s,D.versionA,'A');
 await inputName(s,D.sameName,'A');await closePanel(s);
 result.onlyA=await exportWork(s,'onlyA');
 await edit(s,D.versionB,'B');
 result.afterEdit=await exportWork(s,'afterEdit');
 await inputName(s,D.sameName,'B');await closePanel(s);await panel(s);await compare(s,1);await inspect(s,'equal');
 result.both=await exportWork(s,'both');
 await edit(s,D.draft,'draft');
 result.beforeCompare=await exportWork(s,'beforeCompare');
 await panel(s);await compare(s,0);await inspect(s,'compare-A');await compare(s,1);await inspect(s,'compare-B');await closePanel(s);await inspect(s,'afterCompare');
 result.afterCompare=await exportWork(s,'afterCompare');
 for(let idx of [0,1]){
    const n=idx?'B':'A';await panel(s);await compare(s,idx);await s.act(s.btn(/^Restore/));await s.wait(175);
    await inspect(s,'restore-'+n);result['title'+n]=await p.title();
    result['restore'+n]=await format(s,'Markdown','restored-'+n);
    await p.mouse.click(113,120);await s.key('Control+z');await s.wait(290);await inspect(s,'undo-'+n);
    result['undoTitle'+n]=await p.title();result['undo'+n]=await format(s,'Markdown','undo-'+n);
    result['exportUndo'+n]=await exportWork(s,'undo-'+n);
 }
 await reopen(s);result.reloadTitle=await p.title();result.reloaded=await exportWork(s,'reload');
 }catch(e){result.error=e.message.slice(0,400);s.log('operation-error',e.stack);await inspect(s,'halt')}
 finally{write(s.dir+'/result.json',result);console.log(a,result.error||[result.onlyA.obj.versions.length,result.both.obj.versions.length,result.titleA,result.titleB,result.undoTitleA,result.undoTitleB,result.reloadTitle,result.restoreA===D.versionA,result.restoreB===D.versionB,result.undoA===D.draft,result.undoB===D.draft]);await s.close()}
}
module.exports={edit,saveBrowser,reopen,history};
if(require.main===module)main(async()=>{for(let a of aliases)await history(a)})
