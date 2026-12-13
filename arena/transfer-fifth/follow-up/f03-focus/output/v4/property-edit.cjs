const fs=require('node:fs'),path=require('node:path');
const {launch,editor,screens}=require('../../../../private/svg/editor.cjs');
const [destArg,siteArg]=process.argv.slice(2),dest=path.resolve(destArg),site=path.resolve(siteArg);
if(fs.existsSync(dest))throw Error('Use a new result directory');fs.mkdirSync(dest,{recursive:true});
(async()=>{const b=await launch();try{for(const size of screens){
 const out=path.join(dest,String(size[0]));fs.mkdirSync(out);const errors=[],log=[];
 const e=await editor(b,site,size,errors),{page,act,shape,open,save,settle}=e;
 await open(path.resolve(__dirname,'../../../../private/svg/fixtures/tags.svg'),'tag');await shape('seal');
 const field=page.locator('#elem_id input');await field.fill('seal_morning');await field.press('Tab');await settle();
 async function record(name){
  const data=await page.evaluate(()=>({ids:[...document.querySelectorAll('#svgcontent :is(rect,circle)')].map(x=>({kind:x.localName,id:x.id,cls:x.getAttribute('class')})),active:document.activeElement.id}));
  log.push({name,...data});await page.screenshot({path:path.join(out,name+'.png')});await save(path.join(out,name+'.svg'),'#tool_save_as');
  fs.writeFileSync(path.join(out,'steps.json'),JSON.stringify({size,log,errors},null,2));
 }
 await record('01-renamed');await act('#tool_undo');await settle();await record('02-undo-rename');
 await act('#tool_redo');await settle();await record('03-redo-rename');
 await shape('seal_morning');await page.locator('#elem_class input').fill('review 北側');await page.locator('#elem_class input').press('Tab');await settle();await record('04-class');
 await act('#tool_undo');await settle();await record('05-undo-class');
 await shape('seal_morning');await field.click();await field.press('End');await field.press('X');await field.press('Tab');await settle();await record('06-keyboard');
 await act('#tool_undo');await settle();await record('07-undo-keyboard');
 await page.context().close();const fresh=await editor(b,site,size,errors);await fresh.open(path.join(out,'07-undo-keyboard.svg'),'seal_morning');await fresh.shape('seal_morning');await fresh.page.keyboard.press('ArrowRight');await fresh.settle();await fresh.save(path.join(out,'08-reopened.svg'),'#tool_save_as');await fresh.page.context().close();
 console.log(JSON.stringify({size,steps:log.length,errors}));
 }}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
