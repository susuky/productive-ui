const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'output/existing-text-v2');
const {launch,editor,screens}=require(path.join(root,'private/svg/editor.cjs'));
fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await launch(),rows=[];try{for(const size of screens){
 const errors=[],site=path.join(__dirname,'app/dist/editor'),e=await editor(browser,site,size,errors),p=e.page,row={viewport:size,errors};rows.push(row);
 async function inspect(page){return page.locator('#svgcontent text').evaluateAll(xs=>xs.map(x=>({id:x.id,text:x.textContent,x:x.getAttribute('x'),y:x.getAttribute('y')})));}
 try{
  await e.open(path.join(__dirname,'native-text.svg'),'caption');row.before=await inspect(p);assert.equal(row.before.length,1);
  await e.act('#tool_text');if(size[0]<600)await p.locator('#svgcontent #caption').tap();else await p.locator('#svgcontent #caption').click();
  await p.waitForFunction(()=>document.activeElement.id==='text');row.focus=await p.evaluate(()=>({id:document.activeElement.id,tabIndex:document.activeElement.tabIndex}));
  await p.keyboard.press('Control+a');await p.keyboard.insertText('AB');await p.keyboard.press('ArrowLeft');await p.keyboard.insertText('臺');await p.keyboard.press('ArrowRight');await p.keyboard.insertText('灣');await p.keyboard.press('End');await p.keyboard.type('Z');
  await e.act('#tool_select');row.edited=await inspect(p);assert.deepEqual(row.edited.map(x=>[x.id,x.text]),[['caption','A臺B灣Z']]);
  await p.screenshot({path:path.join(out,size[0]+'-edited.png')});
  const firstFile=path.join(out,size[0]+'-first.svg');row.download=await e.save(firstFile);
  const fresh=await editor(browser,site,size,errors);try{
   await fresh.open(firstFile,'caption');row.reopened=await inspect(fresh.page);assert.deepEqual(row.reopened.map(x=>[x.id,x.text]),[['caption','A臺B灣Z']]);
   await fresh.act('#tool_text');if(size[0]<600)await fresh.page.locator('#svgcontent #caption').tap();else await fresh.page.locator('#svgcontent #caption').click();
   await fresh.page.waitForFunction(()=>document.activeElement.id==='text');await fresh.page.keyboard.press('End');await fresh.page.keyboard.type('Q');await fresh.act('#tool_select');
   row.reedited=await inspect(fresh.page);assert.deepEqual(row.reedited.map(x=>[x.id,x.text]),[['caption','A臺B灣ZQ']]);row.secondDownload=await fresh.save(path.join(out,size[0]+'-second.svg'));
   await fresh.page.screenshot({path:path.join(out,size[0]+'-reopened-and-edited.png')});
  }finally{await fresh.page.context().close();}
 }catch(error){row.failure=error.stack;await p.screenshot({path:path.join(out,size[0]+'-blocked.png')}).catch(()=>{});}
 await p.context().close();console.log(JSON.stringify(row));
}}finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({observedAt:new Date().toISOString(),rows},null,2));}
if(rows.some(x=>x.failure||x.errors.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
