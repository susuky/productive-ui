const fs=require('fs');
require('./common.cjs')(async ({open,sizes})=>{
for(const size of sizes){
 const p=await open(size), w=size[0], shot=tag=>p.screenshot({path:'output/operated-'+w+'-'+tag+'.png'});
 const act=sel=>p.locator(sel)[w===1440?'click':'tap']();
 await shot('before');
 await act('[data-id="studio-21"]');
 const x=p.locator('[name=x]');
 console.log(w,'before edit',await x.boundingBox(),await p.locator('#paper').boundingBox());
 await x.fill('99'); await x.press('Enter');
 await shot('overlap');
 console.log(w,await p.innerText('#warning'),await p.locator('#paper').boundingBox());
 await act('#undo');await act('#pages button:nth-child(2)');await act('[data-id=desk]');
 await act('#save');await p.reload();await p.waitForSelector('#pages button');console.log(await p.locator('#text').inputValue());
 await act('summary'); const file=p.waitForEvent('download');await act('#export');await (await file).saveAs('output/operated-project-'+w+'.json');
 await p.context().close()
}
});
