const fs=require('node:fs'),path=require('node:path');
const base=path.resolve('.artifacts/joint-iteration/transfer-fifth');
const {launch,screens,editor,snapshot}=require(path.join(base,'private/svg/editor.cjs'));
(async()=>{
 const browser=await launch(),summary=[];
 try {
  for(const size of screens){
   const alias='Z20',out=path.join(base,'blind/svg-palettes/visual',alias,size.join('x'));
   fs.mkdirSync(out,{recursive:true});const events=[],states=[];let error=null;
   try{
    const app=await editor(browser,path.join(base,'blind/svg-palettes',alias),size,events);
    const {page,act}=app;
    const snap=async name=>{await app.settle();await page.screenshot({path:path.join(out,name+'.png')});states.push({name,...await snapshot(page),text:await page.locator('body').innerText()});};
    await app.open(path.join(base,'blind/svg-palettes/original/samples/harbor.svg'),'mainsail');
    await snap('01-harbor-open');await app.shape('mainsail');await snap('02-mainsail-selected');
    await act('se-palette #pal-toggle');await act('se-palette #pal-new');
    await page.locator('se-palette #pal-name').fill('Inlet');
    for(const color of ['#1273A9','#D24A61','#F4B942']){
     await page.locator('se-palette #pal-hex').fill(color);await act('se-palette #pal-add');
    }
    await act('se-palette #pal-save');await act('se-palette #pal-edit');
    await page.locator('se-palette #pal-name').fill('Harbor dusk');
    await act('se-palette #pal-draft button[data-rgb="#D24A61"]');
    await page.locator('se-palette #pal-hex').fill('#1273A8');
    await act('se-palette #pal-save');await snap('03-pa-s2-ready');
    await act('se-palette #pal-grid [data-rgb="#1273A8"]');
    if(await page.locator('se-palette #palette_popup').isVisible())await act('se-palette #pal-close');
    await snap('04-sail-recolored');
    await page.context().close();
   }catch(e){
    error=e.stack;
    for(const ctx of browser.contexts()){for(const p of ctx.pages())await p.screenshot({path:path.join(out,'first-blocked.png')}).catch(()=>{});await ctx.close();}
   }
   const observed={alias,viewport:size,capturedAt:new Date().toISOString(),purpose:'Matched visual states only; no functional verdict',states,events,error};
   fs.writeFileSync(path.join(out,'observed.json'),JSON.stringify(observed,null,2));summary.push({alias,viewport:size,states:states.length,error});console.log(JSON.stringify(summary.at(-1)));
  }
 }finally {await browser.close();fs.writeFileSync(path.join(base,'capture','svg-Z20-summary.json'),JSON.stringify(summary,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
