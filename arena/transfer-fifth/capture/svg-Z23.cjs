const fs=require('node:fs'),path=require('node:path');
const base=path.resolve('.artifacts/joint-iteration/transfer-fifth');
const {launch,screens,editor,snapshot}=require(path.join(base,'private/svg/editor.cjs'));
(async()=>{
 const browser=await launch(),summary=[];
 try {
  for(const size of screens){
   const alias='Z23',out=path.join(base,'blind/svg-palettes/visual',alias,size.join('x'));
   fs.mkdirSync(out,{recursive:true});const events=[],states=[];let error=null;
   try{
    const app=await editor(browser,path.join(base,'blind/svg-palettes',alias),size,events);
    const {page,act}=app;
    const snap=async name=>{await app.settle();await page.screenshot({path:path.join(out,name+'.png')});states.push({name,...await snapshot(page),text:await page.locator('body').innerText()});};
    await app.open(path.join(base,'blind/svg-palettes/original/samples/harbor.svg'),'mainsail');
    await snap('01-harbor-open');await app.shape('mainsail');await snap('02-mainsail-selected');
    await act('se-palette #toggle');await act('se-palette #new');
    await page.locator('se-palette #name').fill('Inlet');
    await page.locator('se-palette #colors input[type=text]').nth(0).fill('#1273A9');
    await act('se-palette #add');await page.locator('se-palette #colors input[type=text]').nth(1).fill('#D24A61');
    await act('se-palette #add');await page.locator('se-palette #colors input[type=text]').nth(2).fill('#F4B942');
    await act('se-palette #save');await act('se-palette #edit');
    await page.locator('se-palette #name').fill('Harbor dusk');
    await page.locator('se-palette #colors input[type=text]').nth(1).fill('#1273A8');
    await act('se-palette #save');await snap('03-pa-s2-ready');
    await act('se-palette #grid [data-rgb="#1273A8"]');
    if(await page.locator('se-palette #dialog').isVisible())await act('se-palette #close');
    await snap('04-sail-recolored');
    await page.context().close();
   }catch(e){
    error=e.stack;
    for(const ctx of browser.contexts()){for(const p of ctx.pages())await p.screenshot({path:path.join(out,'first-blocked.png')}).catch(()=>{});await ctx.close();}
   }
   const observed={alias,viewport:size,capturedAt:new Date().toISOString(),purpose:'Matched visual states only; no functional verdict',states,events,error};
   fs.writeFileSync(path.join(out,'observed.json'),JSON.stringify(observed,null,2));summary.push({alias,viewport:size,states:states.length,error});console.log(JSON.stringify(summary.at(-1)));
  }
 }finally {await browser.close();fs.writeFileSync(path.join(base,'capture','svg-Z23-summary.json'),JSON.stringify(summary,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
