const {launch}=require('./observe.cjs'),fs=require('fs');
launch(async({base,fresh,out,snap,log})=>{
 for(const w of [1440,390,320]){
  const p=await fresh('install',w);
  await p.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:base});const copy=p.getByRole('button',{name:'Copy installation command'});if(w===1440)await copy.press('Enter');else await copy.tap();log(w,'Clipboard',await p.evaluate(()=>navigator.clipboard.readText()));
  const link=p.getByRole('link',{name:'Release queue',exact:true});await link.scrollIntoViewIfNeeded();await snap(p,'install-task-'+w);
  if(w===1440)await link.press('Enter');else await link.tap();await p.waitForURL('**/apps/release-queue/');await p.waitForLoadState('load');await snap(p,'release-'+w);if(w===1440)log('queue',await p.locator('body').ariaSnapshot());await p.context().close();
 }
 const q=await fresh('work',320);await q.locator('#project-type').selectOption({label:'Use now'});await q.getByRole('searchbox').fill('flashcards');await snap(q,'work-typed-phone');await q.locator('article:visible a').first().tap();await q.waitForURL('**/apps/recall/');await q.waitForLoadState('load');log('mobile opened',await q.title());await q.goBack();await q.waitForURL('**/work/?type=browser&q=flashcards');await snap(q,'work-return-phone');
 for(const f of ['README.md','README.zh-TW.md']){
  const file=fs.readFileSync(f,'utf8');
  log(f,'command',file.match(/^npx .+$/m)?.[0]);for(const [,href] of file.matchAll(/\]\(([^)]+)\)/g)){
   const path=href.replace('https://susuky.github.io/productive-ui/','docs/').split('?')[0];
   if(!/^http/.test(path)&&!fs.existsSync(path))log('missing',path);
  }
 }
});

