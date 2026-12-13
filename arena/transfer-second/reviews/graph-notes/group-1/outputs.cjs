const {fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch}=require('./audit-tools.cjs');
const {pathToFileURL}=require('node:url');
const folder=process.env.GDIR||'outputs';
batch(async(open,alias,browser)=>{
 const x=await open(alias,sizes[0]),dir=folder+'/'+alias,j=journal(dir,x),u=ui(x),{p}=x;
 const select=async(fmt)=>{const box=x.role('combobox',/format/i).first();await box.focus();await p.keyboard.press('Home');if(fmt==='png')await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await wait(850)};
 const file='workflow/'+alias+'/'+fs.readdirSync('workflow/'+alias).find(f=>f.startsWith('07-work-')&&f.endsWith('.json'));
 try{
  await u.receive(file);await j.step('input');
  for(let fmt of ['svg','png']){
   try{
    if(fmt==='png')await select('png');
    await x.photo(dir+'/'+fmt+'-before');
    const f=await u.output(x.role('link',/Download/).first(),dir,fmt);
    let ctx=await browser.newContext({viewport:{width:1440,height:900}}), fresh=await ctx.newPage();
    try{
     await fresh.goto(pathToFileURL(path.resolve(f)).href);
     await fresh.evaluate(()=>document.fonts.ready);await wait(420);
     await fresh.screenshot({path:dir+'/'+fmt+'-opened.png'});
     if(fmt==='svg'){
      const d=await detail(fresh);j.record('svg',{file:f,bytes:fs.statSync(f).size,nodes:d.nodes,edges:d.edges,edgeSet:d.edges.map(e=>e.id).sort().join('|')===expectedEdges.join('|'),nodeSet:d.nodes.map(n=>n.id).sort().join('|')===expectedNodes.join('|')});
     }else{
      let data=await fresh.evaluate(()=>{let i=document.images[0];return {width:i?.naturalWidth,height:i?.naturalHeight,complete:i?.complete}});j.record('png',{file:f,bytes:fs.statSync(f).size,...data});
     }
    }finally{await ctx.close()}
   }catch(e){await j.fail(e,fmt+'-error')}
  }
  await select('svg');await j.step('back');
  try{
   await x.act(u.btn('Share'));await wait(320);await x.photo(dir+'/share');
   const link=await p.getByRole('dialog').getByRole('textbox').first().inputValue();fs.writeFileSync(dir+'/link.txt',link);
   let recipient=await open(alias,sizes[0],null,link);await recipient.photo(dir+'/shared');let shared=await describe(recipient);j.record('shared',shared);await recipient.ctx.close();
  }catch(e){await j.fail(e,'share-error')}
  for(let [name,opt] of [['presentation','?presentation'],['editable','?presentation=editable,hide-options,show-download']]){
   let y=await open(alias,sizes[0],null,x.url+opt+'#'+encodeURIComponent(source));j.move(y);
   try{
    await j.step(name);j.record(name+'Controls',{buttons:await snap(y.p),editor:await y.p.locator('#editor').isVisible(),download:await y.role('link',/Download/).isVisible()});
    if(name==='editable'){await y.act(ui(y).btn(/^(Toggle DOT editor|DOT)$/));await wait(350);await j.step('editing');j.record('editorAfter',{visible:await y.p.locator('#editor').isVisible(),box:await y.p.locator('#editor').boundingBox()})}
   }catch(e){await j.fail(e,name+'-error')}
   await y.ctx.close()
  }
  console.log(alias,j.records.svg?.nodeSet,j.records.svg?.edgeSet,j.records.png?.width,j.records.shared?.exactComment,j.records.editorAfter?.visible);
 }catch(e){await j.fail(e)}
 finally{await x.ctx.close()}
})
