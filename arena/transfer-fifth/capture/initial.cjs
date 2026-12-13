const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve('.artifacts/joint-iteration/transfer-fifth');
const sizes=[[1440,900],[390,640],[320,480]];
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
async function env(browser,site,size,events){
 const context=await browser.newContext({viewport:{width:size[0],height:size[1]},isMobile:size[0]<600,hasTouch:size[0]<600,deviceScaleFactor:1,acceptDownloads:true,locale:'en-US',serviceWorkers:'block'});
 context.setDefaultTimeout(8000);
 await context.route('**/*',async route=>{
  const u=new URL(route.request().url()),f=path.resolve(site,'.'+decodeURIComponent(u.pathname));
  if(u.origin==='http://product.test'&&f.startsWith(site+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())await route.fulfill({path:f});
  else {events.push({type:'request',url:u.href});await route.abort();}
 });
 const page=await context.newPage();
 page.on('pageerror',e=>events.push({type:'pageerror',message:e.message}));
 await page.goto('http://product.test/index.html');await page.evaluate(()=>document.fonts.ready);
 const act=async selector=>{const loc=typeof selector==='string'?page.locator(selector):selector;return size[0]<600?loc.tap():loc.click();};
 const open=async (selector,file)=>{const [choice]=await Promise.all([page.waitForEvent('filechooser'),act(selector)]);await choice.setFiles(path.resolve(file));};
 return {context,page,act,open};
}
async function shot(page,out,name,log){
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 await page.screenshot({path:path.join(out,name+'.png'),fullPage:false});
 log.push({state:name,title:await page.title(),text:await page.locator('body').innerText(),fields:await page.locator('input,select,textarea').evaluateAll(ns=>ns.map(n=>({id:n.id,label:n.getAttribute('aria-label'),value:n.value,focused:n===document.activeElement}))),scroll:await page.evaluate(()=>[scrollX,scrollY])});
}
async function transfer(page,act,selector,file){const p=page.waitForEvent('download');await act(selector);const d=await p;await d.saveAs(file);return d.suggestedFilename();}
async function clearance(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events);
 const {page,act,open}=a;
 await shot(page,out,'01-fresh',log);
 await open('#import',path.join(root,'private/new-inputs/clearance/assembly.json'));
 await page.getByRole('button',{name:/Journal housing/}).count().catch(()=>0);
 await page.locator('[aria-label="Nominal for w-32"]').waitFor();
 await shot(page,out,'02-assembly',log);
 async function save(name){await act('#save');await page.locator('#form input[name=name]').fill(name);await act(page.locator('#form button.primary'));}
 await save('Original');
 await page.getByLabel('Nominal for w-32',{exact:true}).fill('190');
 await shot(page,out,'03-pending',log);
 await page.getByLabel('Nominal for w-32',{exact:true}).press('Tab');
 await save('Revised');
 await act('#compare');await act('[data-ref="0"]');
 await shot(page,out,'04-comparison',log);
 await act('#export');
 const data=path.join(out,'actual-assembly-with-versions.json');
 const suggested=await transfer(page,act,'#package',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await b.open('#import',data);
 await b.page.getByLabel('Nominal for w-32',{exact:true}).waitFor();
 await shot(b.page,out,'05-first-received',log);
 await b.page.getByLabel('Nominal for w-32',{exact:true}).fill('255');
 await shot(b.page,out,'06-next-edit',log);
 await b.page.getByLabel('Nominal for w-32',{exact:true}).press('Tab');
 await b.act('#undo');
 await b.context.close();await a.context.close();
}
async function meter(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/meter-intervals',alias),a=await env(browser,site,size,events);
 const {page,act,open}=a;
 async function fileButton(x){if(!await page.locator(x).isVisible())await act(await page.locator('#filesToggle').count()?'#filesToggle':await page.locator('#filesButton').count()?'#filesButton':await page.locator('#fileButton').count()?'#fileButton':await page.locator('#fileToggle').count()?'#fileToggle':'#files');await act(x);}
 async function openFile(target,file){
  if(!await target.page.locator('#open').isVisible())await target.act(await target.page.locator('#filesToggle').count()?'#filesToggle':await target.page.locator('#filesButton').count()?'#filesButton':await target.page.locator('#fileButton').count()?'#fileButton':await target.page.locator('#fileToggle').count()?'#fileToggle':'#files');
  await target.open('#open',file);await target.act('#replace [value=replace]');
 }
 await shot(page,out,'01-fresh-house',log);
 await openFile(a,path.join(root,'private/new-inputs/meter/garden.json'));
 await page.locator('#meter').selectOption('N-7');
 await shot(page,out,'02-n7-log',log);
 const row=page.locator('#entries tr').filter({hasText:'403.485'});
 await act(alias==='Z29'?page.getByRole('button',{name:/^Edit 2026-06-05 18:00 · N-7 ·/}):['Z16','Z27','Z19','Z10','Z14','Z15','Z35','Z07'].includes(alias)?page.getByRole('button',{name:'Edit 2026-06-05 18:00',exact:true}):row.getByRole('button',{name:/Edit/}));
 await page.locator('#total').fill('435.485');
 await page.locator('#note').fill('照片, "北門"\n已核');
 await shot(page,out,'03-pending',log);
 await act('#entry button.primary');
 await shot(page,out,'04-corrected-intervals',log);
 if(!await page.locator('#backup').isVisible())await act(await page.locator('#filesToggle').count()?'#filesToggle':await page.locator('#filesButton').count()?'#filesButton':await page.locator('#fileButton').count()?'#fileButton':await page.locator('#fileToggle').count()?'#fileToggle':'#files');
 const data=path.join(out,'actual-meter-log.json');
 const suggested=await transfer(page,act,'#backup',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await openFile(b,data);await b.page.locator('#meter').selectOption('N-7');
 await shot(b.page,out,'05-first-received',log);
 await b.act(alias==='Z29'?b.page.getByRole('button',{name:/^Edit 2026-06-05 18:00 · N-7 ·/}):['Z16','Z27','Z19','Z10','Z14','Z15','Z35','Z07'].includes(alias)?b.page.getByRole('button',{name:'Edit 2026-06-05 18:00',exact:true}):b.page.locator('#entries tr').filter({hasText:'435.485'}).getByRole('button',{name:/Edit/}));
 await b.page.locator('#total').fill('403.485');
 await b.page.locator('#note').click();
 await shot(b.page,out,'06-next-edit',log);
 await b.act('#entry button.primary');await b.act('#undo');
 await b.context.close();await a.context.close();
}
async function clearanceZ13(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events);
 const {page,act}=a;
 async function load(target,file){
  await target.act('#import');await target.open('#file',file);
  await target.page.locator('#jsontext').waitFor();
  await target.page.waitForFunction(()=>document.querySelector('#jsontext')?.value.includes('"dimensions"'));
  await target.act('#modal button[type=submit]');
 }
 async function save(name){await act('#save');await page.locator('#versionname').fill(name);await act('#modal button[type=submit]');}
 const nominal='input[data-key=nominal][aria-label$="(w-32)"]';
 await shot(page,out,'01-fresh',log);
 await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));
 await page.locator(nominal).waitFor();
 await shot(page,out,'02-assembly',log);
 await save('Original');await page.locator(nominal).fill('190');
 await shot(page,out,'03-pending',log);await page.locator(nominal).press('Tab');
 await save('Revised');await act('#compare');
 await page.locator('#from').selectOption(await page.locator('#from option').filter({hasText:/^Original ·/}).getAttribute('value'));
 await page.locator('#to').selectOption('0');
 await shot(page,out,'04-comparison',log);
 await act('#modal [data-dismiss]');await act('#export');
 const data=path.join(out,'actual-assembly.json');
 const suggested=await transfer(page,act,'#editable',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);
 await b.page.locator(nominal).waitFor();await shot(b.page,out,'05-first-received',log);
 await b.page.locator(nominal).fill('255');await shot(b.page,out,'06-next-edit',log);
 await b.page.locator(nominal).press('Tab');await b.act('#undo');
 await b.context.close();await a.context.close();
}

