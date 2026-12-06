import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {captureDesign as before} from '../../../../evidence/v08/skill-evolution-121/capture-before.mjs';
import {captureDesign as candidate} from '../../../../evidence/v08/skill-evolution-121/capture-candidate.mjs';
const R='/home/nvidia/ping/productive-ui',E=R+'/evidence/v08/skill-evolution-121',W=R+'/.artifacts/skill-evolution-121';
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const fixturePath=R+'/evidence/v08/ordinary-evolution-116/stillwork-B-final-offline-native.json';
const fixture=JSON.parse(await fs.readFile(fixturePath,'utf8'));
const note=fixture.workspace.notes.find(x=>x.id===fixture.workspace.selectedNote);
const result={at:new Date().toISOString(),fixture:fixturePath,fullNote:note,cases:[]};
const profile=path.join(W,'owned-cdp-profile');
await fs.mkdir(profile,{recursive:true});
const child=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=24246','--window-size=1440,960','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let cdp,regular;
try{
 let endpoint;
 for(let i=0;i<75;i++){try{const r=await fetch('http://127.0.0.1:24246/json/version');if(r.ok){endpoint=await r.json();break;}}catch{}await wait(200);}
 assert(endpoint?.webSocketDebuggerUrl);
 cdp=await chromium.connectOverCDP('http://127.0.0.1:24246');
 regular=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox']});
 const regularContext=await regular.newContext({viewport:{width:1440,height:960}});
 for(const [name,context] of [['cdp',cdp.contexts()[0]],['configured',regularContext]]){
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:19544/demo/',{waitUntil:'networkidle'});
  await page.getByLabel('Workspace backup',{exact:true}).click();
  const pending=page.waitForEvent('filechooser');
  await page.getByRole('button',{name:'Import backup',exact:true}).click();
  await(await pending).setFiles(fixturePath);
  await page.getByRole('button',{name:'Import workspace',exact:true}).click();
  await page.getByRole('button',{name:'Documents',exact:true}).filter({visible:true}).click();
  assert.equal(await page.locator('#note-body').inputValue(),note.body);
  assert.equal(await page.locator('#note-title').inputValue(),note.title);
  const observed=await page.evaluate(()=>({width:innerWidth,height:innerHeight}));
  const configured=page.viewportSize();
  const original=await before(page,{out:path.join(E,name+'-before'),title:'Complete operated Stillwork document'});
  const fixed=await candidate(page,{out:path.join(E,name+'-candidate'),title:'Complete operated Stillwork document'});
  if(name==='cdp'){assert.equal(configured,null);assert.equal(original.viewport,null);}
  else assert.deepEqual(original.viewport,observed);
  assert.deepEqual(fixed.viewport,observed);
  assert.deepEqual(fixed.roles,original.roles);
  assert.deepEqual(fixed.embedded,original.embedded);
  assert.deepEqual(fixed.failed,original.failed);
  assert.deepEqual(fixed.warnings,original.warnings);
  assert.equal(await page.locator('#note-body').inputValue(),note.body);
  const offline=await regular.newContext({viewport:observed,offline:true});
  const staticPage=await offline.newPage();
  await staticPage.goto('file://'+path.join(E,name+'-candidate/screen.html'),{waitUntil:'load'});
  assert.equal(await staticPage.locator('#note-body').inputValue(),note.body);
  assert.equal(await staticPage.locator('#note-title').inputValue(),note.title);
  await staticPage.screenshot({path:path.join(E,name+'-offline.png'),fullPage:true});
  await offline.close();await page.close();
  result.cases.push({name,configuredViewport:configured,actualViewport:observed,beforeViewport:original.viewport,afterViewport:fixed.viewport,fullTitleAndNoteExact:true,nativeInputUnchanged:true,offlineStaticFullTitleAndNoteExact:true,typeRolesAndEmbeddedResourcesUnchanged:true});
 }
 result.passed=true;
} finally {
 if(regular)await regular.close();
 if(cdp)await cdp.close();
 child.kill('SIGTERM');
 await Promise.race([new Promise(r=>child.once('exit',r)),wait(3000)]);
 if(child.exitCode===null)child.kill('SIGKILL');
 await fs.rm(profile,{recursive:true,force:true});
 result.ownedBrowserPid=child.pid;result.ownedProfileRemoved=true;
 await fs.writeFile(path.join(E,'viewport-native-replay.json'),JSON.stringify(result,null,2)+'\n');
}
console.log(JSON.stringify(result,null,2));
