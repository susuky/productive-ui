const fs=require('node:fs'),path=require('node:path');
const {launch,editor,screens}=require('../../../../private/svg/editor.cjs');
const [folder,siteArg]=process.argv.slice(2),out=path.resolve(folder),site=path.resolve(siteArg);
if(fs.existsSync(out))throw Error('Use a new result directory');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await launch(),results=[];try{
 for(const size of screens){
  const d=path.join(out,String(size[0]));fs.mkdirSync(d);const errors=[],s=await editor(browser,site,size,errors),{page,act,open,shape,save,settle}=s;
  await open(path.resolve(__dirname,'../../../../private/svg/fixtures/tags.svg'),'tag');
  await act('#tool_undo');await settle();await act('#tool_redo');await settle();await shape('seal');await page.keyboard.press('Tab');await settle();
  await page.screenshot({path:path.join(d,'after-tab.png')});await save(path.join(d,'after-tab.svg'));
  const trace=await page.evaluate(()=>({active:document.activeElement.id,ids:[...document.querySelectorAll('#svgcontent :is(rect,circle)')].map(x=>({tag:x.localName,id:x.id}))}));
  results.push({size,trace,errors});fs.writeFileSync(path.join(d,'trace.json'),JSON.stringify({size,trace,errors},null,2));await page.context().close();
 }
}finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));}})().catch(e=>{console.error(e);process.exitCode=1});