async function clearanceZ32(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events);
 const {page,act}=a;
 async function load(target,file){
  if(await target.page.locator('#import').isVisible())await target.act('#import');
  else {await target.act('#file');await target.act('#load');}
  await target.open('#upload',file);await target.act('#ok');
  await target.page.locator('#rows button').filter({hasText:'w-32'}).waitFor();
 }
 async function save(name){await act('#version');await page.locator('#f-name').fill(name);await act('#ok');}
 async function edit(target,value){await target.act(target.page.locator('#rows button').filter({hasText:'w-32'}));await target.page.locator('#f-nominal').fill(value);}
 await shot(page,out,'01-fresh',log);
 await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));
 await shot(page,out,'02-assembly',log);
 await act('#compare');
 await page.locator('#from').selectOption({label:'Original'});
 await page.locator('#to').selectOption({label:'Current'});
 events.push({type:'baseline',method:'Existing automatic Original version',visible:await page.locator('#comparison').innerText()});
 await act('#close');await edit(a,'190');
 await shot(page,out,'03-pending',log);await act('#ok');
 await save('Revised');await act('#compare');
 await page.locator('#from').selectOption({label:'Original'});await page.locator('#to').selectOption({label:'Current'});
 await shot(page,out,'04-comparison',log);await act('#close');await act('#export');
 const data=path.join(out,'actual-assembly-with-versions.json');
 const suggested=await transfer(page,act,'#project',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await shot(b.page,out,'05-first-received',log);
 await edit(b,'255');await shot(b.page,out,'06-next-edit',log);await b.act('#ok');await b.act('#undo');
 await b.context.close();await a.context.close();
}

