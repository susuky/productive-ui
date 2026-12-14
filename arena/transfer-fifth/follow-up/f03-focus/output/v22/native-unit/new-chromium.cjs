#!/usr/bin/env node
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const {editorContext,openEditorPage}=require("/home/nvidia/ping/productive-ui/.artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/replay-support/editor.cjs");
process.chdir(__dirname);
const dir=process.argv[2]||'records',root="/home/nvidia/ping/productive-ui/.artifacts/joint-iteration/transfer-fifth/corrections/f03-focus/reviewed-v22/site";
const journal=dir+'/new-chromium-readback.ndjson';
const old=new Set(fs.existsSync(journal)?fs.readFileSync(journal,'utf-8').trim().split('\n').filter(Boolean).map(row=>JSON.parse(row).file):[]);
(async()=>{for(const file of fs.readdirSync(dir).filter(s=>s.endsWith('.svg')&&!old.has(s)&&!s.startsWith('baseline-'))){
 const size=file.includes('-320-')||file.startsWith('s-')||file.startsWith('s2-')||file.startsWith('p320-')?[320,480]:file.includes('-390-')||file.startsWith('m-')||file.startsWith('m2-')||file.startsWith('p390-')?[390,640]:[1440,900];
 const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 let item={file,size,errors:[],started:new Date(),version:browser.version()};
 try{
 const context=await editorContext(browser,root,size,item.errors), {page,act,settle}=await openEditorPage(context);
 await act('#main_button');
 const [picker]=await Promise.all([page.waitForEvent('filechooser'),act('#tool_open')]);
 await picker.setFiles(path.resolve(dir,file));
 await page.waitForFunction(f=>document.querySelector('#title_panel')?.innerText===f,file,{timeout:2500});
 await settle();
 item.data=await page.evaluate(()=>{let root=document.getElementById('svgcontent');return {size:[root.getAttribute('width'),root.getAttribute('height')],xml:root.outerHTML,title:document.querySelector('#title_panel').innerText,items:[...root.querySelectorAll('[id]')].map(n=>({id:n.id,fill:getComputedStyle(n).fill,stroke:getComputedStyle(n).stroke,box:n.getBBox?['x','y','width','height'].map(attr=>n.getBBox()[attr]):null,text:n.textContent}))}});
 if(['solo.svg','shift.svg','m-shift.svg','s2-shift-roof.svg','base-mm.svg','positions.svg','desktop-lines.svg','s-text.svg','m-text.svg','C11.svg','N10.svg'].includes(file))await page.screenshot({path:dir+'/reopened-'+file.replace(/svg$/,'png')});
 }catch(e){item.failed=e.message;console.log(file,e.message.slice(0,100))}finally{await browser.close();item.finished=new Date();fs.appendFileSync(journal,JSON.stringify(item)+'\n')}
}console.log('finished',journal)})().catch(e=>{console.error(e);process.exitCode=1})
