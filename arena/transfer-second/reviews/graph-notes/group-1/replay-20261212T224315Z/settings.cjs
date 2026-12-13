const {fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch}=require('./audit-tools.cjs');
batch(async(open,alias)=>{
 const x=await open(alias,sizes[0]), dir='settings/'+alias,j=journal(dir,x),u=ui(x),{p}=x;
 const ed=p.locator('#editor .ace_text-input');
 const key=async(k,t=380)=>{await p.keyboard.press(k);await wait(t)};
 try{
  const f=require('./workflow/'+alias+'/results.json').outbound.file;await u.receive(f);
  await ed.focus();await key('Control+,');const gutter=x.role('checkbox','Show Gutter');
  for(let name of ['off','on']){
   await gutter.focus();await key('Space');j.record(name,{checked:await gutter.isChecked(),visible:await p.locator('#editor .ace_gutter').isVisible(),width:await p.locator('#editor .ace_gutter').boundingBox()});await x.photo(dir+'/'+name)
  }
  await key('Escape');const raw=p.locator('#raw input');await raw.focus();await key('Space',640);await j.step('raw');await raw.focus();await key('Space',640);await j.step('svg');
  const panel=p.locator('#toggle-btn');await x.act(panel);await wait(450);await j.step('closed');await x.act(panel);await wait(420);await j.step('opened');
  console.log(alias,j.records.off.checked,j.records.on.checked,j.records.svg.exactAccess,j.records.opened.exactAccess)
 }catch(e){await j.fail(e)}
 finally{await x.ctx.close()}
})
