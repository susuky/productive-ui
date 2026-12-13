const test=require('./harness.cjs'),assert=require('node:assert/strict');
const d='digraph "Team" { subgraph cluster_A { "client.a" [label="Worker"]; "b 2" [label="Worker"]; } "service A" -> {"client.a" "b 2"} -> "cache" -> "final"; "service A"->"client.a"; "client.a" -> "client.a"; "client.a" -> "cache"; }';
test(async(open,url)=>{
 const p=await open(320,480,url+'?raw='+encodeURIComponent(d));
 await p.act('g.node[data-id="client.a"]');await p.waitForTimeout(460);await p.shot('extra-tap');
 const frame=await p.locator('#review').boundingBox(),box=await p.locator('g.node[data-id="client.a"]').boundingBox();console.log('canvas',frame,'selected',box);assert.ok(box.y>=frame.y-1&&box.y+box.height<=frame.y+frame.height+1);
 await p.act('#note');await p.keyboard.insertText('Complex 你好\nLine 2\nLine3');await p.act('#share');const link=await p.locator('#shareurl').inputValue();
 const q=await open(1440,900,link);assert.equal(await q.locator('#node-id').innerText(),'client.a');assert.equal(await q.locator('#note').inputValue(),'Complex 你好\nLine 2\nLine3');assert.equal(await q.evaluate(()=>GraphvizOnline.editor.getValue()),d);
 await q.act('g.node[data-id="b 2"]');assert.equal(await q.locator('#note').inputValue(),'');
 await q.act('g.node[data-id="client.a"]');await q.locator('#note').fill('');await q.reload();await q.waitForSelector('g.node[data-id="client.a"]');assert.equal(await q.locator('#note').inputValue(),'');assert.equal(await q.locator('#node-id').innerText(),'client.a');
 console.log('Cross-device custom graph / deletion PASS');
}).catch(e=>{console.error(e);process.exitCode=1})
