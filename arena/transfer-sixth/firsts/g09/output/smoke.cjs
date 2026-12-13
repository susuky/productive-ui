require('./runner.cjs')(async({create,widths,url,assert,fs})=>{
 for (const [w,h] of widths) {
   const p=await create(w,h,url+'index.html');
   await p.shot('home');
   await p.tapOrClick('[data-node-id=check_west]');
   await p.locator('#note').fill('Inspect build\nAsk validation team');
   await p.tapOrClick('[data-mode=dot]');
   await p.evaluate(()=>GraphvizOnline.editor.setValue(GraphvizOnline.editor.getValue().replace('records -> publish;', 'records -> publish; check_west -> publish;'),-1));
   await p.waitForTimeout(450);
   await p.tapOrClick('[data-mode=diagram]');
   await p.waitForSelector('.note-marker');
   assert.equal(await p.locator('#identity').textContent(),'check_west');
   assert.equal(await p.locator('.subid').count(),2);
   assert.equal(await p.locator('#outgoing button').count(),2);
   assert.equal(await p.locator('#note').inputValue(),'Inspect build\nAsk validation team');
   await p.shot('edited');
   await p.context().close();
 }
 const p=await create(1440,900,url+'?url=dependencies.dot');
 await p.waitForSelector('[data-node-id=intake]');
 assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getValue()),fs.readFileSync('input/dependencies.dot','utf8'));
 const graph='digraph G { foo -> bar; }';
 await p.goto(url+'#'+encodeURIComponent(graph));
 await p.waitForSelector('[data-node-id=foo]');
 assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getValue()),graph);
 await p.context().close();
 console.log('PASS explicit index, same-origin URL, legacy hash, graph editing while diagram hidden, node, ID, note and direct adjacency refresh after edits');
})
