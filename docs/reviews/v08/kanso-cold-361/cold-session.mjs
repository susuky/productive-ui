import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import {runFullReadback} from './readback.mjs';
const base='/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361';
const art='/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-361';
const log=x=>fs.appendFileSync(base+'/cold-persistent-events.jsonl',JSON.stringify({...x,at:new Date().toISOString()})+'\n');
let context;
try {
 context=await chromium.launchPersistentContext(art+'/profile-A',{headless:false,executablePath:'/usr/bin/google-chrome',viewport:{width:1440,height:900},offline:true,downloadsPath:art+'/cold-downloads',env:{...process.env,DISPLAY:':361'},args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
 const page=context.pages()[0];page.setDefaultTimeout(12000);
 const urls=context.pages().map(p=>p.url());if(urls.some(u=>u!=='about:blank'))throw Error('Premature navigation '+JSON.stringify(urls));
 log({event:'blank-before-navigation',urls,online:await page.evaluate(()=>navigator.onLine)});
 page.on('requestfailed',r=>log({event:'network-failed',url:r.url(),failure:r.failure()}));
 page.on('response',r=>log({event:'response',url:r.url(),status:r.status(),sw:r.fromServiceWorker()}));
 await page.goto('http://127.0.0.1:26980/?note=0ab1f196-0b98-4a83-8cec-789971af084f',{waitUntil:'domcontentloaded'});
 await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
 const firstOnline=await page.evaluate(()=>navigator.onLine);log({event:'opened-offline',online:firstOnline,url:page.url()});
 await page.screenshot({path:base+'/screens/022-persistent-cold-open.jpg',quality:85});
 log({event:'navigator-flag-observation',online:firstOnline,serverProcessStopped:true,contextOfflineRequested:true});
 const extra='離線交接補記：報到桌離開前，先把未完成問題整理成三欄：需要回覆的人、要問的具體問題、最晚回覆時間。入口沒有確定前，簡訊草稿維持未送出。';
 const editor=page.getByRole('textbox',{name:'筆記內容',exact:true});
 await editor.click();await page.keyboard.press('Control+End');await page.keyboard.press('Enter');await page.keyboard.insertText(extra);await page.keyboard.press('Control+s');
 await page.waitForTimeout(800);
 await page.reload({waitUntil:'domcontentloaded'});await editor.waitFor();
 const read=await editor.innerText();
 log({event:'offline-real-work-reloaded',online:await page.evaluate(()=>navigator.onLine),textPreserved:read.includes(extra),text:read});
 if(!read.includes(extra))throw Error('Offline work missing after reload');
 await page.screenshot({path:base+'/screens/023-offline-work-reloaded.jpg',quality:85});
 const full=await runFullReadback(page,'cold-full-ui',base+'/native-A-pre-cold-workspace.json',base);
 await page.getByRole('button',{name:'快速記錄 · 草稿',exact:true}).click();
 const source=JSON.parse(fs.readFileSync(base+'/native-A-pre-cold-workspace.json','utf8'));
 const draft=await page.getByRole('textbox',{name:'快速記錄內容',exact:true}).inputValue();
 const dp=page.waitForEvent('download');await page.getByRole('link',{name:'下載 original-unsaved-draft-attachment.txt',exact:true}).click();const dd=await dp;await dd.saveAs(base+'/cold-original-draft-attachment.txt');
 log({event:'offline-original-draft',exact:draft===source.captureDrafts[0].data.text,text:draft});
 await page.keyboard.press('Escape');
 async function exportNative(file){
  await page.getByRole('button',{name:'設定',exact:true}).click();const p=page.waitForEvent('download');await page.getByRole('button',{name:'匯出工作空間',exact:true}).click();const d=await p;await d.saveAs(base+'/'+file);log({event:'native-export',file});
 }
 await exportNative('native-A-offline-work.zip');
 fs.writeFileSync(base+'/cold-ready-to-sync.json',JSON.stringify({full,extra,online:await page.evaluate(()=>navigator.onLine),time:new Date().toISOString()},null,2));
 log({event:'all-read-before-sync',full});
 while(!fs.existsSync(base+'/cold-server-ready.json'))await new Promise(r=>setTimeout(r,1000));
 await context.setOffline(false);await page.waitForTimeout(2200);
 await page.getByRole('button',{name:'所有筆記',exact:true}).click();
 await page.locator('.note-list').evaluate(e=>e.scrollTop=0);
 await page.locator('[data-note-id="0ab1f196-0b98-4a83-8cec-789971af084f"]').click();
 await page.waitForTimeout(1000);
 await page.keyboard.press('Control+s');await page.waitForTimeout(800);
 const synced=await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();
 log({event:'online-after-full-read',online:await page.evaluate(()=>navigator.onLine),offlineTextPreserved:synced.includes(extra),text:synced});
 await exportNative('native-A-after-offline-sync.zip');
 await page.screenshot({path:base+'/screens/024-after-offline-sync.jpg',quality:85});
 fs.writeFileSync(base+'/cold-persistent-completed.json',JSON.stringify({full,offlineTextPreserved:synced.includes(extra),completed:new Date().toISOString()},null,2));
 await context.close();
 console.log('COLD_COMPLETED');
} catch(error) {
 log({event:'first-failure',error:String(error),stack:error.stack});
 if(context){try{await context.pages()[0].screenshot({path:base+'/screens/cold-persistent-first-failure.jpg',quality:85});}catch{}await context.close();}
 console.error(error);process.exitCode=1;
}