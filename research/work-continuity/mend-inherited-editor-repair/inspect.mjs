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
  r.resumedFields=[];
  for(let i=1;i<=Number(process.env.N||12);i++){ const mode='revert';
   const c=await browser.newContext({viewport:{width,height}}),pages=await Promise.all([0,1,2].map(()=>c.newPage())),[a,b,z]=pages;
   for(const page of pages){page.setDefaultTimeout(7000);page.on('pageerror',e=>r.errors.push(e.message));await page.goto(url)}
   const get=async suffix=>JSON.parse(await readFile(await download(z,'Save workspace (.json)','resumed-'+mode+'-'+i+'-'+suffix+'.json'),'utf8'));
   const session=original.sessions.find(s=>s.id==='s1'),note=mode.startsWith('note-'),edited=mode.endsWith('edit-again')||mode==='note-replace';
   const draft='HOLD\n交接',local='  桌 7\n  café  ',field=note?'Handover notes':'Session notes';
   const enter=(page,label,value)=>page.getByLabel(label,{exact:true}).fill(value);
   const text=page=>page.getByLabel(field,{exact:true});
   for(const page of pages){
    await page.evaluate(()=>{window.records=[];for(const type of ['change','input','click','storage','focus','blur','beforeinput'])window.addEventListener(type,e=>{if(type!=='storage'||e.key.includes('drafts'))window.records.push({t:Date.now(),type,id:e.target.id,v:e.target.value,new:e.newValue,old:e.oldValue})},true)})
   }
   await press(a,(note?'Edit notes for ':'Edit ')+session.title);
   if(!note){await enter(a,'Starts','09:15');await a.locator('#session-details summary').click()}
   await text(a).fill(draft);
   const pending=note?{noteDrafts:[['s1',draft]]}:{sessionDrafts:[['s1',{start:'09:15',notes:draft}]]};
   assert.deepEqual(await get('first'),{...original,...pending});
   await press(b,'Resume 1 draft');assert.equal(await text(b).inputValue(),draft);
   if(!note){assert.equal(await b.locator('#start').inputValue(),'09:15');await enter(b,'Workbench','Bench B')}
   if(mode==='note-replace'){
    await press(a,'Close notes');await a.getByRole('dialog').waitFor({state:'hidden'});await press(a,'Resume 1 draft');
   }
   if(edited)await text(b).fill(local);
   if(mode==='revert'){
    await enter(a,'Starts',session.start);await text(a).fill(session.notes);await press(a,'Close editor and keep draft');
   }else await press(a,'Discard');
   await a.getByRole('dialog').waitFor({state:'hidden'});
   const patch={...(!note?{station:'Bench B'}:{}),...(edited?{notes:local}:{})};
   const remaining=note?{noteDrafts:edited?[['s1',local]]:[]}:{sessionDrafts:[['s1',patch]]};
   const actual=await get('withdrawn');
   const trace=await Promise.all(pages.map(page=>page.evaluate(()=>({events:window.records,station:document.querySelector('#station').value}))));
   await writeFile(out+'/'+i+'-trace.json',JSON.stringify(trace,null,2));
   try{assert.deepEqual(actual,{...original,...remaining});console.log('PASS',i)}catch(e){console.log('FAIL',i,JSON.stringify(actual.sessionDrafts),trace[1].station);process.exitCode=1}
   await c.close();continue;
   if(!note)assert.equal(await b.locator('#start').inputValue(),session.start);
   assert.equal(await text(b).inputValue(),edited?local:session.notes);
   await press(b,note?'Save note':'Save');
   const expected=structuredClone(original);
   if(Object.keys(patch).length){expected.history.push(original.sessions);Object.assign(expected.sessions.find(s=>s.id==='s1'),patch)}
   await z.reload();assert.deepEqual(await get('saved'),expected);
   if(Object.keys(patch).length){await press(b,'Undo last change');assert.deepEqual(await get('undo'),original)}
   r.resumedFields.push({mode,passed:true});await c.close();
  }
  assert.deepEqual(r.errors,[]);
  r.checks.push('Resumed fields follow a discard or a return to the saved value. Later input in the receiving tab stays in its draft and saves independently.');
 results.push(r);console.log(width,'passed');await context.close();
 }
}finally{await writeFile(out+'/results.json',JSON.stringify(results,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
