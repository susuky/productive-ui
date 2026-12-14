const run=require('./run.cjs'), tools=require('./workflows.cjs'),assert=require('node:assert/strict'),fs=require('fs');
run(async({pg:p,width,phone})=>{
 const t=tools(p,width,phone),base='output/'+(width===1440?'flow2':'flow1')+'-'+width+'-';
 await t.open(base+'normal.json',!phone);
 const s=await t.stat(),d=JSON.parse(fs.readFileSync(base+'normal.json','utf8'));
 const current=JSON.parse(s.json);
 assert.equal(current.info.layer_active,d.info.layer_active);
 assert.deepEqual(current.layers,d.layers);
 const v=await t.native();await t.pixels(base+'full.png',v,v,0);
 await t.shot('reopened');
 await t.paintGesture('#canvas_minipaint',.08,.23,.86,.23);
 assert((await t.native())!==v);
 console.log(width,'PASS original miniPaint opened native JSON, kept layers and selected layer, displayed matching current image and accepted another stroke.')
},'input/product');