async function clearanceZ05(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events);
 const {page,act,open}=a,nominal='[aria-label="Nominal w-32"]';
 async function load(target,file){if(await target.page.locator('#import').isVisible())await target.open('#import',file);else{await target.act('#open');await target.open('#pick',file);}}
 async function save(name){await act('#save');await page.locator('#versionName').fill(name);await act('#modal button[type=submit]');}
 await shot(page,out,'01-fresh',log);
 await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));
 await page.locator(nominal).waitFor();await shot(page,out,'02-assembly',log);
 await save('Original');await page.locator(nominal).fill('190');await shot(page,out,'03-pending',log);
 await page.locator(nominal).press('Tab');await save('Revised');await act('#compare');
 await page.locator('#from').selectOption(await page.locator('#from option').filter({hasText:/^Original ·/}).getAttribute('value'));
 await page.locator('#to').selectOption('0');await shot(page,out,'04-comparison',log);
 await act('#close');await act('#export');
 const data=path.join(out,'actual-assembly.json');
 const suggested=await transfer(page,act,'#json',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await b.page.locator(nominal).waitFor();
 await shot(b.page,out,'05-first-received',log);await b.page.locator(nominal).fill('255');
 await shot(b.page,out,'06-next-edit',log);await b.page.locator(nominal).press('Tab');await b.act('#undo');
 await b.context.close();await a.context.close();
}

async function clearanceZ22(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events);
 const {page,act}=a,nominal='input[data-n=nominal][aria-label$="· w-32"]';
 async function load(target,file){
  if(await target.page.locator('header [data-do=import]').isVisible())await target.open('header [data-do=import]',file);
  else{await target.act('header [data-do=open]');await target.open('#modal [data-do=import]',file);}
  await target.page.locator(nominal).waitFor();
 }
 async function save(name){await act('[data-do=save]');await page.locator('#modal input[name=label]').fill(name);await act('#modal button[type=submit]');}
 await shot(page,out,'01-fresh',log);await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));
 await shot(page,out,'02-assembly',log);await save('Original');
 await page.locator(nominal).fill('190');await shot(page,out,'03-pending',log);await page.locator(nominal).press('Tab');
 await save('Revised');await act('[data-do=compare]');
 const ref=page.locator('#modal select[name=base]'),original=ref.locator('option').filter({hasText:'Original'});
 await ref.selectOption(await original.getAttribute('value'));await page.locator('#modal select[name=target]').selectOption('-1');
 await act('#modal button[type=submit]');await shot(page,out,'04-comparison',log);
 await act('#export');const data=path.join(out,'actual-assembly.json');
 const suggested=await transfer(page,act,'#modal [data-do=json]',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await shot(b.page,out,'05-first-received',log);
 await b.page.locator(nominal).fill('255');await shot(b.page,out,'06-next-edit',log);
 await b.page.locator(nominal).press('Tab');await b.act('#undo');await b.context.close();await a.context.close();
}


