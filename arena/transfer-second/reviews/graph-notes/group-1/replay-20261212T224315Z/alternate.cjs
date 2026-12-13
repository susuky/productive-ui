const {fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch}=require('./audit-tools.cjs');
const folder='changes';
batch(async(open,alias)=>{
 const x=await open(alias,sizes[0]),dir=folder+'/'+alias,j=journal(dir,x),u=ui(x),{p}=x;
 const engine=p.locator('#engine select');
 try{
  const f=require('./workflow/'+alias+'/results.json').outbound.file;await u.receive(f);
  for(let eng of ['circo','neato','dot','patchwork','dot']){
   const idx=(await engine.locator('option').allTextContents()).indexOf(eng);
   await engine.focus();await p.keyboard.press('Alt+ArrowDown');await p.keyboard.press('Home');for(let k=0;k<idx;k++)await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await wait(820);
   const st=await j.step(eng+(j.records[eng]?'-again':'')); console.log(alias,eng,await engine.inputValue(),st.nodes.map(n=>Math.round(n.box.x)).join(','))
  }
  await x.act(u.btn(/^Fit graph/));await wait(620);await j.step('fit');
 }catch(e){await j.fail(e)}
 finally{await x.ctx.close()}
})
