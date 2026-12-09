
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {measureWorkspace} from './skill-package/scripts/measure-workspace.mjs';
const root='/home/nvidia/ping/productive-ui';
const ev=root+'/evidence/v08/novice-evolution-329', ar=root+'/.artifacts/novice-evolution-329';
await fs.mkdir(ev+'/captures',{recursive:true});await fs.mkdir(ev+'/downloads',{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
const page=await ctx.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
let result={browser:browser.version(),errors};
async function shot(n){await page.screenshot({path:ev+'/captures/'+n+'.png',fullPage:false});}
async function exp(n){await page.getByRole('button',{name:'資料',exact:true}).click();let w=page.waitForEvent('download');await page.getByRole('button',{name:'匯出完整工作室'}).click();let d=await w;await d.saveAs(ev+'/downloads/'+n+'.json');await page.getByRole('button',{name:'關閉',exact:true}).click();return JSON.parse(await fs.readFile(ev+'/downloads/'+n+'.json','utf8'));}
try{
 await page.goto('http://127.0.0.1:26560/');await shot('before-empty-desktop');
 await page.getByRole('button',{name:'資料',exact:true}).click();await page.locator('#import-native').setInputFiles(ev+'/input-native-work.json');await page.locator('#order-heading').waitFor();
 const initial=await exp('before-native');const original=JSON.parse(await fs.readFile(ev+'/input-native-work.json','utf8'));
 result.nativeOriginalEqual=JSON.stringify(initial)===JSON.stringify(original);
 await page.evaluate(()=>window.scrollTo(0,0));await shot('before-desktop');
 result.desktop=await page.evaluate(measureWorkspace,{workspace:'#sheet',records:'.roll',text:'.roll .long'});
 for(const width of [390,320]){await page.setViewportSize({width,height:844});await page.evaluate(()=>window.scrollTo(0,0));await shot('before-'+width);result['view'+width]=await page.evaluate(measureWorkspace,{workspace:'#sheet',records:'.roll',text:'.roll .long'});}
 await page.setViewportSize({width:1440,height:1000});
 await page.getByRole('button',{name:'修改第 1 卷要求'}).click();await shot('before-correction');
 result.correctionValue=await page.locator('textarea[name="notes-roll-portra"]').inputValue();
 await page.getByRole('button',{name:'儲存工作單'}).click();
 const nochange=await exp('before-nochange');result.noChangeHistory=nochange.state.history.length;result.noChangeOrders=JSON.stringify(nochange.state.orders)===JSON.stringify(original.state.orders);
 await page.locator('#step-roll-portra').click();
 await page.getByRole('button',{name:'修改第 1 卷要求'}).click();await page.locator('textarea[name="notes-roll-portra"]').press('End');await page.locator('textarea[name="notes-roll-portra"]').press('Control+End');await page.locator('textarea[name="notes-roll-portra"]').pressSequentially(' 保留原片編號。');
 await page.getByRole('button',{name:'儲存工作單'}).click();
 await page.locator('.history summary').click();await page.getByRole('button',{name:'撤回這次進度'}).click();
 const operated=await exp('before-operated');result.stageUndoKeepsNote=operated.state.orders.find(o=>o.id==='order-lin').rolls[0].notes.endsWith(' 保留原片編號。');result.stageAfterUndo=operated.state.orders.find(o=>o.id==='order-lin').rolls[0].stage;
 const ref=await ctx.newPage();try{await ref.goto('https://ui.oiloil.org/en/works/vesper/',{waitUntil:'domcontentloaded',timeout:25000});await ref.screenshot({path:ev+'/captures/reference-vesper-desktop.png'});result.reference={title:await ref.title(),text:(await ref.locator('body').innerText()).slice(0,3500)};const frames=ref.frames();result.reference.frames=frames.map(f=>f.url());}catch(e){result.reference={failure:e.message}}await ref.close();
 result.completed=true;
}catch(e){result.failure=e.stack;await shot('before-first-failure');throw e}
finally{await fs.writeFile(ev+'/before-observations.json',JSON.stringify(result,null,2));await browser.close();console.log(JSON.stringify(result,null,2));}
