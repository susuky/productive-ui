import {connect,capture,note,fs,path,evidence,root} from './review-lib.mjs';
const {context,page}=await connect();fs.mkdirSync(evidence+'/downloads',{recursive:true});
const receipts=[];
async function downloadOriginal(name){
 const promise=page.waitForEvent('download');await page.getByRole('button',{name:'Download original '+name,exact:true}).click();
 const d=await promise;const dest=evidence+'/downloads/'+name;await d.saveAs(dest);
 receipts.push({name,suggested:d.suggestedFilename(),failure:await d.failure(),bytes:fs.statSync(dest).size});
 const filePage=await context.newPage();await filePage.goto('file://'+dest);await filePage.locator('img').waitFor();
 receipts.at(-1).opened=await filePage.locator('img').evaluate(e=>({complete:e.complete,width:e.naturalWidth,height:e.naturalHeight}));
 await filePage.screenshot({path:evidence+'/22-opened-'+name});await filePage.close();
 await page.getByRole('button',{name:'Close',exact:true}).last().click();
}
await downloadOriginal('bench-setup-avery.png');
for(const [session,name] of [['Cold205 — low-bar squat progression','squat-setup-205.png'],['Mixed C — travel gym, different plates','hotel-carry-route-avery.png']]){
 await page.getByRole('button',{name:'Back to list',exact:true}).click();
 await page.getByText(session,{exact:true}).click();
 await page.getByRole('button',{name:'Workout attachments · 1',exact:true}).click();
 await capture(page,'22-media-'+name.replace('.png',''));
 await downloadOriginal(name);
}
note('22-native-original-downloads',receipts);
await page.getByRole('button',{name:'Back to list',exact:true}).click();
await page.getByText('Lower A — leave this plan unfinished',{exact:true}).click();
const settings=context.pages().find(p=>p.url().startsWith('chrome://settings'));
await settings.locator('#zoomLevel').selectOption('2');
const zoom=[];
for(const [w,h] of [[1440,900],[390,844],[320,568]]){
 await page.setViewportSize({width:w,height:h});
 const field=page.getByRole('textbox',{name:'Set 1 Total weight kg',exact:true}).first();
 await field.focus();await field.scrollIntoViewIfNeeded();
 await capture(page,'23-native-chrome200-'+w);
 zoom.push({outerRequested:{width:w,height:h},...(await page.evaluate(()=>({width:innerWidth,height:innerHeight,devicePixelRatio,visualScale:visualViewport.scale,root:getComputedStyle(document.documentElement).fontSize,focusRect:document.activeElement.getBoundingClientRect().toJSON(),font:getComputedStyle(document.activeElement).fontSize})))});
}
note('23-native-chrome-zoom',zoom);
await settings.locator('#zoomLevel').selectOption('1');await settings.close();await page.setViewportSize({width:1440,height:900});
await page.getByRole('link',{name:'Data and settings',exact:true}).click();
await page.getByRole('button',{name:'Create backup',exact:true}).click();
await page.getByText(/108 records · 3 attachments/).first().waitFor({timeout:30000});
await capture(page,'24-export-ready');
const promise=page.waitForEvent('download');await page.getByRole('button',{name:'Download',exact:true}).first().click();
const d=await promise;const dest=evidence+'/downloads/atlas-export-1.atlas';await d.saveAs(dest);
note('24-export-1-receipt',{suggested:d.suggestedFilename(),path:dest,bytes:fs.statSync(dest).size,failure:await d.failure()});
process.exit(0);