async function clearanceZ18(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events);
 const {page,act}=a;
 async function load(target,file){
  await target.act('header [data-do=import]');await target.open('#upload',file);
  await target.act('#dialog button[type=submit]');
  await target.page.locator('#parts button').filter({hasText:'w-32'}).waitFor();
 }
 async function save(name){await act('[data-do=version]');await page.locator('#version-name').fill(name);await act('#dialog button[type=submit]');}
 async function edit(target,value){await target.act(target.page.locator('#parts button').filter({hasText:'w-32'}));await target.page.locator('#nominal').fill(value);}
 await shot(page,out,'01-fresh',log);await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));
 await shot(page,out,'02-assembly',log);await save('Original');await edit(a,'190');await shot(page,out,'03-pending',log);
 await act('#dialog button[type=submit]');await save('Revised');await act('[data-do=compare]');
 await page.locator('#version-a').selectOption(await page.locator('#version-a option').filter({hasText:'Original'}).getAttribute('value'));
 await page.locator('#version-b').selectOption({label:'Current'});await shot(page,out,'04-comparison',log);
 await act('#dialog .footer [data-do=close]');await act('header [data-do=export]');
 const data=path.join(out,'actual-assembly-with-versions.json');
 const suggested=await transfer(page,act,'#dialog [data-do=project]',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await shot(b.page,out,'05-first-received',log);
 await edit(b,'255');await shot(b.page,out,'06-next-edit',log);await b.act('#dialog button[type=submit]');await b.act('#undo');
 await b.context.close();await a.context.close();
}

async function clearanceZ21(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events);
 const {page,act}=a;
 const row=target=>target.page.locator('#rows .row').filter({hasText:'w-32'}).locator('[data-field=nominal]');
 async function load(target,file){
  if(await target.page.locator('header [data-act=import]').isVisible())await target.open('header [data-act=import]',file);
  else {await target.act('header [data-act=files]');await target.open('#dialog [data-act=import]',file);}
  await row(target).waitFor();
 }
 async function save(name){await act('header [data-act=save]');await page.locator('#versionName').fill(name);await act('#dialog button[type=submit]');}
 await shot(page,out,'01-fresh',log);await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));
 await shot(page,out,'02-assembly',log);await save('Original');
 await row(a).fill('190');await shot(page,out,'03-pending',log);await row(a).press('Tab');
 await save('Revised');await act('.heading [data-act=compare]');
 await page.locator('#base').selectOption(await page.locator('#base option').filter({hasText:'Original'}).getAttribute('value'));
 await page.locator('#target').selectOption('-1');await shot(page,out,'04-comparison',log);
 await act('#dialog [data-act=close]');await act('header [data-act=export]');
 const data=path.join(out,'actual-assembly.json');
 const suggested=await transfer(page,act,'#dialog [data-act=json]',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await shot(b.page,out,'05-first-received',log);
 await row(b).fill('255');await shot(b.page,out,'06-next-edit',log);await row(b).press('Tab');await b.act(b.page.getByRole('button',{name:'Undo',exact:true}));
 await b.context.close();await a.context.close();
}

async function clearanceZ33(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events);
 const {page,act}=a;
 const row=target=>target.page.locator('#rows button').filter({hasText:'w-32'});
 async function load(target,file){await target.act('#files');await target.open('#import',file);await row(target).waitFor();}
 async function save(name){await act('#save');await page.locator('#versionName').fill(name);await act('#apply');}
 async function edit(target,value){await target.act(row(target));await target.page.locator('#nominal').fill(value);}
 await shot(page,out,'01-fresh',log);await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));
 await shot(page,out,'02-assembly',log);await save('Original');await edit(a,'190');await shot(page,out,'03-pending',log);
 await act('#apply');await save('Revised');await act('#compare');
 await page.locator('#base').selectOption(await page.locator('#base option').filter({hasText:/^Original ·/}).getAttribute('value'));
 await page.locator('#trial').selectOption('0');await shot(page,out,'04-comparison',log);
 await act('#close');await act('#files');const data=path.join(out,'actual-assembly.json');
 const suggested=await transfer(page,act,'#exportJson',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await shot(b.page,out,'05-first-received',log);
 await edit(b,'255');await shot(b.page,out,'06-next-edit',log);await b.act('#apply');await b.act('#undo');
 await b.context.close();await a.context.close();
}


