import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../after/scripts/audit-interface.mjs';
const root='/home/nvidia/ping/productive-ui';
const a=root+'/.artifacts/skill-refinement-359',e=root+'/evidence/v08/skill-refinement-359/native-chrome200-window';
const extension=root+'/docs/reviews/v08/skill-refinement-359/tools/zoom-extension';
fs.mkdirSync(e,{recursive:true});
const input=JSON.parse(fs.readFileSync(a+'/original-full-day-with-pending.json','utf8'));
const context=await chromium.launchPersistentContext(a+'/native-zoom-window-profile',{
 executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
 headless:false,viewport:{width:1440,height:1000},deviceScaleFactor:1,
 env:{...process.env,DISPLAY:':359'},
 args:['--no-sandbox','--disable-dev-shm-usage','--disable-extensions-except='+extension,'--load-extension='+extension]
});
const result={input,extensionSource:{manifest:fs.readFileSync(extension+'/manifest.json','utf8'),worker:fs.readFileSync(extension+'/worker.js','utf8')},snapshots:[],errors:[]};
let worker;
const snapshot=async(page,name)=>{
 const value=await page.evaluate(()=>({
  state:window.soundingsSnapshot(),editor:document.querySelector('#note-editor').value,
  selection:{start:document.querySelector('#note-editor').selectionStart,end:document.querySelector('#note-editor').selectionEnd,direction:document.querySelector('#note-editor').selectionDirection},
  viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,visualScale:visualViewport.scale},
  documentWidth:document.documentElement.scrollWidth,
  editorFont:getComputedStyle(document.querySelector('#note-editor')).fontSize,
  axes:[...document.querySelectorAll('#plot text')].map(x=>({text:x.textContent,font:getComputedStyle(x).fontSize,rect:x.getBoundingClientRect().toJSON()}))
 }));
 result.snapshots.push({name,...value});return value;
};
try{
 await context.tracing.start({screenshots:true,snapshots:true,sources:true});
 worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');
 const page=await context.newPage();
 page.on('pageerror',error=>result.errors.push(error.message));
 await page.goto('http://127.0.0.1:26960/soundings-after/');
 await page.waitForFunction(()=>window.soundingsSnapshot);
 await page.locator('[data-id="obs-1235"]').click();
 await page.getByRole('button',{name:'Edit note',exact:true}).click();
 const original=input.records.find(x=>x.id==='obs-1235').note;
 assert.equal(await page.locator('#note-editor').inputValue(),original);
 const before=await snapshot(page,'before-native-zoom');
 result.zoom=await worker.evaluate(async()=>{
  const tabs=await chrome.tabs.query({});
  const tab=tabs.find(t=>t.url?.startsWith('http://127.0.0.1:26960/soundings-after/'));
  if(!tab)throw Error('Soundings tab missing');
  await chrome.tabs.setZoom(tab.id,2);
  return {tabId:tab.id,url:tab.url,factor:await chrome.tabs.getZoom(tab.id)};
 });
 await page.waitForFunction(()=>devicePixelRatio===2);
 await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'));
 await page.evaluate(()=>scrollTo(0,0));
 await page.screenshot({path:e+'/first-view.png',fullPage:false});
 execFileSync('import',['-display',':359','-window','root',e+'/native-window-first-view.png']);
 await page.locator('#edit-view').evaluate(el=>el.scrollIntoView({block:'start'}));
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 execFileSync('import',['-display',':359','-window','root',e+'/native-window-active-editor.png']);
 const enlarged=await snapshot(page,'native-200-active-editor');
 assert.equal(result.zoom.factor,2);
 assert.equal(enlarged.viewport.dpr,before.viewport.dpr*2);
 assert.equal(enlarged.viewport.width,before.viewport.width/2);
 assert.ok(enlarged.documentWidth<=enlarged.viewport.width);
 assert.equal(enlarged.editor,original);
 await page.screenshot({path:e+'/active-editor.png',fullPage:false});
 result.renderedAudit=await page.evaluate(auditInterface,{root:'body'});
 result.axe=await new AxeBuilder({page}).analyze();
 const addition='\nNative 200% handover: verify the water reading at the same landing.\n瀏覽器放大兩倍後交班：仍在同一平台複讀。\n';
 await page.locator('#note-editor').press('Control+End');await page.keyboard.insertText(addition);
 assert.equal(await page.locator('#note-editor').inputValue(),original+addition);
 await page.getByRole('button',{name:'Save note',exact:true}).click();
 const saved=await snapshot(page,'saved-at-native-200');
 assert.equal(saved.state.data.records.find(r=>r.id==='obs-1235').note,original+addition);
 await page.getByRole('button',{name:'Undo correction',exact:true}).click();
 const undone=await snapshot(page,'undo-at-native-200');
 assert.equal(undone.state.data.records.find(r=>r.id==='obs-1235').note,original);
 await page.getByRole('button',{name:'Redo correction',exact:true}).click();
 const redone=await snapshot(page,'redo-at-native-200');
 assert.deepEqual(redone.state,saved.state);
 assert.deepEqual(redone.state.drafts,input.drafts);
 await page.reload();await page.waitForFunction(()=>window.soundingsSnapshot);
 const reloaded=await snapshot(page,'reloaded-at-native-200');
 assert.deepEqual(reloaded.state,saved.state);
 result.reloadedZoom=await worker.evaluate(async id=>chrome.tabs.getZoom(id),result.zoom.tabId);
 assert.equal(result.reloadedZoom,2);
 await page.locator('#sheet').evaluate(el=>el.scrollIntoView({block:'start'}));
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await page.screenshot({path:e+'/saved-note.png',fullPage:false});
 execFileSync('import',['-display',':359','-window','root',e+'/native-window-saved-note.png']);
 assert.equal(result.errors.length,0);
 assert.equal(result.axe.violations.length,0);
 assert.equal(result.renderedAudit.findings.length,0);
 result.passed=true;
 console.log(JSON.stringify({passed:true,zoom:result.zoom,before:before.viewport,after:enlarged.viewport,axeViolations:result.axe.violations.length,renderedFindings:result.renderedAudit.findings.length}));
}catch(error){result.error=error.stack;process.exitCode=1;console.error(error.stack);}
finally{
 if(worker&&result.zoom)result.resetZoom=await worker.evaluate(async id=>{await chrome.tabs.setZoom(id,1);return chrome.tabs.getZoom(id)},result.zoom.tabId).catch(error=>({error:error.message}));
 await context.tracing.stop({path:e+'/trace.zip'});
 await context.close();
 result.contextClosed=true;
 fs.rmSync(a+'/native-zoom-window-profile',{recursive:true,force:true});
 result.profileRemoved=true;
 result.imageDimensions=['first-view.png','native-window-first-view.png','active-editor.png','saved-note.png','native-window-active-editor.png','native-window-saved-note.png'].map(name=>{const png=fs.readFileSync(e+'/'+name);return{name,width:png.readUInt32BE(16),height:png.readUInt32BE(20)}});
 fs.writeFileSync(e+'/results.json',JSON.stringify(result,null,2));
}
