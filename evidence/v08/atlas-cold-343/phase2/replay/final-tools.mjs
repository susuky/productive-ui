import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {captureDesign} from './skill342/scripts/capture-design.mjs';
import {measureEditorial} from './skill342/scripts/read-editorial-diagram.mjs';
const root='/home/nvidia/ping/productive-ui',own=root+'/.artifacts/atlas-cold-343/phase2',lab=own+'/lab',ev=root+'/evidence/v08/atlas-cold-343/phase2';
const req=createRequire(lab+'/package.json'),{chromium}=req('playwright');
const save=(name,value)=>fs.writeFile(ev+'/'+name+'.json',JSON.stringify(value,null,2));
const run=(argv,input='')=>new Promise(resolve=>{let stdout='',stderr='';const p=spawn(argv[0],argv.slice(1),{cwd:lab,env:{...process.env,PLAYWRIGHT_BROWSERS_PATH:own+'/browser-runtime'}});p.stdout.on('data',v=>stdout+=v);p.stderr.on('data',v=>stderr+=v);p.on('close',exitCode=>resolve({argv,exitCode,stdout,stderr}));p.stdin.end(input);});
const server=http.createServer(async(req,res)=>{try{const f=path.join(lab,new URL(req.url,'http://127.0.0.1:26723').pathname);res.setHeader('Content-Type',f.endsWith('.css')?'text/css':f.endsWith('.mjs')?'text/javascript':'text/html');res.end(await fs.readFile(f));}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(resolve=>server.listen(26723,'127.0.0.1',resolve));
let context;const summary=[];
try{
 context=await chromium.launchPersistentContext(own+'/profile-final-tools',{executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,viewport:{width:1440,height:900},args:['--no-sandbox']});
 const page=context.pages()[0];await page.goto('http://127.0.0.1:26723/A/material-preview.html');
 await save('source-warning-rendered-A',await page.evaluate(()=>Object.fromEntries(['body','h1','#records-heading','#record-title','.pui-meta'].map(s=>{const e=document.querySelector(s),c=getComputedStyle(e);return[s,{size:c.fontSize,lineHeight:c.lineHeight,family:c.fontFamily}]}))));
 await page.goto('http://127.0.0.1:26723/C/material-preview.html');await page.locator('[data-record="1"]').click();
 const normalText=await page.locator('body').innerText();const normalCapture=await captureDesign(page,{out:ev+'/capture-normal',title:'Harbour repair detail',notes:'Operated Ellis selection; complete source content, static handoff.'});
 const exported=await context.newPage();await context.setOffline(true);await exported.goto('file://'+ev+'/capture-normal/screen.html');const normalReopened=await exported.locator('body').innerText();await exported.screenshot({path:ev+'/capture-normal/reopened-offline.png'});
 await save('capture-normal-verification',{status:normalCapture.status,textExact:normalText===normalReopened,sourceText:normalText,reopenedText:normalReopened});await exported.close();await context.setOffline(false);
 await page.locator('#edit-record').click();const note=JSON.parse(await fs.readFile(ev+'/live-complete-edit.json','utf8')).input;await page.locator('#edit-meta').fill(note);
 const state=()=>{const e=document.getElementById('edit-meta'),d=document.getElementById('edit-dialog');return{value:e.value,scrollTop:e.scrollTop,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,selectionStart:e.selectionStart,selectionEnd:e.selectionEnd,modal:d.matches(':modal'),backdrop:getComputedStyle(d,'::backdrop').backgroundColor,focusedId:document.activeElement.id};};
 const before=await page.evaluate(state);const capture=await captureDesign(page,{out:ev+'/capture-dialog-replay',title:'Long correction in native modal',notes:'Reproduction of missing backdrop and scroll position; source remains unchanged.'});
 const second=await context.newPage();await context.setOffline(true);await second.goto('file://'+ev+'/capture-dialog-replay/screen.html');const after=await second.evaluate(state);await second.screenshot({path:ev+'/capture-dialog-replay/reopened-offline.png'});await second.close();await context.setOffline(false);
 await save('capture-modal-reproduction',{capture,before,after,completeValueExact:before.value===after.value,scrollPositionExact:before.scrollTop===after.scrollTop,modalAppearanceExact:before.modal===after.modal&&before.backdrop===after.backdrop});
 summary.push({step:'capture',normalTextExact:normalText===normalReopened,completeValueExact:before.value===after.value,sourceScrollTop:before.scrollTop,captureScrollTop:after.scrollTop,sourceModal:before.modal,captureModal:after.modal});
 // Exercise the project-local hook installer and manual PostToolUse replay in an owned fixture.
 const originalSettings={env:{REVIEW_LAB:'343'},hooks:{PostToolUse:[{matcher:'Bash',hooks:[{type:'command',command:'printf keeper'}]}]}};
 await fs.mkdir(lab+'/.claude',{recursive:true});await fs.writeFile(lab+'/.claude/settings.local.json',JSON.stringify(originalSettings,null,2));
 const hook=own+'/skill342/scripts/edit-hook.py';
 await save('hook-install',await run(['python3',hook,'install','--project',lab,'--url','http://127.0.0.1:26723/C/material-preview.html','--runtime-root',lab,'--viewport','390x740','--ready','#main','--axe']));
 const installed=JSON.parse(await fs.readFile(lab+'/.claude/settings.local.json','utf8'));await save('hook-installed-settings',installed);
 const event={hook_event_name:'PostToolUse',tool_name:'Write',tool_input:{file_path:lab+'/C/material-preview.html'}};await save('hook-manual-replay-input',event);
 await save('hook-manual-replay',await run(['python3',hook,'run','--config',lab+'/.productive-ui/edit-hook.json'],JSON.stringify(event)));
 await fs.copyFile(lab+'/.productive-ui/edit-hook-last.json',ev+'/hook-manual-last.json');
 await fs.copyFile(lab+'/.productive-ui/edit-audit.json',ev+'/hook-manual-audit.json');
 await save('hook-remove',await run(['python3',hook,'remove','--project',lab]));
 const restored=JSON.parse(await fs.readFile(lab+'/.claude/settings.local.json','utf8'));
 await save('hook-settings-restoration',{original:originalSettings,installed,restored,exact:JSON.stringify(originalSettings)===JSON.stringify(restored),invocation:'Manual replay of documented Claude PostToolUse payload; current host is webcodex, not an observed Claude host event.'});
 summary.push({step:'hook-manual-replay',settingsRestoredExact:JSON.stringify(originalSettings)===JSON.stringify(restored)});
 // Reuse the documented page-level editorial reader with the required browser.
 const source=await fs.readFile(own+'/publication/repair-handoffs.svg','utf8');
 const editorial=await measureEditorial(page,{format:'svg',source_path:own+'/publication/repair-handoffs.svg',source_text:source,editorial_map:{id:'repair-handoffs',viewport:{width:1000,height:650}}});
 await save('editorial-reader-native',editorial);await page.screenshot({path:ev+'/editorial-native.png'});
 await save('diagram-actual-labels',await page.evaluate(()=>[...document.querySelectorAll('[data-diagram-node]')].map(g=>{const r=g.querySelector('rect').getBoundingClientRect(),t=g.querySelector('text').getBoundingClientRect();return{id:g.id,label:g.querySelector('text').textContent,node:{x:r.x,y:r.y,width:r.width,height:r.height},text:{x:t.x,y:t.y,width:t.width,height:t.height},inside:t.left>=r.left&&t.right<=r.right&&t.top>=r.top&&t.bottom<=r.bottom}})));
 await page.goto('file://'+own+'/publication/repair-handoffs-export.svg');await page.screenshot({path:ev+'/publication-standalone-svg.png'});
 const exportedLabels=await page.locator('text').allTextContents();await save('publication-svg-reopened',{labels:exportedLabels,svgCount:await page.locator('svg').count(),externalLinks:await page.evaluate(()=>[...document.querySelectorAll('[href],[src]')].map(e=>e.getAttribute('href')||e.getAttribute('src')).filter(x=>/^https?:/.test(x)))});
 summary.push({step:'editorial-native',nodes:editorial.pages[0].nodes.length,edges:editorial.pages[0].edges.length});
 await save('final-tools-summary',summary);console.log(JSON.stringify(summary));
}catch(error){await save('final-tools-first-failure',{error:String(error),stack:error.stack,summary});throw error}
finally{if(context)await context.close();await new Promise(resolve=>server.close(resolve));}