async function clearanceZ01(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events);
 const {page,act}=a;
 const row='#parts [data-part="w-32"]';
 async function load(target,file){await target.act('#files');await target.open('#import',file);await target.page.locator(row).waitFor();}
 async function save(name){await act('#save');await page.locator('#versionName').fill(name);await act('#saveVersion button[type=submit]');}
 async function edit(target,value){await target.act(row);await target.page.locator('#in-nominal').fill(value);}
 await shot(page,out,'01-fresh',log);await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));
 await shot(page,out,'02-assembly',log);await save('Original');await edit(a,'190');await shot(page,out,'03-pending',log);
 await act('#editForm button[type=submit]');await save('Revised');await act('#compare');
 await page.locator('#base').selectOption({label:'Original'});await page.locator('#revision').selectOption({label:'Current edits'});
 await shot(page,out,'04-comparison',log);await act(page.getByRole('button',{name:'Done',exact:true}));await act('#export');
 const data=path.join(out,'actual-assembly-with-versions.json');
 const suggested=await transfer(page,act,'[data-format=archive]',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await shot(b.page,out,'05-first-received',log);
 await edit(b,'255');await shot(b.page,out,'06-next-edit',log);await b.act('#editForm button[type=submit]');await b.act('#undo');
 await b.context.close();await a.context.close();
}


async function clearanceZ03(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events),{page,act}=a;
 const nominal='#rows input[name=nominal][aria-label*="w-32"]';
 async function load(t,file){await t.act('#import');await t.open('#jsonFile',file);await t.page.locator(nominal).waitFor();}
 async function save(name){await act('#save');await page.locator('#modal input[name=name]').fill(name);await act('#modal button[type=submit]');}
 await shot(page,out,'01-fresh',log);await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));
 await shot(page,out,'02-assembly',log);await act('#compare');
 await page.locator('#a').selectOption(await page.locator('#a option').filter({hasText:/ · Original$/}).getAttribute('value'));
 events.push({type:'baseline',method:'Existing automatic Original version',visible:await page.locator('#delta').innerText()});
 await act('#close');await page.locator(nominal).fill('190');
 await shot(page,out,'03-pending',log);await page.locator(nominal).press('Tab');await save('Revised');await act('#compare');
 await page.locator('#a').selectOption(await page.locator('#a option').filter({hasText:/ · Original$/}).getAttribute('value'));
 await page.locator('#b').selectOption({label:'Working copy'});await shot(page,out,'04-comparison',log);
 await act('#close');await act('#export');const data=path.join(out,'actual-assembly.json');
 const suggested=await transfer(page,act,'#json',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await shot(b.page,out,'05-first-received',log);
 await b.page.locator(nominal).fill('255');await shot(b.page,out,'06-next-edit',log);await b.page.locator(nominal).press('Tab');await b.act('#undo');
 await b.context.close();await a.context.close();
}


async function clearanceZ31(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events),{page,act}=a;
 const nominal='#rows input[data-field=nominal][aria-label*="w-32"]';
 async function load(t,file){
  if(await t.page.locator('header [data-act=import]').isVisible())await t.open('header [data-act=import]',file);
  else{await t.act('header [data-act=open]');await t.open('#body [data-act=import]',file);}
  await t.page.locator(nominal).waitFor();
 }
 async function save(name){await act('main [data-act=save]');await page.locator('#body input[name=name]').fill(name);await act('#body button[type=submit]');}
 await shot(page,out,'01-fresh',log);await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));await shot(page,out,'02-assembly',log);
 await save('Original');await page.locator(nominal).fill('190');await shot(page,out,'03-pending',log);await page.locator(nominal).press('Tab');
 await save('Revised');await act('main [data-act=compare]');await page.locator('#reference').selectOption({label:'Original'});await page.locator('#candidate').selectOption({label:'Current'});
 await shot(page,out,'04-comparison',log);await act('#modal [data-act=close]');await act('header [data-act=export]');
 const data=path.join(out,'actual-assembly.json'),suggested=await transfer(page,act,'#body [data-act=json]',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await shot(b.page,out,'05-first-received',log);
 await b.page.locator(nominal).fill('255');await shot(b.page,out,'06-next-edit',log);await b.page.locator(nominal).press('Tab');await b.act('main [data-act=undo]');
 await b.context.close();await a.context.close();
}

