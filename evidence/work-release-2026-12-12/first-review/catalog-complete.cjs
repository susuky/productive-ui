const {launch}=require('./observe.cjs'),fs=require('fs');
launch(async({base,fresh,out,snap,log})=>{
 const p=await fresh('work');
 const cards=p.locator('article');
 const list=await cards.evaluateAll(nodes=>nodes.map(n=>[n.querySelector('h2').innerText,n.dataset.access,...[...n.querySelectorAll('a')].map(a=>a.href)]));log('cards',list.length,'license',fs.existsSync('LICENSE'));
 for(const [i,[name,access,dest,src]] of list.entries()){
  const source=src?.split('/main/')[1];
  const entry=cards.nth(i).locator('a').first();
  await entry.scrollIntoViewIfNeeded();
  const loaded=await cards.nth(i).locator('img').evaluate(async el=>{try{await el.decode()}catch{}return el.naturalWidth});
  await entry.press('Enter');await p.waitForURL(dest);
  await p.waitForLoadState('domcontentloaded');await p.waitForTimeout(100);
  log(name,access,p.url().replace(base,''),await p.title(),'controls',await p.locator('main button:visible,main a:visible,main input:visible').count(),'previewW',loaded,'source',source,source?fs.existsSync(source):'missing');
  await p.goBack();await p.waitForURL(base+'/work/');
 }
 for(const cat of ['Use now','Case studies','All 20']){
  await p.getByRole('button',{name:cat}).press('Enter');
  log(cat,await p.locator('article:visible h2').allTextContents(),p.url());
 }
 await p.getByRole('searchbox').fill('bead');await p.reload();await snap(p,'work-beads');await p.getByRole('searchbox').fill('osdfkjsdlkfj');await snap(p,'work-empty');await p.locator('#reset-projects').press('Enter');log('reset',await p.locator('article:visible').count(),await p.getByRole('searchbox').evaluate(n=>n===document.activeElement));
 const q=await fresh('work',320);await q.locator('#project-type').selectOption({label:'Use now'});await q.getByRole('searchbox').fill('flashcards');await snap(q,'work-query-phone');await q.locator('article:visible a').first().tap();await q.waitForURL('**/apps/recall/');await q.waitForLoadState('load');log('mobile opened',await q.title());await q.goBack();await q.waitForURL('**/work/?type=browser&q=flashcards');await snap(q,'work-return-phone');
 for(const x of ['kanso','training-atlas']) log('source directory',x,fs.readdirSync('evidence/'+x));
});

