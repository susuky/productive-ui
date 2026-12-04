import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const arm=process.argv[2]||'before',out=resolve('docs/studies/squoosh/v08');
const app=resolve(arm==='before'?'.artifacts/world-class-v07/squoosh':'.artifacts/v08/squoosh');
const port=arm==='before'?5821:5822,url='http://127.0.0.1:'+port;
const server=spawn(app+'/node_modules/.bin/serve',['--listen','tcp://127.0.0.1:'+port,'--config',app+'/serve.json',app+'/build'],{stdio:'ignore'});
await mkdir(out,{recursive:true});
const report={arm,startedAt:new Date().toISOString(),results:[],errors:[]};
let browser;
async function rects(page){return page.locator('two-up').evaluate(el=>{
 const b=x=>{const r=x.getBoundingClientRect();return{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
 const stage=b(el),[canvas,right]=el.querySelectorAll('canvas'),image=b(canvas),other=b(right),controls=b(document.querySelector('[class*="_controls_"]'));
 return{stage,image,other,scale:canvas.getBoundingClientRect().width/parseFloat(canvas.style.width),contained:image.left>=stage.left-1&&image.top>=stage.top-1&&image.right<=stage.right+1&&image.bottom<=stage.bottom+1,overflow:document.documentElement.scrollWidth-innerWidth,toolbarHeight:controls.height,fitPressed:document.querySelector('[aria-label="Fit image"]')?.getAttribute('aria-pressed')};
})}
async function record(page,name){const r=await rects(page);report.results.push({name,...r});await page.screenshot({path:out+'/'+arm+'-'+name+'.jpg',quality:87});return r}
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:process.env.BROWSER_CHANNEL==='chromium'?{}:{channel:process.env.BROWSER_CHANNEL||'chrome'}),args:['--no-sandbox','--disable-dev-shm-usage']});
 const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 await page.goto(url);await page.getByRole('button',{name:/Large photo/}).click();
 await page.locator('two-up canvas').first().waitFor({state:'visible',timeout:45000});
 await page.waitForFunction(()=>[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length>=2,null,{timeout:60000});
 const dismiss=page.locator('snack-bar button').first();if(await dismiss.isVisible())await dismiss.click();
 await page.getByRole('button',{name:'Fit image',exact:true}).click();await page.waitForTimeout(700);
 await record(page,'desktop-fitted');
 await page.setViewportSize({width:390,height:640});await page.waitForTimeout(1000);
 const phone=await record(page,'phone-after-resize');
 await page.getByRole('button',{name:'Fit image',exact:true}).click();await page.waitForTimeout(700);
 await record(page,'phone-manually-fitted');
 await page.getByRole('button',{name:'Rotate',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('two-up canvas')?.width===2592,null,{timeout:30000});await page.waitForTimeout(600);
 const rotated=await record(page,'phone-after-rotate');
 await page.getByRole('button',{name:'Fit image',exact:true}).click();await page.waitForTimeout(500);
 await page.getByRole('button',{name:'Zoom in',exact:true}).click();await page.waitForTimeout(200);
 const manual=await record(page,'manual-zoom');
 await page.setViewportSize({width:390,height:570});await page.waitForTimeout(600);
 const manualResized=await record(page,'manual-zoom-resized');
 report.manualScalePreserved=Math.abs(manual.scale-manualResized.scale)<.002;
 const link=page.locator('a[download]').last(),pending=page.waitForEvent('download');await link.click();const file=await pending,data=await readFile(await file.path());report.download={filename:file.suggestedFilename(),bytes:data.length};
 report.automaticFit={phoneAfterResize:phone.contained,phoneAfterRotate:rotated.contained};
 if(arm==='after'){assert(phone.contained,'Fitted photograph must stay visible after changing viewport');assert(rotated.contained,'Fitted photograph must stay visible after rotation');assert(report.manualScalePreserved,'Manual zoom must remain manual');assert.equal(phone.fitPressed,'true');assert.equal(rotated.fitPressed,'true');assert.equal(manual.fitPressed,'false');assert.equal(phone.toolbarHeight,report.results.find(x=>x.name==='phone-manually-fitted').toolbarHeight);assert(data.length>0);assert.deepEqual(report.errors,[])}
 report.passed=true;
}catch(e){report.passed=false;report.error=e.stack;process.exitCode=1}
finally{if(browser)await browser.close();server.kill();report.completedAt=new Date().toISOString();await writeFile(out+'/'+arm+'-results.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report))}
