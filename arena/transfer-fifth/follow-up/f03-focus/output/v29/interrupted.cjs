const {assert,fs,path,launch,screens,sites,saveJSON,uniqueDir,state,glyph,tap,download,open,run,picture}=require('./support.cjs');
const [site,folder]=process.argv.slice(2),dir=uniqueDir(folder),cases=[],transfers=[];
const position=(p,id)=>p.evaluate(id=>{const e=document.querySelector('#svgcontent #'+id).closest('text'),r=e.getBoundingClientRect();return{x:r.x,y:r.y,unit:e.getScreenCTM().a,xml:e.outerHTML}},id);
(async()=>{const browser=await launch();try{
for(const size of screens)for(const source of ['orchard.svg','old-orchard.svg'])for(const id of ['almond','plain'])for(const action of ['toolbar-select','arrow-key','undo-redo']){
const name=size[0]+'-'+source.replace('.svg','')+'-'+id+'-'+action;
cases.push(await run(browser,sites[site],size,dir,name,async({e,p,row,out})=>{
 await open(e,path.join(__dirname,source));await e.act('#tool_select');row.before=await state(p,id);row.point=await glyph(p,id,3,.33);await tap(p,row.point);row.firstTap=await state(p,id);assert.equal(row.firstTap.mode,'select');
 if(action==='toolbar-select')await e.act('#tool_select');
 else {await p.keyboard.press('ArrowRight');if(action==='undo-redo'){await e.act('#tool_undo');await e.act('#tool_redo');}}
 row.interrupted=await state(p,id);row.secondPoint=await glyph(p,id,3,.33);await tap(p,row.secondPoint);row.secondTap=await state(p,id);
 const events=row.events.filter(e=>e.type==='touchend');row.observedTouchGapMs=events.length>1?events.at(-1).t-events.at(-2).t:null;
 assert.equal(row.secondTap.mode,'select','An intervening action must not form a text double-tap');assert.equal(row.secondTap.raw,row.before.raw);
 row.positionBefore=await position(p,id);await p.keyboard.press('ArrowRight');row.positionAfter=await position(p,id);assert(Math.abs(row.positionAfter.x-row.positionBefore.x-row.positionBefore.unit)<.06,'ArrowRight moves the selected object by one SVG unit');
 row.saved=await state(p,id);row.download=await download(e,path.join(out,'moved.svg'),'as');await picture(p,out,'moved');
 transfers.push({size,id,file:path.join(out,'moved.svg'),expected:row.saved.raw,name});
}));
}
if(site==='app')for(const {size,id,file,expected,name} of transfers){
cases.push(await run(browser,sites[site],size,dir,'fresh-'+name,async({e,p,row,out})=>{
 await open(e,file);await e.act('#tool_select');row.before=await state(p,id);assert.equal(row.before.raw,expected);
 row.point=await glyph(p,id,1,.3);await tap(p,row.point);row.selected=await state(p,id);assert.equal(row.selected.mode,'select');
 row.positionBefore=await position(p,id);await p.keyboard.press('ArrowLeft');row.positionAfter=await position(p,id);assert(Math.abs(row.positionAfter.x-row.positionBefore.x+row.positionBefore.unit)<.06);
 await p.keyboard.press('Control+z');row.undone=await position(p,id);assert(Math.abs(row.undone.x-row.positionBefore.x)<.06);
 await p.keyboard.press('Control+Shift+z');row.redone=await position(p,id);assert(Math.abs(row.redone.x-row.positionAfter.x)<.06);
 row.download=await download(e,path.join(out,'continued.svg'),'save');await picture(p,out,'continued');
}));
}
}finally{await browser.close()}
const result={site,at:new Date().toISOString(),passed:cases.filter(x=>x.passed).length,total:cases.length,cases};saveJSON(path.join(dir,'results.json'),result);console.log(JSON.stringify({site,passed:result.passed,total:result.total}));if(result.passed!==result.total)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
