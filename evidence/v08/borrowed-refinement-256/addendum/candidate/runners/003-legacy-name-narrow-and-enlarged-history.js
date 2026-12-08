const assert=require('node:assert/strict'),helper=await import('file://'+ev+'/test-helpers/text-enlargement.mjs');
const observations=[];
const measure=async()=>page.evaluate(()=>{const d=document.querySelector('#detail-dialog'),body=document.querySelector('#mobile-detail'),previous=body.querySelector('.previous-loan > summary'),close=document.querySelector('[aria-label="返回工具清單"]');const r=close?.getBoundingClientRect();return {pageHorizontalOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),dialogHorizontalOverflow:Math.max(0,d.scrollWidth-d.clientWidth),detailHorizontalOverflow:Math.max(0,body.scrollWidth-body.clientWidth),previousSummary:previous?.innerText,summaryHorizontalOverflow:previous?Math.max(0,previous.scrollWidth-previous.clientWidth):null,closeVisible:!!r&&r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight};});
for(const viewport of [{width:390,height:844},{width:320,height:568}]){
 await page.setViewportSize(viewport);await page.locator('[data-select="T02"]').click();
 const history=page.locator('#mobile-detail .history');if(!await history.evaluate(e=>e.open))await history.locator(':scope > summary').press('Enter');
 const entry=history.locator('.history-entry').filter({hasText:'更正預約 · 戴雨桐'});
 if(!await entry.evaluate(e=>e.open))await entry.locator(':scope > summary').press('Enter');
 const previous=entry.locator('.previous-loan');if(!await previous.evaluate(e=>e.open))await previous.locator(':scope > summary').press('Enter');
 await entry.scrollIntoViewIfNeeded();const capture=await snap(viewport.width+'-name-history');
 const geometry=await measure();assert.equal(geometry.previousSummary,'更正前 · 戴雨彤');assert.equal(geometry.pageHorizontalOverflow,0);assert.equal(geometry.dialogHorizontalOverflow,0);assert.equal(geometry.detailHorizontalOverflow,0);assert.equal(geometry.summaryHorizontalOverflow,0);
 observations.push({viewport,capture:capture.capture,geometry});
 await page.getByRole('button',{name:'返回工具清單',exact:true}).click();
}
await page.setViewportSize({width:390,height:844});await page.locator('[data-select="T02"]').click();
const history=page.locator('#mobile-detail .history');if(!await history.evaluate(e=>e.open))await history.locator(':scope > summary').press('Enter');
const entry=history.locator('.history-entry').filter({hasText:'更正預約 · 戴雨桐'});if(!await entry.evaluate(e=>e.open))await entry.locator(':scope > summary').press('Enter');
const previous=entry.locator('.previous-loan');if(!await previous.evaluate(e=>e.open))await previous.locator(':scope > summary').press('Enter');
const enlarged=await page.evaluate(helper.enlargeText,{factor:2,includeRoot:true});
await previous.locator(':scope > summary').press('Enter');await previous.locator(':scope > summary').press('Enter');await entry.scrollIntoViewIfNeeded();
const capture=await snap('390-root-text-200-name-history'),geometry=await measure(),settled=await page.evaluate(helper.observeEnlargedText,'after-native-previous-toggle');
assert.ok(settled.complete&&settled.settled);assert.equal(geometry.pageHorizontalOverflow,0);assert.equal(geometry.dialogHorizontalOverflow,0);assert.equal(geometry.detailHorizontalOverflow,0);assert.equal(geometry.summaryHorizontalOverflow,0);
observations.push({viewport:{width:390,height:844},textScale:2,capture:capture.capture,geometry,enlarged,settled});
await page.getByRole('button',{name:'返回工具清單',exact:true}).click();const closeWorked=!await page.locator('#detail-dialog').evaluate(e=>e.open);assert.ok(closeWorked);
await page.evaluate(helper.restoreText);return {observations,closeWorked};