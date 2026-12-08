const assert=require('node:assert/strict');
await page.setViewportSize({width:1440,height:960});
await importNative('evidence/v08/borrowed-refinement-256/candidate/downloads/008-legacy-reservation-full-lifecycle-24-legacy-restored-next-edit.json');
const observations=[];
for(const [id,person] of [['T03','吳書婷'],['T07','陳宜庭']]){
 await page.locator('[data-select="'+id+'"]').click();
 const history=page.locator('#detail .history');if(!await history.evaluate(e=>e.open))await history.locator(':scope > summary').press('Enter');
 const entries=history.locator('.history-entry').filter({has:page.locator('.previous-loan')});
 const count=await entries.count();assert.ok(count>0);
 for(let i=0;i<count;i++){const entry=entries.nth(i);if(!await entry.evaluate(e=>e.open))await entry.locator(':scope > summary').press('Enter');const previous=entry.locator('.previous-loan');if(!await previous.evaluate(e=>e.open))await previous.locator(':scope > summary').press('Enter');assert.equal(await previous.locator(':scope > summary').innerText(),'更正前');}
 await entries.first().scrollIntoViewIfNeeded();const capture=await snap(id+'-same-name-summary');
 observations.push({toolId:id,person,previousSummaries:await entries.locator('.previous-loan > summary').allInnerTexts(),capture:capture.capture});
}
await importNative('evidence/v08/borrowed-refinement-256/addendum/candidate/downloads/002-legacy-name-visible-after-addendum-02-name-corrected.json');
return {classification:'rendering branch inspection of existing native exports',observations,restoredNameCorrectionExport:true};