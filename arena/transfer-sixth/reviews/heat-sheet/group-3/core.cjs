const path=require('node:path'), fs=require('node:fs');
const {run,write}=require('./desk.cjs');
async function reopen(d){d.act('close tab','same BrowserContext');await d.p.close();await d.open()}
async function printFirst(d){
 const sel=d.select('#paper','#paper','#sheets','#pages');
 const p=d.p;
 p.on('console',msg=>{const t=msg.text();if(t.startsWith('print-observer '))d.history.print.push(JSON.parse(t.slice(15)))});
 await p.evaluate(selector=>{
  for(const event of ['beforeprint','afterprint'])window.addEventListener(event,()=>{
   const content=document.querySelector(selector);
   console.log('print-observer '+JSON.stringify({event,stamp:performance.now(),sections:[...content.children].map(e=>({heading:(e.querySelector('h1:last-of-type, h2')||e).textContent,html:e.outerHTML,rows:[...e.querySelectorAll('table')].map(table=>[...table.tBodies[0].rows].map(row=>[...row.cells].map(c=>c.textContent)))}))}));
  })
 },sel);
 if(d.i===2&&d.mobile)await d.hit('#file');
 await d.hit(d.select('#print','#print',d.mobile?'dialog [data-action=print]':'#print','[data-act=print]'));
 await p.waitForTimeout(220);write(path.join(d.folder,'h12-print-events.json'),d.history.print);
 await p.emulateMedia({media:'print'});await d.snap('h12-print-view');
}
run(process.argv[2]||'core',async({a,folder,make,log,size})=>{
 const d=await make('H01–06 source');
 await d.snap('h01-fifty');
 await d.event('E100');await d.snap('h01-hundred');
 if(d.i===2&&d.mobile){await d.hit('[data-action=heat][data-heat="2"]');await d.snap('h01-hundred-2')}
 await d.event('E50');await d.download('json','h02-initial');
 await d.edit('E50-S007',true);await d.enter('00:31.86');await d.snap('h03-pending');await d.save();
 await d.edit('E50-S007');await d.snap('h03-readback');await d.hit('dialog [aria-label=Close]');
 await d.download('json','h03-corrected');
 await d.scratch('E50-S001');await d.snap('h04-vacant');await d.download('json','h04-scratch');
 await d.swap();await d.snap('h05-swapped');await d.download('json','h05-swap');
 await d.undo();await d.snap('h05-restored');await d.download('json','h05-undo');
 await d.swap();await d.download('json','h05-repeat');
 await d.event('E100');await d.correct('E100-S001','01:12.31');await d.snap('h06-hundred');
 await d.event('E50');await d.snap('h06-fifty');await d.download('json','h06-combined');
 const clean=await make('H07 clean reseed');
 await clean.correct('E50-S007','00:31.86');await clean.download('json','h07-prior');
 await clean.hit(clean.select('[data-action=reseed]','#reseed','#seed','[data-act=reseed]'));
 await clean.snap('h07-prompt');
 await clean.hit(clean.select('[data-action=confirm-seed]','#confirmSeed','[data-action=seed]','[data-act=applySeed]'));
 if(clean.i===2&&clean.mobile&&await clean.loc('[data-action=heat][data-heat="2"][aria-pressed=false]').isVisible())await clean.hit('[data-action=heat][data-heat="2"]');
 await clean.snap('h07-new');await clean.download('json','h07-reseed');
 await clean.close();
 await d.download('json','h07-original');
 await reopen(d);await d.snap('h08-reopened');await d.download('json','h08-reopened-meet');
 await d.edit('E50-S007');await d.snap('h08-edit');await d.hit('dialog [aria-label=Close]');
 const json=await d.download('json','h09-handoff');
 const r=await make('H09–11 receiver');
 await r.snap('h09-fresh');await r.import(json);await r.snap('h09-accepted');await r.download('json','h09-received');
 await r.edit('E50-S003',true);await r.snap('h10-before');await r.enter('00:34.21');await r.save();
 await r.snap('h10-saved');await r.download('json','h10-edited');
 await r.undo();await r.snap('h10-rolled-back');await r.download('json','h10-undo');
 await reopen(r);await r.snap('h10-reopened');await r.download('json','h10-reopened-meet');
 await r.download('csv','h11-receiver');await d.download('csv','h11-source');
 await d.close();await r.close();
 const printer=await make('H12 fresh print first');
 await printer.import(json);await printer.snap('h12-preprint');await printFirst(printer);await printer.close();
 const pdf=await make('H12 independent fresh native PDF');
 await pdf.import(json);await pdf.snap('h12-prepdf');
 pdf.act('printToPDF','A4, preferCSSPageSize');
 await pdf.p.pdf({path:path.join(folder,'h12-sheets.pdf'),format:'A4',printBackground:true,preferCSSPageSize:true});
 console.log(a,size[0],printer.history.print.map(e=>e.event))
});

