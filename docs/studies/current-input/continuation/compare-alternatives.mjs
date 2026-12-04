import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const root=new URL('.',import.meta.url).pathname;
const seed=JSON.parse(await fs.readFile(root+'baseline/entered-work.json','utf8'));
seed.origins[0].origin='http://127.0.0.1:5840';
const browser=await chromium.launch({headless:true});
const out=root+'evidence/alternatives/';await fs.mkdir(out,{recursive:true});
const results=[];
for (const route of ['route-a','route-b']) {
 for (const viewport of [{width:1440,height:900},{width:390,height:664}]) {
  const context=await browser.newContext({viewport,storageState:seed});
  const page=await context.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5840/studies/current-input/continuation/exploration/'+route+'/');
  await page.locator('[data-id="s1"] [data-overlap-person="p1"]').click();
  await page.locator('[name="keep-session"][value="s2"]').check();
  await page.screenshot({path:out+route+'-available-'+viewport.width+'x'+viewport.height+'.png'});
  if(route==='route-a')await page.locator('#cover-s1').selectOption('p2');
  else await page.locator('[name="cover-alternative"][value="p2"]').check();
  await page.screenshot({path:out+route+'-chosen-'+viewport.width+'x'+viewport.height+'.png'});
  const text=await page.locator('#overlap-editor').innerText();
  await page.locator('#overlap-apply').click();
  const saved=JSON.parse(await page.evaluate(()=>localStorage.getItem('mend-saturday-plan-v1')));
  results.push({route,viewport,text,errors,complete:saved.sessions[0].volunteers.join()==='p2'&&saved.history.length===2});
  await context.close();
 }
}
await browser.close();
await fs.writeFile(out+'comparison.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
