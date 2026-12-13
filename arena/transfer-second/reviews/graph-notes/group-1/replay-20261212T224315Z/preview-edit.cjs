const {fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch}=require('./audit-tools.cjs');
const folder=process.env.GDIR||'editor';
batch(async(open,alias)=>{
 const x=await open(alias,sizes[0]),dir=folder+'/'+alias,j=journal(dir,x),u=ui(x),{p}=x;
 const ed=p.locator('#editor .ace_text-input');
 const key=async(k,t=340)=>{await p.keyboard.press(k);await wait(t)};
 try{
  if(!alias.startsWith('original')){
   const f=require('./workflow/'+alias+'/results.json').outbound.file;await u.receive(f)
  }else{await u.editDOT(source);await wait(900)}
  await j.step('start');
  await ed.focus();await key('Control+End',60);await p.keyboard.insertText('\n// undo verification');await wait(640);await j.step('insert');
  await key('Control+z',660);await j.step('undo');await key('Control+Shift+z',640);await j.step('redo');await key('Control+z',660);
  await key('Control+f',440);await key('Control+a',40);await p.keyboard.insertText('Copy review');await key('Enter');await j.step('find');
  await key('Escape',130);await ed.focus();await key('Control+h',400);await j.step('replace-ui');
  if(await p.locator('.ace_search_form input').first().isVisible()){
   await key('Control+a',40);await p.keyboard.insertText('Copy review');await key('Tab',170);
   if(await p.locator('.ace_replace_form input').first().isVisible()){
    await p.locator('.ace_replace_form input').first().focus();await key('Control+a',50);await p.keyboard.insertText('Copy verified');await key('Enter',720);await j.step('replaced')
   }
  }
  await key('Escape',180);await ed.focus();await key('Control+,',530);await j.step('settings');
  j.record('settingsDetails',await p.locator('body').innerText().then(t=>t.slice(-620)));
  await key('Escape',140);
  const r=j.records;console.log(alias,r.undo?.exactComment,r.redo?.source?.includes('// undo verification'),r.replaced?.source.includes('Copy verified'),r.settingsDetails?.slice(-140))
 }catch(e){await j.fail(e)}
 finally{await x.ctx.close()}
})
