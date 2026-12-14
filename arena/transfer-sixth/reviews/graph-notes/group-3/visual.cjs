const {run,src,east,west}=require('./common-visual.cjs')
run(process.argv[2]||'visual-replay',async t=>{
 await t.init();await t.shot('00-loaded');await t.example();await t.shot('01-original')
 await t.dotInput(src);await t.shot('02-source')
 await t.toGraph();await t.shot('02-graph')
 await t.select('east');await t.note(east);await t.shot('03-east')
 await t.select('west');await t.note(west);await t.shot('03-west')
 await t.select('east');await t.shot('03-notes')
 await t.engine('neato')
 if(!t.mobile&&t.a!=='Y25'){await t.act(t.id.diag);await t.act(t.id.dot);await t.shot('04-dot');await t.act(t.id.split)}
 else if(!t.mobile){await t.act(t.id.dot);await t.shot('04-diagram');await t.act(t.id.dot)}
 else{await t.toDot();await t.shot('04-dot');await t.toGraph()}
 await t.pause(320);await t.shot('04-neato')
 const file=await t.transfer();await t.receive(file);await t.shot('05-receiver');await t.act('#note');await t.shot('05-edit')
})
