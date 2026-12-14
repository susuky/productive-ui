const {assert,fs,path,launch,screens,sites,saveJSON,uniqueDir,state,glyph,repeat,download,open,run,picture}=require('./support.cjs');
const [site,folder]=process.argv.slice(2),dir=uniqueDir(folder),cases=[],transfers=[];
(async()=>{const browser=await launch();try{
for(const size of screens)for(const source of ['orchard.svg','old-orchard.svg'])for(const id of ['almond','plain']){
 const name=size[0]+'-'+source.replace('.svg','')+'-'+id;
 const result=await run(browser,sites[site],size,dir,name,async({e,p,cdp,row,out})=>{
  await open(e,path.join(__dirname,source));await e.act('#tool_select');row.before=await state(p,id);assert.equal(row.before.mode,'select');
  row.point=await glyph(p,id,3,0.33);assert.equal(row.point.hit,id);await repeat(p,cdp,row.point,size[0]===1440?'mouse':'touch');
  row.entered=await state(p,id);assert.equal(row.entered.active,'text');assert.equal(row.entered.mode,'textedit');assert.equal(row.entered.raw,row.before.raw);assert.equal(row.entered.undo,row.before.undo);
  const offset=row.entered.range[0],end=row.entered.range[1];const expected=row.entered.value.slice(0,offset)+'泉'+row.entered.value.slice(end);
  await cdp.send('Input.imeSetComposition',{text:'ㄑㄩㄢ',selectionStart:3,selectionEnd:3});await cdp.send('Input.insertText',{text:'泉'});
  row.typed=await state(p,id);assert.equal(row.typed.value,expected);assert.equal(row.typed.undo,row.entered.undo+1);
  await p.keyboard.press('Control+z');row.undone=await state(p,id);assert.equal(row.undone.value,row.entered.value);assert.deepEqual(row.undone.spans,row.entered.spans);
  await p.keyboard.press('Control+Shift+z');row.redone=await state(p,id);assert.equal(row.redone.value,expected);assert.deepEqual(row.redone.spans,row.typed.spans);
  row.download=await download(e,path.join(out,'selected-edited.svg'),'as');await picture(p,out,'after-save');
  transfers.push({size,id,file:path.join(out,'selected-edited.svg'),expected:row.redone.raw,name});
 });cases.push(result);
}
if(site==='app')for(const transfer of transfers){
 const {size,id,file,expected,name}=transfer;
 cases.push(await run(browser,sites[site],size,dir,'fresh-'+name,async({e,p,cdp,row,out})=>{
  await open(e,file);await e.act('#tool_select');row.before=await state(p,id);assert.equal(row.before.raw,expected);
  const pt=await glyph(p,id,1,.3);await repeat(p,cdp,pt,size[0]===1440?'mouse':'touch');row.entered=await state(p,id);assert.equal(row.entered.active,'text');
  const value=row.entered.value,at=row.entered.range[0],end=row.entered.range[1];await p.keyboard.insertText('R');row.typed=await state(p,id);assert.equal(row.typed.value,value.slice(0,at)+'R'+value.slice(end));
  await p.keyboard.press('Control+z');row.undone=await state(p,id);assert.equal(row.undone.raw,expected);await p.keyboard.press('Control+y');
  row.download=await download(e,path.join(out,'continued.svg'),'save');await picture(p,out,'continued');
 }));
}
}finally{await browser.close()}
const result={site,at:new Date().toISOString(),passed:cases.filter(x=>x.passed).length,total:cases.length,cases};saveJSON(path.join(dir,'results.json'),result);console.log(result.passed+'/'+result.total);if(result.passed!==result.total)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
