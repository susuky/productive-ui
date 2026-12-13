const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'output/check-context-switch');
const {launch,editor, snapshot,screens}=require(path.join(root,'private/svg/editor.cjs'));
fs.mkdirSync(out,{recursive:true});
const first=path.resolve('arena/transfer-fifth/firsts/f03/site'),fixed=path.join(__dirname,'app/dist/editor');
(async()=>{
 const browser=await launch(),rows=[];
 try{for(const size of screens){for(const [name,site] of [['first',first],['corrected',fixed]]){
  const errors=[],e=await editor(browser,site,size,errors),p=e.page,dir=path.join(out,name+'-'+size.join('x'));
  fs.mkdirSync(dir,{recursive:true});const states=[];
  async function record(label){await e.settle();const state=await snapshot(p);const focus=await p.evaluate(()=>({tag:document.activeElement.tagName,id:document.activeElement.id}));states.push({label,state,focus});return state;}
  const result={name,viewport:size,states,errors};rows.push(result);
  try{
   await e.open(path.join(root,'private/svg/fixtures/tags.svg'),'tag');await e.shape('tag');await p.keyboard.press('ArrowRight');await e.act('#tool_undo');await e.shape('seal');
   const before=await record('after-pointer-undo-and-select');await p.keyboard.press('ArrowRight');const after=await record('after-arrow');
   result.deltaX=after.shapes.seal.bbox[0]-before.shapes.seal.bbox[0];
   await p.screenshot({path:path.join(dir,'after-arrow.png')});
   if(name==='first'){assert.equal(result.deltaX,0);result.observed='Original regression reproduced';}
   else{
    assert.equal(result.deltaX,1);assert.equal(after.history.undo,before.history.undo+1);
    await e.act('#tool_undo');const undone=await record('pointer-undo');assert.equal(undone.shapes.seal.bbox[0],before.shapes.seal.bbox[0]);
    await e.act('#tool_redo');const redone=await record('pointer-redo');assert.equal(redone.shapes.seal.bbox[0],after.shapes.seal.bbox[0]);
    if(size[0]===1440){
     const reach=async id=>{for(let tabs=0;tabs<120;tabs++){if(await p.evaluate(id=>document.activeElement.id===id,id))return tabs;await p.keyboard.press('Tab');}throw Error('Keyboard did not reach '+id);};
     result.undoTabs=await reach('tool_undo');await p.keyboard.press('Enter');const keyboardUndo=await record('keyboard-undo');assert.equal(keyboardUndo.shapes.seal.bbox[0],before.shapes.seal.bbox[0]);assert.equal(states.at(-1).focus.id,'tool_undo');
     result.redoTabs=await reach('tool_redo');await p.keyboard.press('Space');const keyboardRedo=await record('keyboard-redo');assert.equal(keyboardRedo.shapes.seal.bbox[0],after.shapes.seal.bbox[0]);assert.equal(states.at(-1).focus.id,'tool_redo');
     await e.shape('seal');const returned=await record('returned-to-canvas-after-keyboard-redo');await p.keyboard.press('ArrowRight');const resumed=await record('canvas-arrow-after-keyboard-redo');
     assert.equal(resumed.shapes.seal.bbox[0],returned.shapes.seal.bbox[0]+1);
     await e.act('#tool_undo');const resumedUndo=await record('undo-after-resumed-movement');assert.equal(resumedUndo.shapes.seal.bbox[0],after.shapes.seal.bbox[0]);

    }
    const file=path.join(dir,'native-corrected.svg');result.download=await e.save(file);result.downloadFile=file;
    const received=await editor(browser,site,size,errors);await received.open(file,'tag');const reopened=await snapshot(received.page);assert.equal(reopened.shapes.seal.bbox[0],after.shapes.seal.bbox[0]);result.reopened=reopened;
    await received.page.screenshot({path:path.join(dir,'reopened.png')});await received.page.context().close();result.observed='Movement, single Undo/Redo and native SVG reopen passed';
   }
  }catch(err){result.failure=err.stack;await p.screenshot({path:path.join(dir,'first-blocked.png')}).catch(()=>{});}
  await p.context().close();console.log(JSON.stringify({name,viewport:size,deltaX:result.deltaX,failure:result.failure||null}));
 }}}
 finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({observedAt:new Date().toISOString(),scope:'Separate correction, first outcomes unchanged',rows},null,2));}
 if(rows.some(x=>x.failure))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
