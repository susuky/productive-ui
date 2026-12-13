const {test}=require('./controls.cjs');
test('04-discovery',{
 open: async({context,page,edit,note,fill,close,get,pair,screen,upload,button,act})=>{
 const c=await context(),p=await page(c);
 await edit(p,1);await fill(p,'Workbench','A-105');await fill(p,'Session notes','Session 1, "A"\ncheck');await close(p);
 await note(p,2);await fill(p,'Handover notes','handover 這裡');await close(p,true);const j=await pair(p,'draft');
 console.log(j.sessionDrafts,j.noteDrafts,j.view,(await p.locator('body').ariaSnapshot()).split('article:')[2]);
 const q=await page(await context());q.on('dialog',async d=>{console.log(d.message());await d.accept()});await upload(q,'draft');await screen(q,'import');console.log((await q.locator('body').ariaSnapshot()).slice(-950));
 },
 notes:async({context,page,note,fill,close,screen,get,drop})=>{
 const p=await page(await context());await note(p,1);await fill(p,'Handover notes','試寫');await close(p,true);await screen(p,'draft');console.log((await p.locator('body').ariaSnapshot()).split('article:')[1]);await note(p,1);await screen(p,'reopen');await drop(p);await screen(p,'discard');console.log((await p.locator('body').ariaSnapshot()).slice(-600));
 },
 mobile:async({context,page,edit,fill,screen,close,note})=>{
 const p=await page(await context(320));await screen(p,'opening');await edit(p,1);await screen(p,'editor');await fill(p,'Workbench','南門 320');await screen(p,'details');await close(p);await screen(p,'draft');await note(p,1);await screen(p,'note')
 }
})
