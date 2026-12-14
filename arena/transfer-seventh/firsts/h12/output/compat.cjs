const run=require('./host.cjs'),actions=require('./actions.cjs'),fs=require('fs'),assert=require('assert/strict');
run(async start=>{for(const w of [320,390,1440]){
 const {p,nativeOpen,shot,state,drag,wait}=await actions(start,w)
 const json='output/'+w+'-editor.json',desired=JSON.parse(fs.readFileSync(json))
 await nativeOpen(json);await wait(160);
 const live=await state();assert.equal(live.layer,desired.info.layer_active);assert.equal(live.layers.length,desired.layers.length);
 const png=await p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 assert.deepEqual(Buffer.from(png.split(',')[1],'base64'),fs.readFileSync('output/'+w+'-changed.png'));
 await shot('original-reopened');await drag('#canvas_minipaint',.1,.92,.9,.92);
 const s=await state();console.log('original',w,live.layers.length,'layers, active',live.layer,'reopened all pixels; after stroke',s.history);
 assert.equal(s.history.length,2);await shot('original-continued');
}},'input/product')
