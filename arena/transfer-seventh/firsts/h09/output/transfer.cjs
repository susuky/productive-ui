const fs=require('node:fs'),assert=require('node:assert/strict');
require('./run.cjs')(async fresh=>{
 for(const [src,dst] of [[1440,320],[390,1440]]){
 const {page:p,ctx,press,capture}=await fresh(dst);
 const tap=sel=>press(p.locator(sel));
 const file='output/'+src+'-project.json';
 const {comparison,layers,info}=JSON.parse(fs.readFileSync(file));
 const [picker]=await Promise.all([p.waitForEvent('filechooser'),tap('#open-art')]);
 await picker.setFiles(file);
 await p.locator('#pin-art.pinned').waitFor();
 const state=await p.evaluate(()=>[AppConfig.layers.map(l=>l.id),AppConfig.layer.id]);
 assert.deepEqual(state,[layers.map(l=>l.id),info.layer_active]);
 await tap('#compare-art');
 const data=await p.evaluate(()=>[document.querySelector('#proof-before').toDataURL(),document.querySelector('#split-value').textContent]);
 assert(data[0]===comparison.before);
 assert(data[1].includes(Math.round(comparison.split*info.width)+' px'));
 await tap('#back-to-edit');
 await tap('#canvas_minipaint');
 await tap('#compare-art');
 await capture('transfer');
 const saved=await p.evaluate(()=>[document.querySelector('#proof-before').toDataURL(),document.querySelector('#split-value').textContent,State.action_history_index]);
 assert(saved[0]===data[0]);assert.equal(saved[1],data[1]);assert(saved[2]>1);
 console.log('PASS',src,'to',dst,'selected layer',state[1],'split',saved[1],'post-open action count',saved[2]);
 await ctx.close();
 }
})
