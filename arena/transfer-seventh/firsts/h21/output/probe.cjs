require('./host.cjs')(async open=>{
for(const w of [320,1440,390]){
const {page,context,w:width,shot,pick,tap,menu,drag,info,mobile}=await open(w);
try{
 await pick('input/fixtures/harbor-draft.json');
 console.log('opened',await info());await shot('start');
 if(!mobile){await page.keyboard.press('Tab');console.log('tab',await info());await page.keyboard.press('Tab');console.log('tab2',await info());await page.keyboard.press('Enter')}
 else await tap('#proof-open');
 console.log('pinned',await page.locator('#proof-open').innerText(),await info());await shot('pinned');
 const r=await page.locator('#canvas_minipaint').boundingBox();
 await drag(r.x+21,r.y+40,r.x+220,r.y+35);await page.waitForTimeout(150);
 if(mobile){await tap('#mobile_menu_button');await page.waitForTimeout(250);await shot('layers');await tap('#mobile_menu_button');await page.waitForTimeout(250)}
 await tap('#proof-open');await page.waitForTimeout(150);
 console.log('review',await info());await shot('review');
 const b=await page.locator('#proof-bitmap').boundingBox();const g=await page.locator('#proof-grip').boundingBox();console.log('art',b,'grip',g)
 await drag(g.x+g.width/2,g.y+g.height/2,b.x+b.width*.299,g.y+g.height/2);await page.waitForTimeout(80);
 console.log('after',await info(),await page.locator('#proof-divider').getAttribute('aria-valuenow'));await shot('shifted');
 await tap('#proof-edit');
 await menu('File');await menu('Save As');await shot('saving');
 console.log('Save As',await page.locator('#popups').innerText())
}catch(e){console.log('ERROR',String(e));await shot('probe-error')}
await context.close();
}
})
