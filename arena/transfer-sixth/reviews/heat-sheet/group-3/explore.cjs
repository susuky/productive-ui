const {run}=require('./desk.cjs');
const path=require('node:path');
run(process.argv[2]||'explore',async({a,size,folder,make,log})=>{
 const input=path.join(__dirname,process.argv[3]||'core1',a,size.join('x'),'h09-handoff.json');
 const target='E50-S003';
 const d=await make('Interrupted draft in received meet');await d.import(input);
 await d.edit(target);await d.enter('00:34.2');await d.snap('draft-interrupted');
 d.act('close tab','without submit');await d.p.close();await d.open();await d.snap('draft-reopen');
 if(!await d.loc(d.input).isVisible())await d.edit(target);await d.snap('draft-readback');
 await d.enter('00:60.42');await d.save();await d.snap('invalid');
 if(!await d.loc(d.input).isVisible())await d.edit(target);
 await d.enter('00:34.22');await d.snap('pending');
 await d.hit('dialog [aria-label=Close]');await d.snap('closed');
 const file=await d.download('json','closed-meet');await d.close();
 const r=await make('After Close, export and transfer');await r.import(file);
 await r.edit(target);await r.snap('draft-receiver');await r.enter('00:34.22');await r.save();
 await r.download('json','recover');await r.undo();await r.download('json','recover-undo');await r.close();
 const f=await make('Fill vacant lane from another heat, then undo');
 await f.import(input);await f.edit(target);
 await f.hit(f.select('dialog [data-action=move]','#goMove','dialog [data-action=move]','dialog [data-act=move]'));
 if(f.i===2)await f.hit('dialog [data-action=pick][data-heat="2"]');
 await f.snap('fill-picker');
 await f.hit(f.select('button.record[data-action=target][data-heat="2"][data-lane="5"]','[data-target="2,5"]','dialog [data-action=assign][data-lane="5"]','[data-act=place][data-h="2"][data-l="5"]'));
 await f.snap('fill-active');await f.download('json','filled');await f.download('csv','filled');
 await f.undo();await f.snap('fill-undone');await f.download('json','fill-undo');
 const q=await make('Continue with filled lane');await q.import(path.join(folder,'filled.json'));
 await q.snap('filled-received');await q.download('json','filled-readback');
})

