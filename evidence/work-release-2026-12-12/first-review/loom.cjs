const {launch}=require('./observe.cjs'),fs=require('fs');
launch(async({fresh,out,snap,save,offline,log})=>{
 const p=await fresh('apps/fieldwork');const tap=async(q,id)=>q.locator('#'+id).tap();
 const counts=async(q,title)=>log(title,await q.locator('.pick').allInnerTexts(),await q.locator('#name').textContent());
 const progress=async(q,title)=>log(title,await q.locator('#current').textContent(),await q.locator('#recipe').innerText(),await q.locator('#meter').evaluate(e=>[e.value,e.max]));
 await p.locator('#library').press('Enter');await p.getByRole('button',{name:'Delete Desert bloom'}).press('Enter');await p.locator('#accept').press('Enter');await p.keyboard.press('Escape');await snap(p,'loom-empty');
 await p.locator('#start').press('Enter');await p.locator('#title').fill('River reed');await p.locator('#width').fill('5');await p.locator('#rows').fill('3');await p.locator('#times').fill('24');await p.locator('#apply').press('Enter');await snap(p,'loom-blank');
 const cell=p.locator('.column button').first();await cell.focus();for(const k of ['B','Space','ArrowDown','Space','ArrowRight','D','Space','ArrowRight','ArrowDown','F','Space'])await p.keyboard.press(k);
 await counts(p,'4 painted: expect A264 B48 D24 F24');await p.keyboard.press('Control+z');await counts(p,'Undo F');await p.keyboard.press('Control+Shift+z');await counts(p,'Redo F');
 await p.locator('.tint').nth(1).click();await p.locator('#shade').fill('River jade');await p.locator('#hue').fill('#238c8f');await p.locator('#shade').press('Enter');
 await p.locator('#letters').click();await snap(p,'loom-design');await p.locator('#mode').press('Enter');await progress(p,'start');
 for(let i=0;i<4;i++)await p.locator('#next').press('Enter');await p.locator('#previous').press('Enter');await progress(p,'row correction');
 await offline(p);await progress(p,'offline desktop');await snap(p,'loom-weaving');
 await p.locator('#export').click();const f=await save(p,()=>p.locator('#downloadFile').click(),'my');const data=JSON.parse(fs.readFileSync(f));log('file',JSON.stringify(data));
 for(const w of [390,320]){
  const q=await fresh('apps/fieldwork',w);await tap(q,'library');
  const [fc]=await Promise.all([q.waitForEvent('filechooser'),tap(q,'import')]);await fc.setFiles(f);await q.locator('#current').waitFor({state:'visible'});await progress(q,'fresh restore');await snap(q,'loom-import-'+w);
  await tap(q,'next');await progress(q,'tap next');await offline(q);await progress(q,'offline phone');await snap(q,'loom-resume-'+w);
  await tap(q,'mode');await tap(q,'accept');await q.locator('.pick').nth(2).tap();await q.locator('.column button').nth(4).tap();await counts(q,'tap C');await snap(q,'loom-edit-'+w);
  await tap(q,'undo');await tap(q,'redo');await tap(q,'settings');await q.locator('#width').fill('4');await snap(q,'loom-resize-'+w);await tap(q,'apply');await counts(q,'cropped');await tap(q,'undo');await counts(q,'undo crop');await tap(q,'mode');await progress(q,'after undo crop');await snap(q,'loom-recovered-'+w);
  await tap(q,'new');await q.locator('#title').fill('Coast');await q.locator('#width').fill('15');await q.locator('#rows').fill('12');await q.locator('#times').fill('6');await tap(q,'apply');
  for(let i=0;i<15;i++){await q.locator('.pick').nth(i%6).tap();await q.locator('.column button').nth(i).tap()}
  await snap(q,'loom-wide-'+w);await tap(q,'mode');await snap(q,'loom-15-'+w);
  await tap(q,'next');await snap(q,'loom-15-next-'+w);await progress(q,'wide next');await q.context().close();
 }
});

