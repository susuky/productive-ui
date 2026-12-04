import {chromium} from 'playwright';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {measureWorkspace} from '../../../../../skills/productive-ui/scripts/measure-workspace.mjs';
import {auditInterface} from '../../../../../skills/productive-ui/scripts/audit-interface.mjs';
const arm=process.argv[2]||'before',port=process.argv[3]||'5842';
const out=resolve('docs/studies/squoosh/v08/iteration-2');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const results=[];
async function baselineDownload(page,label){
 await mkdir(out+'/downloads',{recursive:true});const pending=page.waitForEvent('download');await page.locator('a[download]').last().click();const file=await pending,path=out+'/downloads/before-'+label+'-'+file.suggestedFilename();await file.saveAs(path);const bytes=await readFile(path);
 const decoded=await page.evaluate(async b64=>{const raw=atob(b64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);const image=await createImageBitmap(new Blob([bytes]));return {width:image.width,height:image.height}},bytes.toString('base64'));
 return {filename:file.suggestedFilename(),path:path.slice(out.length+1),bytes:bytes.length,...decoded};
}
async function metrics(page){
 const geometry=await page.evaluate(()=>{
 const b=el=>{const r=el.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
 const canvas=document.querySelector('two-up canvas'),stage=document.querySelector('two-up'),toolbar=document.querySelector('[aria-label="Fit image"]').closest('[class*="_controls_"]'),panels=[...document.querySelectorAll('[data-fit-panel]')],img=b(canvas),bar=b(toolbar),p=panels.map(b);
 const slider=stage.querySelector('[role=slider]'),thumb=b(slider.firstElementChild),thumbHit=document.elementFromPoint(thumb.left+thumb.width/2,thumb.top+thumb.height/2);
 let reached=0;for(let y=0;y<5;y++)for(let x=0;x<5;x++){const hit=document.elementFromPoint(img.left+img.width*(x+.5)/5,img.top+img.height*(y+.5)/5);if(hit&&stage.contains(hit))reached++}
 const bandTop=bar.bottom,bandBottom=Math.min(innerHeight,...p.map(x=>x.top)),bandHeight=Math.max(0,bandBottom-bandTop);
 return {image:img,imageHitTest:{method:'5x5-elementFromPoint-inside-image',reachablePoints:reached,sampleCount:25,reachablePercent:reached*4,visualCoverage:'not-measured'},divider:{thumb,reachable:!!thumbHit&&slider.contains(thumbHit),value:slider.getAttribute('aria-valuenow')},stage:b(stage),toolbar:bar,panels:p,unobstructedBand:innerWidth<600?{top:bandTop,bottom:bandBottom,height:bandHeight}:null,imageHeightInsideBand:innerWidth<600?Math.max(0,Math.min(img.bottom,bandBottom)-Math.max(img.top,bandTop)):null,scale:canvas.getBoundingClientRect().width/parseFloat(canvas.style.width),fitPressed:document.querySelector('[aria-label="Fit image"]').getAttribute('aria-pressed'),pageOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),visibleControls:[...document.querySelectorAll('button,select,input,a[download]')].filter(x=>x.getClientRects().length&&!x.closest('[inert]')).map(x=>({tag:x.tagName,name:x.getAttribute('aria-label')||x.getAttribute('title')||x.name||x.textContent.trim().slice(0,35),rect:b(x)}))};
 });
 return {...geometry,workspace:await page.evaluate(measureWorkspace,{workspace:'two-up'}).catch(e=>({measurementError:e.message})),audit:await page.evaluate(auditInterface,{})};
}
try{
 for(const[name,viewport]of[['phone',{width:390,height:640}],['short',{width:320,height:568}],['desktop',{width:1440,height:900}]]){
 const context=await browser.newContext({viewport,isMobile:name!=='desktop',hasTouch:name!=='desktop',deviceScaleFactor:1,acceptDownloads:true,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+port,{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:/Large photo/}).click();
 await page.locator('two-up canvas').first().waitFor({state:'visible',timeout:60000});
 await page.waitForFunction(()=>[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length>=2,null,{timeout:90000});
 const dismiss=page.locator('snack-bar button').first();if(await dismiss.isVisible())await dismiss.click();
 await page.getByRole('button',{name:'Fit image',exact:true}).click();await page.waitForTimeout(1700);
 const fitted=await metrics(page);
 await page.screenshot({path:out+'/'+arm+'-'+name+'-fitted.jpg',quality:90});
 if(name!=='desktop'){await page.locator('[data-panel-toggle]').last().click();await page.waitForTimeout(400)}
 const input=page.locator('input[name="quality"]').last();const href=await page.locator('a[download]').last().getAttribute('href');
 await input.fill('55');await input.dispatchEvent('input');
 await page.waitForFunction(old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a.href.startsWith('blob:')&&a.href!==old},href,{timeout:90000});
 await page.waitForTimeout(150);
 const settings=await metrics(page);
 await page.screenshot({path:out+'/'+arm+'-'+name+'-settings.jpg',quality:90});
 results.push({device:name,viewport,fitted,settings,errors});console.log(name,JSON.stringify({fitted:fitted.image,settingsBand:settings.unobstructedBand,imageHeightInsideBand:settings.imageHeightInsideBand,controls:settings.visibleControls.map(c=>c.name)}));
 if(arm==='before'&&name==='desktop'){
 const downloads=[await baselineDownload(page,'quality55')],format=page.locator('select').filter({has:page.locator('option').filter({hasText:/^WebP$/})}).last();
 const prior=await page.locator('a[download]').last().getAttribute('href');await format.selectOption({label:'WebP'});await page.waitForFunction(old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a.href.startsWith('blob:')&&a.href!==old},prior,{timeout:90000});
 const previous=await page.locator('a[download]').last().getAttribute('href');await page.locator('input[name="quality"]').last().fill('65');await page.waitForFunction(old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a.href.startsWith('blob:')&&a.href!==old},previous,{timeout:90000});downloads.push(await baselineDownload(page,'quality65'));results.at(-1).downloads=downloads;
 }
 await context.close();
 }
}finally{await browser.close();await writeFile(out+'/'+arm+'-composition.json',JSON.stringify(results,null,2)+'\n')}
