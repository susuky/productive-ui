const {launch}=require('./observe.cjs'),fs=require('fs');
launch(async({fresh,out,snap,save,offline,log})=>{
 const p=await fresh('apps/recall');
 const act=(a,q=p)=>q.locator('[data-action="'+a+'"]:visible').first();
 const submit=(q=p)=>q.locator('#panel form [type=submit].primary');
 const view=async(q,label)=>log(label,await q.locator('#toolbar').innerText(),await q.locator('#desk').innerText());
 const csv='\uFEFFquestion,answer\r\n"le livre, les livres",book\r\nle matin,moring\r\nle ciel,"天空\nfrench sky"\r\n';
 fs.writeFileSync(out+'/quiz.csv',csv);
 await act('new').press('Enter');await p.locator('#name').fill('Essential French');await p.keyboard.press('Enter');await snap(p,'recall-blank');
 await act('csv').press('Enter');await p.locator('#csv-source').fill('question,answer\nle matin,');await submit().click();await snap(p,'recall-error');
 await p.locator('#csv-file').setInputFiles(out+'/quiz.csv');await p.locator('#csv-source').evaluate(n=>n.scrollTop=0);
 await submit().click();await snap(p,'recall-preview');await submit().click();await view(p,'start');
 await p.keyboard.press('Space');await view(p,'reveal');await p.keyboard.press('1');await view(p,'again');await p.keyboard.press('Space');await view(p,'typo');
 await act('edit').click();await p.locator('#back').fill('morning');await p.reload();log('reloaded draft',await p.locator('#back').inputValue());await p.keyboard.press('Control+Enter');await view(p,'corrected');
 await p.keyboard.press('2');await view(p,'got it');await p.keyboard.press('Control+z');await view(p,'undo');await snap(p,'recall-corrected');
 await p.keyboard.press('2');await p.keyboard.press('Space');await view(p,'multiline');await offline(p);await snap(p,'recall-offline');
 await act('backup').click();const f=await save(p,()=>act('export').click(),'french');const data=JSON.parse(fs.readFileSync(f));log('saved',data.decks);
 for(const w of [390,320]){
  const q=await fresh('apps/recall',w);
  const [fc]=await Promise.all([q.waitForEvent('filechooser'),act('restore',q).tap()]);await fc.setFiles(f);await act('import',q).tap();await view(q,'fresh restore');await snap(q,'recall-import-'+w);
  await act('known',q).tap();await view(q,'back to missed');await act('reveal',q).tap();await act('known',q).tap();await snap(q,'recall-finish-'+w);
  await offline(q);await view(q,'finish offline');
  await act('undo',q).tap();await snap(q,'recall-undo-'+w);
  await act('all',q).tap();await q.locator('#search').fill('morning');await snap(q,'recall-search-'+w);
  await act('row',q).tap();await q.locator('#back').fill('早上, morning');await submit(q).tap();await q.keyboard.press('Escape');
  await act('add',q).tap();await q.locator('#front').fill('Explain the difference between an idiom, a metaphor and a simile using an example.');await q.locator('#back').fill('An idiom is an expression whose meaning is not obvious from its words. A metaphor compares by saying one thing is another. A simile compares using like or as.');await submit(q).tap();
  await act('known',q).tap();await act('reveal',q).tap();await snap(q,'recall-long-'+w);log('long bounds',await q.locator('#answer').evaluate(el=>[el.clientHeight,el.scrollHeight,getComputedStyle(el).overflowY]));await q.context().close();
 }
 const t=await fresh('apps/recall',320);await act('csv',t).tap();await t.locator('#csv-name').fill('French starter');await t.locator('#csv-file').setInputFiles(out+'/quiz.csv');await submit(t).tap();await snap(t,'recall-csv-320');await submit(t).tap();await view(t,'direct csv');await t.context().close();
});
