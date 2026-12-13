require('./runner.cjs')(async({app,load,sizes,assert,errors,outside})=>{
 const advanced='digraph Demo {subgraph cluster_1 { "my:id" [label="Hi"]; box [shape=record,label="<a>In|<b>Out"]; } box:b -> "my:id"; "my:id" -> {"Ω" x}; "Ω" -> "my:id"; "my:id" -> "my:id"; }';
 for (const size of sizes){
  const {p,act,context,touch,snap}=await load(size,app+'?raw='+encodeURIComponent(advanced));
  const key=k=>p.keyboard.press(k);
  const source=()=>p.evaluate(()=>GraphvizOnline.editor.getValue());
  const ids=group=>p.locator('.'+group+' .peer').evaluateAll(buttons=>buttons.map(b=>b.dataset.id).sort());
  await act('#surface [data-id="my:id"]');
  assert.deepEqual(await ids('incoming'),['box','my:id','Ω']);
  assert.deepEqual(await ids('outgoing'),['my:id','x','Ω']);
  await snap('advanced');
  await act('#note');
  await p.keyboard.insertText('Check the port\nLine 2');
  await act('nav [data-view=dot]');if(touch)await act('#editor .ace_scroller');
  await key('Control+a');await p.keyboard.insertText('digraph Bad { a ->');
  await p.waitForTimeout(360);
  await act('nav [data-view=diagram]');
  assert.ok(await p.locator('#error').isVisible());
  await snap('invalid');
  await act('nav [data-view=dot]');if(touch)await act('#undo');else await key('Control+z');
  await p.waitForTimeout(350);await act('nav [data-view=diagram]');
  assert.equal(await source(),advanced);
  assert.ok(!await p.locator('#error').isVisible());
  assert.equal(await p.locator('#note').inputValue(),'Check the port\nLine 2');
  await act('#share');await act('#copy');await p.waitForTimeout(230);
  console.log(size[0],'copy label',await p.locator('#copy').textContent());
  await act('#share-panel [data-close]');
  await act('#open');await act('#dependencies');
  if(touch)await act('#collapse');
  await snap('fit');
  const read=()=>p.locator('.svg-pan-zoom_viewport').getAttribute('transform');
  const before=await read();
  const box=await p.locator('#surface').boundingBox();
  const x=box.x+box.width/2, y=box.y+box.height/2;
  if(touch){
    const cdp=await context.newCDPSession(p);
    const dispatch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
    await dispatch('touchStart',x);await dispatch('touchMove',x+15);await dispatch('touchMove',x+40);await dispatch('touchEnd');
    await cdp.detach();
  } else {
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+45,y,{steps:6});await p.mouse.up();
  }
  await p.waitForTimeout(180);assert.notEqual(await read(),before);
  await act('#fit');await p.waitForTimeout(160);
  console.log(size[0],'PASS ports, quotes, unicode, subgraph, loop, invalid+Undo, physical pan');
  if(touch)await act('#collapse');
  await act('#engine select');await key('End');await key('Enter');await p.waitForTimeout(250);
  await snap('patchwork');
  console.log('patchwork',await p.locator('#engine select').inputValue(),await p.evaluate(()=>[document.body.scrollWidth,innerWidth]),await p.locator('#error').textContent());
  await context.close();
 }
 const {p,context}=await load(sizes[0],app+'?presentation=editable,hide-options,show-engine&url=dependencies.dot');
 assert.ok(await p.locator('#engine').isVisible());assert.ok(!await p.locator('#format').isVisible());assert.ok(!await p.locator('#inspector').isVisible());
 await context.close();
 const legacy=await load(sizes[2],app+'#'+encodeURIComponent('digraph legacy { a -> b }'));
 assert.equal(await legacy.p.locator('.node').count(),2);
 await legacy.context.close();
 console.log('presentation, local ?url and legacy fragment PASS');
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
})
