
import {chromium} from 'playwright';import fs from 'node:fs/promises';import path from 'node:path';
const root=process.cwd(),E=path.join(root,'evidence/v08/sole-skill-cold-317'),D=path.join(root,'docs/reviews/v08/sole-skill-cold-317'),A=path.join(root,'.artifacts/sole-skill-cold-317');
await fs.mkdir(E+'/captures',{recursive:true});await fs.mkdir(E+'/downloads',{recursive:true});
const result={started:new Date().toISOString(),errors:[],events:[]};const log=(n,v)=>{result.events.push({at:new Date().toISOString(),name:n,value:v});console.log(n,JSON.stringify(v))};
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
await ctx.tracing.start({screenshots:true,snapshots:true});
const page=await ctx.newPage();page.on('pageerror',e=>result.errors.push(e.message));
try{
 await page.goto('https://ui.oiloil.org/en/works/vesper/',{waitUntil:'domcontentloaded',timeout:45000});
 await page.screenshot({path:E+'/captures/reference-vesper-desktop.png'});log('reference',{url:page.url(),text:(await page.locator('body').innerText()).slice(0,9000),frames:page.frames().map(f=>f.url())});
 const referenceFrame=page.frames().find(f=>f.url().includes('/live/'));log('reference-live-text',await referenceFrame.locator('body').innerText());const attention=referenceFrame.getByRole('button',{name:/attention/i}).first();if(await attention.count()){await attention.click();await page.screenshot({path:E+'/captures/reference-vesper-attention.png'});log('reference-attention',(await page.locator('body').innerText()).slice(0,9000))}
}catch(e){log('reference-first-attempt',{error:e.message})}
try{
 await page.goto('http://127.0.0.1:26400/');await page.getByRole('button',{name:'資料',exact:true}).click();
 await page.locator('#import-native').setInputFiles(E+'/input-native-work.json');await page.waitForSelector('#order-heading');await page.waitForTimeout(350);
 await page.screenshot({path:E+'/captures/first-desktop-1440.png'});log('first-desktop',{title:await page.locator('#order-heading').innerText(),text:await page.locator('#sheet').innerText(),bodyWidth:await page.evaluate(()=>document.documentElement.scrollWidth)});
 await page.getByRole('button',{name:'編輯工作單',exact:true}).click();
 await page.screenshot({path:E+'/captures/first-editor-1440.png'});log('editor-first-values',await page.locator('#order-form').evaluate(f=>Object.fromEntries([...new FormData(f)])));
 await page.getByRole('button',{name:'儲存工作單',exact:true}).click();await page.waitForSelector('#dialog',{state:'hidden'});log('unchanged-save','completed');
 await page.goto('http://127.0.0.1:26400/?route=queue');await page.waitForSelector('#order-heading');await page.screenshot({path:E+'/captures/route-b-desktop-1440.png'});
 await page.getByRole('button',{name:'編輯工作單',exact:true}).click();await page.screenshot({path:E+'/captures/route-b-editor-1440.png'});await page.getByRole('button',{name:'關閉',exact:true}).click();
 await page.goto('http://127.0.0.1:26400/');await page.waitForSelector('#order-heading');
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:E+'/captures/first-phone-390.png'});
 await page.setViewportSize({width:320,height:568});await page.screenshot({path:E+'/captures/first-phone-320.png'});await page.getByRole('button',{name:'編輯工作單',exact:true}).click();await page.screenshot({path:E+'/captures/first-editor-320.png'});await page.getByRole('button',{name:'關閉',exact:true}).click();
 await page.getByRole('button',{name:'資料',exact:true}).click();const dp=page.waitForEvent('download');await page.getByRole('button',{name:'匯出完整工作室',exact:true}).click();const dl=await dp;await dl.saveAs(E+'/downloads/first-native.json');log('first-native-download',{name:dl.suggestedFilename(),nativePath:await dl.path(),failure:await dl.failure(),bytes:(await fs.stat(E+'/downloads/first-native.json')).size});await page.getByRole('button',{name:'關閉',exact:true}).click();
 await fs.cp(D+'/app',D+'/first-source',{recursive:true,errorOnExist:true,force:false});log('first-source-frozen',new Date().toISOString());
}catch(e){result.failure=e.stack;await page.screenshot({path:E+'/captures/initial-failure.png'}).catch(()=>{});console.error(e)}
finally{await ctx.tracing.stop({path:E+'/initial-trace-qualified.zip'});await browser.close();await fs.writeFile(E+'/initial-observations-qualified.json',JSON.stringify(result,null,2))}
