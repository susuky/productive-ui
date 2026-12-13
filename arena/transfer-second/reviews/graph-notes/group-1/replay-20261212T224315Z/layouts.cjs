const {fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch}=require('./audit-tools.cjs');
const folder=process.env.GDIR||'layouts';
batch(async(open,alias)=>{
 const x=await open(alias,sizes[0]),dir=folder+'/'+alias,j=journal(dir,x),u=ui(x),{p}=x;
 const engine=p.locator('#engine select');
 const tog=async c=>c.locator('#toggle-btn').isVisible();
 const select=async eng=>{
 const i=await engine.locator('option').allTextContents().then(a=>a.indexOf(eng));
 if(i<0)throw Error('Missing '+eng);
 await engine.focus();await p.keyboard.press('Home');for(let n=0;n<i;n++)await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
 await wait(alias.startsWith('original')?860:610);const r=await j.step(eng);
 console.log(alias,eng,await engine.inputValue(),r.nodes.length,r.edges.length,r.exactAccess,r.nodes[0]?.box?.x?.toFixed(0))
 };
 try{
  const orig=alias.startsWith('original');
  if(!orig){const f=require('./workflow/'+alias+'/results.json').outbound.file;await u.receive(f)}
  else {await u.editDOT(source);await wait(980)}
  j.record('engines',await engine.locator('option').allTextContents());await j.step('start');
  for(let k of ['circo','fdp','neato','sfdp','twopi','osage','patchwork','dot'])await select(k);
  let i=0;const withPositions=source.replace(/^([ ]*)(\w+) \[label="/gm,(_,sp,id)=>sp+id+' [pos="'+(i++*160)+','+(i%2*160)+'!" label="');
  await u.editDOT(withPositions);await wait(orig?1050:230);for(let k of ['nop','nop2'])await select(k);
  await engine.focus();await p.keyboard.press('d');await p.keyboard.press('Enter');await wait(630);await u.editDOT(source);await wait(orig?1050:220);await j.step('restored');
 }catch(e){await j.fail(e)}
 finally{await x.ctx.close()}
 for(let opt of ['editable','editable,hide-options,show-download','editable,hide-options,show-engine,show-format,show-raw,show-download,show-share']){
  let a=await open(alias,sizes[0],null,x.url+'?presentation='+opt+'#'+encodeURIComponent(source));j.move(a);
  try{
   const page=a.p;await wait(350);
   const toggle=page.locator('#toggle-btn');
   const metadata=async()=>({hasEditor:await page.locator('#editor').isVisible(),editor:await page.locator('#editor').boundingBox(),toggle:await toggle.isVisible(),controls:await page.evaluate(()=>['engine','format','raw','download','share'].filter(id=>{let e=document.getElementById(id);return e?.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'}))});
   const tag=opt.split(',').length.toString();
   const before=await metadata();await a.photo(dir+'/present'+tag);if(before.toggle){await a.act(toggle);await wait(410);await a.photo(dir+'/toggle'+tag)}
   const after=await metadata();j.record('present'+tag,{opt,before,after});console.log(alias,'presentation',tag,before.toggle,before.controls,after.hasEditor);
  }catch(e){await j.fail(e,'pres-error')}
  finally{await a.ctx.close()}
 }
})
