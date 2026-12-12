import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,extname,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const root=resolve('docs'),out=resolve(process.env.WORK_PRODUCTS_OUTPUT_DIR||'.artifacts/work-products','mend');await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{try{let file=resolve(root,'.'+new URL(req.url,'http://x').pathname);if((await stat(file)).isDirectory())file+='/index.html';const b=await readFile(file);res.writeHead(200,{'Content-Type':{'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'}[extname(file)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=(process.env.WORK_PRODUCTS_ORIGIN||'http://127.0.0.1:'+server.address().port).replace(/\/$/,'')+'/apps/mend/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});const results=[];
try{
 for(const [width,height] of [[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<600}),p=await context.newPage();p.setDefaultTimeout(7000);
 const press=async(page,name)=>{
  const el=page.getByRole('button',{name,exact:true});await (width<600?el.tap():el.click());
  if(['Save','Save note','Open workspace'].includes(name))await page.getByRole('dialog').waitFor({state:'hidden'});
 };
 const files=async page=>{const menu=page.locator('header details');if(!await menu.evaluate(e=>e.open))await page.locator('summary[aria-label="Files"]').click();};
 const download=async(page,name,file)=>{await files(page);const [d]=await Promise.all([page.waitForEvent('download'),press(page,name)]);const dest=out+'/'+width+'-'+file;await d.saveAs(dest);return dest;};
 const r={width,height,errors:[],checks:[]};p.on('pageerror',e=>r.errors.push(e.message));
 await p.goto(url);const original=JSON.parse(await readFile(await download(p,'Save workspace (.json)','original.json'),'utf8'));
 if(width===1440){
  const c=await browser.newContext({viewport:{width,height}}),pages=await Promise.all([0,1,2].map(()=>c.newPage())),[a,b,z]=pages;
  for(const page of pages){page.setDefaultTimeout(7000);page.on('pageerror',e=>r.errors.push(e.message));await page.goto(url)}
  const get=async(page,id)=>JSON.parse(await readFile(await download(page,'Save workspace (.json)',id+'.json'),'utf8'));
  const button=(page,name)=>page.getByRole('button',{name,exact:true});
  const chairs=original.sessions.find(s=>s.id==='s4');
  const withEdit=(rows,id,patch)=>rows.map(s=>s.id===id?{...s,...patch}:s);
  r.adjacentSaves=[];
  for(const [input,id] of [['click','s4'],['Enter','s5'],['Enter','s4'],['click','s5']]){
   const name='adjacent-'+input+'-'+id,start='12:33',notes='  相鄰儲存 2\n  café  ';
   await press(a,'Edit '+chairs.title);
   await press(b,'Edit notes for '+original.sessions.find(s=>s.id===id).title);
   await Promise.all([a.getByLabel('Starts',{exact:true}).fill(start),b.getByLabel('Handover notes',{exact:true}).fill(notes)]);
   await button(z,'Resume 2 drafts').waitFor();
   assert.deepEqual(await get(z,name+'-ready'),{...original,sessionDrafts:[['s4',{start}]],noteDrafts:[[id,notes]]});
   const targets=[button(a,'Save'),button(b,'Save note')];
   if(input==='click'){
    const positions=await Promise.all(targets.map(t=>t.boundingBox()));
    const centers=positions.map(box=>[box.x+box.width/2,box.y+box.height/2]);
    await Promise.all(centers.map((xy,i)=>pages[i].mouse.move(...xy)));
    await Promise.all(centers.map((xy,i)=>pages[i].mouse.click(...xy)));
   }else{
    await Promise.all(targets.map(t=>t.focus()));
    await Promise.all([b.keyboard.press('Enter'),a.keyboard.press('Enter')]);
   }
   await Promise.all([a,b].map(page=>page.getByRole('dialog').waitFor({state:'hidden'})));
   const saved=await Promise.all(pages.map((page,i)=>get(page,name+'-saved-'+i)));
   const timeOnly=withEdit(original.sessions,'s4',{start}),noteOnly=withEdit(original.sessions,id,{notes});
   const first=saved[0].history.at(-1).find(s=>s.id==='s4').start===start?timeOnly:noteOnly;
   const history=[...original.history,original.sessions];
   for(const file of saved)assert.deepEqual(file,{...original,sessions:withEdit(timeOnly,id,{notes}),history:[...history,first]});
   await press(z,'Undo last change');assert.deepEqual(await get(a,name+'-undo1'),{...original,sessions:first,history});
   await press(b,'Undo last change');assert.deepEqual(await get(z,name+'-undo2'),original);
   r.adjacentSaves.push({input,id,passed:true});
  }
  await press(a,'Edit '+chairs.title);await a.locator('#session-details summary').click();
  await a.getByLabel('Session notes',{exact:true}).fill('HOLD');
  for(const text of ['HOLD','FINAL']){
   await press(b,'Edit notes for '+chairs.title);await b.getByLabel('Handover notes',{exact:true}).fill(text);await press(b,'Save note');
  }
  assert.equal(await a.getByLabel('Session notes',{exact:true}).inputValue(),'FINAL');
  await press(a,'Save');
  const held=withEdit(original.sessions,'s4',{notes:'HOLD'}),history=[...original.history,original.sessions];
  assert.deepEqual(await get(z,'synced-no-edit'),{...original,sessions:withEdit(held,'s4',{notes:'FINAL'}),history:[...history,held]});
  await press(b,'Undo last change');assert.deepEqual(await get(a,'synced-first-undo'),{...original,sessions:held,history});
  await press(a,'Edit '+chairs.title);await a.locator('#session-details summary').click();
  await a.locator('#title').fill('  Repaired chairs  ');await button(a,'Save').click();await a.reload();
  assert.deepEqual(await get(a,'immediate-reload'),{...original,sessions:withEdit(held,'s4',{title:'Repaired chairs'}),history:[...history,held]});
  assert.deepEqual(r.errors,[]);await c.close();
  r.checks.push('Adjacent mouse and Enter submissions preserve both saves and both undo steps on the same or different sessions. Saving an already synced form adds no undo step.');
 }
 results.push(r);console.log(width,'passed');await context.close();
 }
}finally{await writeFile(out+'/results.json',JSON.stringify(results,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
