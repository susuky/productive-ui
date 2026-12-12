import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,extname,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const root=resolve('docs'),out=resolve(process.env.WORK_PRODUCTS_OUTPUT_DIR||'.artifacts/work-products','mend');await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{try{let file=resolve(root,'.'+new URL(req.url,'http://x').pathname);if((await stat(file)).isDirectory())file+='/index.html';const b=await readFile(file);res.writeHead(200,{'Content-Type':{'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'}[extname(file)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/apps/mend/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});const results=[];
try{
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<600}),p=await context.newPage();p.setDefaultTimeout(7000);
 const press=async(page,name)=>{const el=page.getByRole('button',{name,exact:true});await (width<600?el.tap():el.click());};
 const files=async page=>{const menu=page.locator('header details');if(!await menu.evaluate(e=>e.open))await page.locator('summary[aria-label="Files"]').click();};
 const download=async(page,name,file)=>{await files(page);const [d]=await Promise.all([page.waitForEvent('download'),press(page,name)]);const dest=out+'/'+width+'-'+file;await d.saveAs(dest);return dest;};
 const r={width,height,errors:[]};p.on('pageerror',e=>r.errors.push(e.message));
 await p.goto(url);const original=JSON.parse(await readFile(await download(p,'Save workspace (.json)','original.json'),'utf8'));
 await press(p,'Edit Toasters & kettles');await press(p,'Move session to 11:30 AM–12:45 PM');await press(p,'Save');await p.getByRole('button',{name:'Overlaps 1',exact:true}).waitFor();
 if(await p.getByRole('button',{name:'Notes for Clothes worth keeping',exact:true}).isVisible())await press(p,'Notes for Clothes worth keeping');await press(p,'Edit notes for Clothes worth keeping');await p.getByLabel('Handover notes',{exact:true}).fill('Keep the blue thread for Ada. 交班草稿');await press(p,'Close notes');await p.getByLabel('Filter by volunteer',{exact:true}).selectOption('p1');await p.reload();
 const path=await download(p,'Save workspace (.json)','edited.json'),data=JSON.parse(await readFile(path,'utf8'));
 assert.equal(data.sessions.find(s=>s.id==='s1').start,'11:30');assert.equal(data.sessions.find(s=>s.id==='s1').end,'12:45');assert.deepEqual(data.noteDrafts,[['s2','Keep the blue thread for Ada. 交班草稿']]);assert.equal(data.view.volunteer,'p1');if(width<600)assert(data.view.openNotes.includes('s2'));assert.equal(data.sessions.length,6);
 const fresh=await browser.newContext({viewport:{width,height},hasTouch:width<600}),q=await fresh.newPage();q.setDefaultTimeout(7000);q.on('pageerror',e=>r.errors.push(e.message));await q.goto(url);await files(q);
 const [chooser]=await Promise.all([q.waitForEvent('filechooser'),press(q,'Open workspace…')]);await chooser.setFiles(path);await q.locator('#workspace-open:enabled').waitFor();
 const preview=await q.locator('#workspace-message').innerText();
 for(const detail of [width+'-edited.json','6 sessions','6/6 covered','1 overlap','1 draft','Clothes worth keeping','undo history'])assert(preview.includes(detail),detail);
 await press(q,'Open workspace');
 assert.equal(await q.getByLabel('Filter by volunteer',{exact:true}).inputValue(),'p1');
 await press(q,'Overlaps 1');await q.reload();
 assert.equal(await q.getByRole('button',{name:'Resume draft for Clothes worth keeping',exact:true}).count(),0);
 await press(q,'Resume 1 draft');assert.equal(await q.getByLabel('Handover notes',{exact:true}).inputValue(),'Keep the blue thread for Ada. 交班草稿');
 await press(q,'Close notes');assert.equal(await q.getByLabel('Filter by volunteer',{exact:true}).inputValue(),'p1');
 assert.equal(await q.locator('#conflict-filter').getAttribute('aria-pressed'),'true');
 await press(q,'Overlaps 1');await press(q,'Resume draft for Clothes worth keeping');assert.equal(await q.getByLabel('Handover notes',{exact:true}).inputValue(),'Keep the blue thread for Ada. 交班草稿');await press(q,'Save note');await press(q,'Undo last change');await press(q,'Undo last change');await q.reload();
 const restored=JSON.parse(await readFile(await download(q,'Save workspace (.json)','restored.json'),'utf8'));assert.deepEqual(restored.sessions,original.sessions);assert.deepEqual(restored.history,original.history);assert.equal(restored.noteDrafts.length,0);assert.deepEqual(restored.view,data.view);
 const csv=await download(q,'Spreadsheet (.csv)','schedule.csv'),html=await download(q,'Shareable schedule (.html)','schedule.html');
 const share=await fresh.newPage();await share.goto(pathToFileURL(html).href);assert.equal(await share.locator('article').count(),6);await share.getByRole('heading',{name:'Toasters & kettles',exact:true}).waitFor();assert((await share.locator('body').innerText()).includes('Bring the multimeter and spare fuses.'));await share.screenshot({path:out+'/'+width+'-shared.jpg',quality:80});
 await q.screenshot({path:out+'/'+width+'-restored.jpg',quality:80});assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(r.errors,[]);
 r.passed=true;r.csv=basename(csv);r.html=basename(html);r.checks=['Moved session removes one overlap','Unfinished handover note and filter survive reload','Preview identifies the file, session, coverage, overlaps, draft and replaced undo history','Editable workspace opens in a clean browser','Header resumes a hidden note while retaining the volunteer and overlap filters','Finish transferred note, undo it and undo schedule; all six original sessions and history restored','CSV and standalone HTML download; second browser reads six complete sessions'];
 results.push(r);console.log(width,'passed');await fresh.close();await context.close();
 }
}finally{await writeFile(out+'/results.json',JSON.stringify(results,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
