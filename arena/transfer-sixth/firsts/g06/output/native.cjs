const assert=require('node:assert/strict');
require('./harness.cjs')(async({open,fs,base})=>{
 const p=await open();
 const step=async(name,fn)=>{try{await fn();console.log('PASS',name)}catch(e){process.exitCode=1;console.error('FAIL',name,e)}};
 const dot=fs.readFileSync('input/dependencies.dot','utf8');
 const setDot=async s=>{await p.evaluate(s=>GraphvizOnline.editor.session.setValueAndRenderGraphImmediately(s),s);await p.waitForTimeout(180)};
 await p.waitForSelector('.node');
 await p.locator('[data-node-id="check_west"]').focus();
 await p.keyboard.press('Enter');await p.fill('#note','test content\nsyntax');
 await step('keyboard selection',async()=>assert.equal(await p.inputValue('#nodes'),'check_west'));
 for (const format of ['svg','png','json','xdot','plain','ps']) {
  await step('download '+format,async()=>{
   await p.selectOption('#format select',format);
   await p.waitForSelector('#download[href]');
   const [d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);
   const name='output/'+d.suggestedFilename();
   await d.saveAs(name);const data=fs.readFileSync(name);
   console.log(name,data.length,data.subarray(0,45).toString('utf8'));
   assert.equal(d.suggestedFilename(),'graphviz.'+format);
   if(format==='png')assert.equal(data.subarray(1,4).toString(),'PNG');
   else{
    const str=data.toString();
    assert.ok(str.includes('check_west')||str.includes('Check'));
    assert.ok(!str.includes('data-active')&&!str.includes('test content'));
    if(format==='json')assert.equal(JSON.parse(str).edges.length,5);
    if(format==='svg')assert.ok(!str.includes('tabindex'));
    if(format==='ps')assert.ok(str.startsWith('%!PS'));
    if(format==='plain')assert.ok(str.startsWith('graph '));
    if(format==='xdot')assert.ok(str.includes('_draw_'));
   }
  });
 }
 await step('raw SVG',async()=>{
  await p.selectOption('#format select','svg');
  await p.check('#raw input');
  await p.waitForSelector('#text');
  assert.equal(await p.innerText('#text'),fs.readFileSync('output/graphviz.svg','utf8'));
  await p.uncheck('#raw input');
  await p.waitForSelector('.node');
  assert.equal(await p.inputValue('#note'),'test content\nsyntax');
 });
 for(const engine of ['neato','fdp','sfdp','circo','twopi','osage','patchwork','dot']){
  await step('layout '+engine,async()=>{
   await p.selectOption('#engine select',engine);
   await p.waitForTimeout(100);
   assert.ok(await p.locator('#error').isHidden(),await p.innerText('#error'));
   assert.equal(await p.inputValue('#nodes'),'check_west');
   assert.equal(await p.inputValue('#note'),'test content\nsyntax');
  });
 }
 await step('nop and nop2 on positioned graph',async()=>{
  await setDot('digraph A { a [pos="0,0!"]; b [pos="100,80!"]; a->b }');
  for(const engine of ['nop','nop2']) {
   await p.selectOption('#engine select',engine);
   await p.waitForTimeout(130);
   assert.ok(await p.locator('#error').isHidden(),await p.innerText('#error'));
   assert.equal(await p.locator('g.node').count(),2);
  }
  await p.selectOption('#engine select','dot');
 });
 await step('custom ids, duplicate labels, ports & clustered graph',async()=>{
  await setDot('digraph {subgraph cluster_0 {"two : nodes" [label="Shared"]; "a -> b" [label="Shared"]}; A -> {"two : nodes" "a -> b"}; "two : nodes":n -> Z; "a -> b" -> W; Y -> "two : nodes"; "two : nodes" -> "two : nodes" }');
  await p.click('[data-node-id="two : nodes"]');
  console.log(await p.locator('#incoming button').allTextContents(), await p.locator('#outgoing button').allTextContents());
  assert.equal(await p.locator('#incoming button').count(),3);
  assert.equal(await p.locator('#outgoing button').count(),2);
  await p.fill('#note','A\nB');
  await p.click('[data-node-id="a -> b"]');
  assert.equal(await p.inputValue('#note'),'');
  assert.deepEqual(await p.locator('#outgoing button').allTextContents(),['W']);
 });
 await step('syntax error and recovery',async()=>{
  await setDot(dot);
  await p.click('[data-node-id="check_west"]');
  await setDot('digraph { invalid -> ');
  await p.waitForSelector('#error');
  console.log('expected failure',await p.innerText('#error'));
  await p.screenshot({path:'output/syntax.png'});
  assert.equal(await p.getAttribute('#download','href'),null);
  await setDot(dot);
  assert.ok(await p.locator('#error').isHidden());
  assert.equal(await p.inputValue('#note'),'test content\nsyntax');
 });
 await step('bad file, retry and original example',async()=>{
  await p.setInputFiles('#load',{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{')});
  await p.waitForSelector('#status:not(:empty)');
  assert.equal(await p.inputValue('#note'),'test content\nsyntax');
  await p.setInputFiles('#load','output/graphviz-review.json');
  await p.waitForTimeout(240);
  assert.equal(await p.inputValue('#nodes'),'check_east');
  await p.click('#menu');
  await p.click('[data-source="original"]');
  await p.waitForTimeout(240);
  assert.equal(await p.locator('.node').count(),10);
  assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getValue()),fs.readFileSync('input/product/index.html','utf8').split('<pre id="editor">')[1].split('</pre>')[0]);
  await p.screenshot({path:'output/example.png'});
 });
 await step('old shared URLs',async()=>{
  const src='digraph { "a+" -> b }';
  const compressed=await p.evaluate(text=>LZString.compressToEncodedURIComponent(text),src);
  for(const suffix of ['?raw='+encodeURIComponent(src),'#'+encodeURIComponent(src),'?engine=neato&compressed='+encodeURIComponent(compressed)]) {
   const q=await open(390,640,base+suffix);
   await q.waitForSelector('.node');
   assert.equal(await q.evaluate(()=>GraphvizOnline.editor.getValue()),src);
   await q.context().close();
  }
 });
})
