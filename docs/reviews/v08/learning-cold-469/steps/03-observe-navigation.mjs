export default async function(g){
 const p=g.apps['recipient-main'].page;
 const nav=await p.evaluate(()=>[...document.querySelectorAll('a,button,summary')].filter(e=>e.getBoundingClientRect().width>0).map(e=>({tag:e.tagName,role:e.getAttribute('role'),name:e.getAttribute('aria-label')||e.innerText,href:e.getAttribute('href'),html:e.innerText.trim()==='More'?e.outerHTML:null})));
 await p.goto('http://127.0.0.1:'+g.apps['recipient-main'].port+'/#/train?session=249fd3a8-96a8-4562-96c3-5681f8768d94&returnTo=%2Foverview',{waitUntil:'networkidle'});
 const row=p.locator('tbody[data-reorder-id="1b724745-2f7a-414d-a2a8-5ee14885fb14"]');await row.waitFor({state:'visible'});await row.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(180);await g.capture('recipient-completed-numeric-centered-320',p);
 const d=JSON.parse(await g.fs.readFile(g.path.join(g.evidence,'native-before-after-deltas.json'),'utf8'));
 const failures=(await g.fs.readdir(g.evidence)).filter(x=>/^first-failure-\d+\.json$/.test(x));
 const reports=await Promise.all(failures.map(async f=>({file:f,...JSON.parse(await g.fs.readFile(g.path.join(g.evidence,f),'utf8'))})));
 await g.fs.writeFile(g.path.join(g.evidence,'first-failure-index.json'),JSON.stringify(reports,null,2));
 return {nav,failures:reports,deltas:Object.fromEntries(Object.entries(d).map(([k,v])=>[k,{recordCounts:v.recordCounts,changed:v.changed.map(r=>({id:r.id,kind:r.kind,fields:r.fields.map(f=>f.field)})),added:v.added,removed:v.removed,sessionNoteDraftsUnchanged:v.sessionNoteDraftsUnchanged,allMediaUnchanged:v.attachments.every(x=>x.equalBytes)}]))};
}