async function clearanceZ26(browser,alias,size,out,log,events){
 const site=path.join(root,'blind/clearance-stack',alias),a=await env(browser,site,size,events),{page,act}=a;
 const nominal='#rows .row:has(input[data-key=id][value="w-32"]) input[data-key=nominal]';
 async function load(t,file){
  if(await t.page.locator('header [data-act=import]').isVisible())await t.open('header [data-act=import]',file);
  else{await t.act('header [data-act=open]');await t.open('#modal [data-act=import]',file);}
  await t.page.locator(nominal).waitFor();
 }
 async function save(name){await act('main [data-act=save]');await page.locator('#modal input[name=name]').fill(name);await act('#modal button[type=submit]');}
 await shot(page,out,'01-fresh',log);await load(a,path.join(root,'private/new-inputs/clearance/assembly.json'));await shot(page,out,'02-assembly',log);
 await save('Original');await page.locator(nominal).fill('190');await shot(page,out,'03-pending',log);await page.locator(nominal).press('Tab');
 await save('Revised');await act('main [data-act=compare]');await page.locator('#ref').selectOption({label:'Original'});await page.locator('#against').selectOption({label:'Working copy'});
 await shot(page,out,'04-comparison',log);await act('#modal .dhead [data-act=close]');await act('header [data-act=export]');
 const data=path.join(out,'actual-assembly.json'),suggested=await transfer(page,act,'#modal [data-act=json]',data);events.push({type:'download',suggested,file:path.basename(data)});
 const b=await env(browser,site,size,events);await load(b,data);await shot(b.page,out,'05-first-received',log);
 await b.page.locator(nominal).fill('255');await shot(b.page,out,'06-next-edit',log);await b.page.locator(nominal).press('Tab');await b.act('main [data-act=undo]');
 await b.context.close();await a.context.close();
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:chrome});
 const tasks={Z07:{task:"meter-intervals",run:meter},Z26:{task:"clearance-stack",run:clearanceZ26},Z35:{task:"meter-intervals",run:meter},Z31:{task:"clearance-stack",run:clearanceZ31},Z15:{task:"meter-intervals",run:meter},Z03:{task:"clearance-stack",run:clearanceZ03},Z01:{task:'clearance-stack',run:clearanceZ01},Z14:{task:'meter-intervals',run:meter},Z10:{task:'meter-intervals',run:meter},Z33:{task:'clearance-stack',run:clearanceZ33},Z19:{task:'meter-intervals',run:meter},Z21:{task:'clearance-stack',run:clearanceZ21},Z27:{task:'meter-intervals',run:meter},Z18:{task:'clearance-stack',run:clearanceZ18},Z29:{task:'meter-intervals',run:meter},Z22:{task:'clearance-stack',run:clearanceZ22},Z05:{task:'clearance-stack',run:clearanceZ05},Z16:{task:'meter-intervals',run:meter},Z06:{task:'clearance-stack',run:clearance},Z08:{task:'meter-intervals',run:meter},Z13:{task:'clearance-stack',run:clearanceZ13},Z24:{task:'meter-intervals',run:meter},Z12:{task:'meter-intervals',run:meter},Z32:{task:'clearance-stack',run:clearanceZ32}};
 const all=[];
 try{
  for(const alias of process.argv.slice(2)){
   const spec=tasks[alias];if(!spec)throw Error('No capture adapter for '+alias);
   for(const size of sizes){
    const out=path.join(root,'blind',spec.task,'visual',alias,size.join('x'));
    fs.mkdirSync(out,{recursive:true});const log=[],events=[];let error=null;
    try{await spec.run(browser,alias,size,out,log,events);}
    catch(e){error=e.stack;for(const ctx of browser.contexts()){for(const p of ctx.pages()){await p.screenshot({path:path.join(out,'first-blocked.png')}).catch(()=>{});}await ctx.close();}}
    const result={alias,viewport:size,capturedAt:new Date().toISOString(),purpose:'Matched visual states only; no functional verdict',states:log,events,error};
    fs.writeFileSync(path.join(out,'observed.json'),JSON.stringify(result,null,2));all.push({alias,viewport:size,states:log.length,error});console.log(JSON.stringify(all.at(-1)));
   }
  }
 }finally{await browser.close();fs.mkdirSync(path.join(root,'capture'),{recursive:true});fs.writeFileSync(path.join(root,'capture','capture-'+process.argv.slice(2).join('-')+'.json'),JSON.stringify(all,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
