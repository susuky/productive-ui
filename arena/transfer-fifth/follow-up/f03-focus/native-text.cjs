const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'output/native-text');
const {launch,editor}=require(path.join(root,'private/svg/editor.cjs'));
fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await launch(),rows=[];try{for(const [name,site] of [['first',path.resolve('arena/transfer-fifth/firsts/f03/site')],['corrected',path.join(__dirname,'app/dist/editor')]]){
 const errors=[],e=await editor(browser,site,[1440,900],errors),p=e.page,r={name,errors};rows.push(r);
 try{
  await e.open(path.join(__dirname,'native-text.svg'),'caption');
  await p.locator('#svgcontent #caption').dblclick();
  await p.waitForFunction(()=>document.activeElement.id==='text');
  r.focus=await p.evaluate(()=>({id:document.activeElement.id,tabIndex:document.activeElement.tabIndex}));
  await p.keyboard.press('Control+a');await p.keyboard.insertText('Harbor 港灣');await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowRight');
  r.edited=await p.locator('#svgcontent #caption').textContent();assert.equal(r.edited,'Harbor 港灣');
  await p.keyboard.press('Escape');await e.settle();
  const file=path.join(out,name+'.svg');r.download=await e.save(file);
  const receiver=await editor(browser,site,[1440,900],errors);await receiver.open(file,'caption');
  r.reopened=await receiver.page.locator('#svgcontent #caption').textContent();assert.equal(r.reopened,'Harbor 港灣');
  await receiver.page.screenshot({path:path.join(out,name+'-reopened.png')});
  await receiver.page.context().close();await p.screenshot({path:path.join(out,name+'-edited.png')});
 }catch(err){r.failure=err.stack;await p.screenshot({path:path.join(out,name+'-blocked.png')}).catch(()=>{});}
 await p.context().close();console.log(JSON.stringify(r));
}}finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({observedAt:new Date().toISOString(),rows},null,2));}
if(rows.some(r=>r.failure||r.errors.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
