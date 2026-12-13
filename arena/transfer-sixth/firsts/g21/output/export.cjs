const fs=require('node:fs');
require('./runner.cjs')(async({load,sizes,assert,errors,outside})=>{
 for(const size of sizes) {
  const {p,context,act,snap,touch}=await load(size);
  const press=k=>p.keyboard.press(k);
  const pick=async(id,index)=>{
   const selector='#'+id+' select';
   if(touch)await act(selector);else await p.locator(selector).focus();
   await press('Home');
   for(let j=0;j<index;j++)await press('ArrowDown');
   await press('Enter');await p.waitForTimeout(180);
  };
  const original=await p.evaluate(()=>GraphvizOnline.editor.getValue());
  await act('#raw');await p.waitForSelector('#text');
  assert.match(await p.locator('#text').textContent(),/<svg/);
  await snap('raw');
  await act('#raw');
  for(const [i,format] of ['svg','png','json','xdot','plain','ps'].entries()) {
   if(i)await pick('format',i);
   assert.equal(await p.locator('#format select').inputValue(),format);
   await p.waitForSelector('#download[href]');
   await p.waitForSelector(i===0?'#surface svg':i===1?'#surface img':'#text');
   await snap(format);
   const got=p.waitForEvent('download');
   if(touch)await act('#download');else await p.locator('#download').press('Enter');
   const download=await got;
   const file='output/'+size[0]+'-graph.'+format;
   await download.saveAs(file);
   assert.equal(download.suggestedFilename(),'graphviz.'+format);
   const bytes=fs.readFileSync(file);
   const text=bytes.toString('utf8');
   if(format==='svg'){assert.match(text,/<svg/);assert.doesNotMatch(text,/id-tag|pan-zoom/)}
   if(format==='png'){assert.equal(bytes.subarray(1,4).toString(),'PNG');assert.ok(bytes.readUInt32BE(16)>10)}
   if(format==='json'){const obj=JSON.parse(text);assert.equal(obj.edges.length,5)}
   if(format==='xdot')assert.match(text,/_draw_/);
   if(format==='plain')assert.match(text,/^graph /);
   if(format==='ps')assert.match(text,/^%!PS/);
   assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getValue()),original);
   console.log(size[0],'PASS',format,bytes.length);
  }
  await act('#return');
  await act('#open');await act('#original');
  await p.waitForSelector('#surface [data-id=a0]');
  await snap('original');
  await act('#open');await act('#dependencies');
  await p.waitForSelector('#surface [data-id=records]');
  assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getValue()),original);
  await context.close();
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
})
