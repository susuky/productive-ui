require('./host.cjs')(async open=>{
for(const w of [1440,320,390]){
 const {page,tap,menu,pick,drag,info,shot,mobile}=await open(w,true);
 try{
 await pick('input/fixtures/harbor-draft.json');
 console.log(await info());await shot('host');
 const r=await page.locator('#canvas_minipaint').boundingBox();console.log(r);await drag(r.x+15,r.y+36,r.x+210,r.y+42);await page.waitForTimeout(200);console.log(await info());
 await menu('File');await menu('Export');await shot('export');console.log(await page.locator('#popups .buttons').innerHTML());
 const [file]=await Promise.all([page.waitForEvent('download'),tap('#popups .buttons button:first-child')]);await file.saveAs('output/host-'+w+'-export.png')
 }catch(e){console.log(String(e));await shot('host-error')}
 await page.context().close();
}
})
