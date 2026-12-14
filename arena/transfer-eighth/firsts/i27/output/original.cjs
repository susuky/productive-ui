const {run,log,measure,shot,assert,path}=require('./harness.cjs');
run(async({context,base})=>{
 const ctx=await context();
 for(const type of ['sqlite','sql']){
  const p=await ctx.newPage();
  await p.goto(base+'#fixtures/workshop.'+type);
  await p.locator('#result td').first().waitFor();
  await measure(p,type);log(await p.locator('#db-name').innerText(),await p.locator('#editor').innerText(),await p.locator('#result').innerText());
  assert.equal(await p.locator('tbody tr').count(),8);
  if(type==='sqlite')await shot(p,'original');
  await p.keyboard.press('Control+a');
  await p.keyboard.insertText("SELECT count(*) FROM confirmed_roster;");
  await p.keyboard.press('Control+Enter');
  log('confirmed',await p.locator('#result').innerText());
  await p.keyboard.press('Control+/');
  log('tables',await p.locator('#result').innerText());
  await p.getByText('bookings',{exact:true}).click();
  log('schema',await p.locator('#result').innerText());
  await p.keyboard.press('Control+o').catch(()=>{});
  await p.close();
 }
 const p=await ctx.newPage();await p.goto(base);
 await p.locator('#db-name.ready').waitFor();
 for(const type of ['sqlite','sql']){
  const wait=p.waitForEvent('filechooser');await p.keyboard.press('Control+o');const fc=await wait;await fc.setFiles(path.resolve('site/fixtures/workshop.'+type));
  await p.locator('#db-name').getByText('workshop.'+type).or(p.locator('#db-name').filter({hasText:'workshop.'+type})).first().waitFor();
  log('open file', await p.locator('#db-name').innerText(),await p.locator('#status').innerText());
 }
 log('text behavior',await p.evaluate(()=>['a','a\n','a\n\n','  a  \n  b  ','\n','a\n\n b\n'].map(s=>{let editor=document.querySelector('#editor');editor.value=s;return [s,editor.value,editor.innerHTML]})));
 const mobile=await context(320,480),m=await mobile.newPage();
 await m.goto(base+'#fixtures/workshop.sql');await m.locator('#result td').first().waitFor();
 await measure(m,'original mobile');log('file toolbar visible',await m.locator('#toolbar').isVisible());
 await shot(m,'original-phone');
});
