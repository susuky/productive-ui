const {add,run}=require('./base.cjs');
add('resume',async({t,same,check,stat,fresh,save,hist,target,field,fixture,K,shot,get,act,sel,S,edit,type,ime,focus})=>{
 const variants=[['Control+z','Control+y'],['Control+z','Control+Shift+z'],['Meta+z','Meta+y'],['Meta+z','Meta+Shift+z']];
 for(const reenter of [true,false])for(let vi=0;vi<variants.length;vi++){
  const [undo,redo]=variants[vi],label=(reenter?'reenter':'direct')+'-'+vi;
  await fresh(fixture,'tag');await edit('tag');await K('End');await ime(['ㄏㄨˊ'],'湖');same('composition', (await stat()).shape.tag.text,'Joey湖');
  await K(undo);same('undo composition',(await stat()).shape.tag.text,'Joey');
  if(reenter){await edit('tag');await K('End')}
  await K(redo);const redone=await stat(label+' redo');same('redo text',redone.shape.tag.text,'Joey湖');same('redo active target',redone.sel,['tag']);same('redo text focus',await focus(),'text');
  await type('28');const typed=await stat(label+' typed');same('typing after redo',typed.shape.tag.text,'Joey湖28');same('typing joins document history',typed.hist[0],redone.hist[0]+2);
  await K(undo);same('undo final character',(await stat()).shape.tag.text,'Joey湖2');await K(undo);same('undo both characters',(await stat()).shape.tag.text,'Joey湖');
  await K(redo);await K(redo);same('redo typed characters',(await stat()).shape.tag.text,'Joey湖28');
  const file=await save(label);const reopened=await fresh(file,'tag');same('native download retains typing',reopened.shape.tag.text,'Joey湖28');
  await edit('tag');await K('End');await type('Next');same('new-context continuation',(await stat()).shape.tag.text,'Joey湖28Next');await save(label+'-continued');
  t.expected??=[];t.expected.push({label,undo,redo,file,text:'Joey湖28'});
 }
 await shot('last');
});run();
