const {main,fresh,aliases,V,write,json,fs,D,F,path}=require('./base.cjs');
const {panel,load,inspect,compare}=require('./matched.cjs');
const {closePanel,format,exportWork,inputName,utf}=require('./resume.cjs');
const {saveBrowser,reopen}=require('./history.cjs');
const equal=require('node:util').isDeepStrictEqual;
const sentinel={draft:D.sentinelDraft,versions:[D.sentinelVersion]};
write('inputs/sentinel.json',sentinel);write('inputs/invalid.json',D.invalid);
async function branch(a,kind,prefix='transfer'){
 const real=kind==='native',file=real?json('history/'+a+'/result.json').beforeCompare.file:'../../../review-fixture.json',incoming=json(file);
 const s=await fresh(a,V[0],prefix+'/'+a+'/'+kind),{p}=s,checks={a,kind,file};
 try {
   await saveBrowser(s);
   await load(s,'inputs/sentinel.json');await inspect(s,'sentinel-received-first');const start=await exportWork(s,'before');checks.sentinel=equal(start.obj,sentinel);
   if(real){
     await panel(s);await s.choose(s.btn(a==='X04'?'Open JSON':'Import JSON'),file);await inspect(s,'before-cancel');
     await s.act(s.btn('Cancel'));await inspect(s,'canceled');checks.cancel=equal((await exportWork(s,'afterCancel')).obj,sentinel);
     await panel(s);await s.choose(s.btn(a==='X04'?'Open JSON':'Import JSON'),'inputs/invalid.json');
     const bad=await inspect(s,'invalid');checks.invalidText=bad.split('\n').filter(t=>/invalid|file|JSON|unchanged|cannot|must|Can't|could not|expect|valid|open |error|import/i.test(t)).slice(-5);
     if(await s.btn('Close').isVisible())await s.act(s.btn('Close'),'mouse');
     if(await s.btn('OK').isVisible())await s.act(s.btn('OK'),'mouse');
     if(await s.btn('Cancel').isVisible()) {checks.acceptedInvalid=true;await s.act(s.btn('Cancel'))}
     checks.invalid=equal((await exportWork(s,'afterInvalid')).obj,sentinel);
   }
   await panel(s);await s.choose(s.btn(a==='X04'?'Open JSON':'Import JSON'),file);
   await inspect(s,'will-replace');await s.act(s.btn(/^Replace/));await inspect(s,'received-first');
   checks.title=await p.title();checks.replaced=equal((await exportWork(s,'accepted')).obj,incoming);
   checks.editor=(await format(s,'Markdown','accepted-draft'))===incoming.draft;
   await reopen(s);checks.reload=equal((await exportWork(s,'reload')).obj,{draft:D.baseline,versions:incoming.versions})
 }catch(e){checks.error=e.message.slice(0,320);s.log('operation-error',e.stack);await inspect(s,'halt')}
 finally{write(s.dir+'/result.json',checks);console.log(JSON.stringify({...checks,invalidText:undefined}));await s.close()}
}
module.exports={branch};
if(require.main===module)main(async()=>{for(const a of aliases){for(const kind of ['fixture','native'])await branch(a,kind)}})
