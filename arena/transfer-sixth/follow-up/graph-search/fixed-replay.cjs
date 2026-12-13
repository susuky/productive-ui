const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {launch,product,sizes}=require('../../private/browser.cjs');
const folder=path.resolve(process.argv[2]||'app'),out=process.argv[3]||'baseline';
fs.mkdirSync(out);const errors=[];
(async()=>{const browser=await launch();try{for(const size of sizes){
 const e=await product(browser,folder,size,errors),p=e.page,logs=[];
 const read=()=>p.evaluate(()=>{const ed=document.querySelector('#editor').env.editor;return {dot:ed.getValue(),focus:document.activeElement.className,search:document.querySelector('.ace_search_field')?.value}});
 await p.locator('#review g.node').first().waitFor({state:'attached'});
 if(await p.locator('#toggle-btn').getAttribute('aria-pressed')!=='true')await e.act(p.locator('#toggle-btn'));
 await p.locator('#editor').waitFor({state:'visible'});
 const before=await read();
 for(let n=1;n<=2;n++){
  await e.act(p.locator('#search'));
  await p.locator('.ace_search_field:visible').first().waitFor();
  await p.waitForTimeout(100);
  await p.keyboard.insertText('process #2');
  await p.waitForTimeout(120);
  const state=await read();logs.push({attempt:n,...state,correct:state.dot===before.dot&&state.search==='process #2'});
  fs.writeFileSync(path.join(out,size[0]+'.json'),JSON.stringify({size,logs},null,2));
  await p.screenshot({path:path.join(out,size[0]+'-search-'+n+'.png')});
  await p.keyboard.press('Escape');
  if(state.dot!==before.dot){await e.act(p.locator('#editor'));await p.waitForTimeout(100);await p.keyboard.press('Control+z');await p.waitForTimeout(150);}
 }
 await e.act(p.locator('#editor'));await p.waitForTimeout(150);await p.keyboard.press('Control+f');await p.locator('.ace_search_field:visible').first().waitFor();
 await p.keyboard.press('Control+a');await p.keyboard.insertText('main');await p.waitForTimeout(100);
 const keyboard=await read();logs.push({keyboard:true,...keyboard,correct:keyboard.dot===before.dot&&keyboard.search==='main'});
 await p.keyboard.press('Escape');
 fs.writeFileSync(path.join(out,size[0]+'.json'),JSON.stringify({size,logs},null,2));
 if(!await p.locator('#save').isVisible())await e.act(p.locator('#more'));
 const projectName=await e.download('#save',path.join(out,size[0]+'-project.json'));
 if(!await p.locator('#download').isVisible())await e.act(p.locator('#more'));
 const svgName=await e.download('#download',path.join(out,size[0]+'-graph.svg'));
 fs.writeFileSync(path.join(out,size[0]+'-downloads.json'),JSON.stringify({projectName,svgName},null,2));
 await e.context.close();
} }finally{await browser.close();fs.writeFileSync(path.join(out,'errors.json'),JSON.stringify(errors,null,2));}})().catch(e=>{console.error(e);process.exitCode=1});
