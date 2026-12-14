const {run}=require('./desk.cjs');
run(process.argv[2]||'verify',async({make,log})=>{
 const d=await make('source');
 await d.snap('01-meet');
 await d.edit('E50-S007',true);
 await d.enter('00:31.86');await d.snap('02-pending');await d.save();
 await d.scratch('E50-S001');await d.swap();await d.undo();await d.swap();
 await d.event('E100');await d.correct('E100-S001','01:12.31');await d.event('E50');
 await d.snap('03-current');
 const file=await d.download('json','meet');const receive=await make('receiver');
 await receive.import(file);await receive.edit('E50-S003');await receive.snap('04-received');
})
