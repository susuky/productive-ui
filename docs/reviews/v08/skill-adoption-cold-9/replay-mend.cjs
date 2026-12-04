const fs = require('fs');
const { chromium } = require('playwright');
const dir = 'docs/reviews/v08/skill-adoption-cold-9';
const base = 'http://127.0.0.1:5840';
const fixture = JSON.parse(fs.readFileSync('.artifacts/v08/novice-repair-five/entered-work.json','utf8'));
const expected = JSON.parse(fixture.origins[0].localStorage[0].value);
const records = [];
const report = (version, name, data) => { const r={version,name,...data};records.push(r);console.log(JSON.stringify(r)); };
async function expandDetails(page) {
  const summary=page.getByText('Session details & notes',{exact:true});
  if (!await summary.evaluate(x=>x.closest('details').open)) await summary.click();
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  for (const version of ['fifth','seventh']) {
   const context=await browser.newContext({viewport:{width:390,height:667},acceptDownloads:true,storageState:{cookies:[],origins:[{origin:base,localStorage:fixture.origins[0].localStorage}]}});
   const page=await context.newPage();page.setDefaultTimeout(8000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/studies/repair-cafe/'+version+'/',{waitUntil:'networkidle'});
   const entered=await page.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1')));
   report(version,'entered-work',{sessionsPreserved:JSON.stringify(entered.sessions)===JSON.stringify(expected.sessions),historyPreserved:JSON.stringify(entered.history)===JSON.stringify(expected.history)});
   await page.getByRole('button',{name:'Resolve Priya Shah overlap between Toasters & kettles and Clothes worth keeping',exact:true}).click();
   await page.getByRole('button',{name:'Save assignment',exact:true}).click();
   const resolved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1')));
   report(version,'resolved',{dialogStillOpen:await page.locator('dialog[open]').count(),s1:resolved.sessions.find(x=>x.id==='s1'),s2:resolved.sessions.find(x=>x.id==='s2'),otherFactsPreserved:resolved.sessions.every((s,i)=>s.start===expected.sessions[i].start&&s.end===expected.sessions[i].end&&s.notes===expected.sessions[i].notes)});
   if (await page.getByRole('button',{name:'Done',exact:true}).isVisible()) await page.getByRole('button',{name:'Done',exact:true}).click();
   await page.getByRole('button',{name:'Undo last change',exact:true}).click();
   const undone=await page.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1')));
   report(version,'undo-restored',{sessionsPreserved:JSON.stringify(undone.sessions)===JSON.stringify(expected.sessions)});
   await page.getByRole('button',{name:'Edit Bikes back on the road',exact:true}).click();
   await expandDetails(page);
   const note='Cold9 durable note: bring a brake cable; keep the old component for comparison.';
   await page.locator('#notes').fill(note);
   await page.evaluate(()=>{window.__cold9SetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Cold9 quota probe','QuotaExceededError')}});
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   report(version,'failed-save',{note:await page.locator('#notes').inputValue(),dialog:await page.locator('dialog[open]').innerText(),errors:[...errors]});
   await page.screenshot({path:dir+'/mend-'+version+'-failed-save-short.png'});
   await page.evaluate(()=>Storage.prototype.setItem=window.__cold9SetItem);
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   await page.reload({waitUntil:'networkidle'});
   await page.getByRole('button',{name:'Edit Bikes back on the road',exact:true}).click();
   await expandDetails(page);
   report(version,'retry-reload',{exactNote:await page.locator('#notes').inputValue()===note,errors:[...errors]});
   const longTitle='Bikes back on the road — children’s bicycles, accessible trikes & cargo bikes';
   await page.locator('#title').fill(longTitle);
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   await page.setViewportSize({width:320,height:568});
   await page.screenshot({path:dir+'/mend-'+version+'-long-title-320.png'});
   report(version,'long-title-320',{width:await page.evaluate(()=>innerWidth),scrollWidth:await page.evaluate(()=>document.documentElement.scrollWidth),title:await page.getByRole('button',{name:'Edit '+longTitle,exact:true}).getAttribute('aria-label')});
   await page.getByRole('button',{name:'Edit '+longTitle,exact:true}).click();
   await expandDetails(page);
   await page.screenshot({path:dir+'/mend-'+version+'-expanded-editor-320.png'});
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   report(version,'expanded-editor-save',{dialogOpen:await page.locator('dialog[open]').count()});
   await page.setViewportSize({width:1440,height:1000});
   await page.locator('summary[aria-label="Export schedule"]').click();
   const pendingDownload=page.waitForEvent('download');
   await page.locator('#export-csv').click();
   const download=await pendingDownload;await download.saveAs(dir+'/mend-'+version+'-export.csv');
   report(version,'export',{filename:download.suggestedFilename(),containsNote:fs.readFileSync(dir+'/mend-'+version+'-export.csv','utf8').includes(note),containsLongTitle:fs.readFileSync(dir+'/mend-'+version+'-export.csv','utf8').includes(longTitle)});
   await page.locator('summary[aria-label="Export schedule"]').click();
   await page.evaluate(()=>document.documentElement.style.zoom='2');
   await page.screenshot({path:dir+'/mend-'+version+'-zoom2.png'});
   report(version,'css-zoom2-proxy',{viewport:await page.evaluate(()=>innerWidth),documentWidth:await page.evaluate(()=>document.documentElement.scrollWidth),bodyWidth:await page.evaluate(()=>document.body.getBoundingClientRect().width)});
   await context.close();
  }
 } finally { fs.writeFileSync(dir+'/rubric-completion-operations.json',JSON.stringify(records,null,2));await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
