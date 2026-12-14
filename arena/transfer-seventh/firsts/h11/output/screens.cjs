require('./harness.cjs')(async(visit,assert,fs)=>{
 for(const [width,height] of [[1440,900],[390,640],[320,480]]) {
  const p=await visit(width,height);
  await p.screenshot({path:'output/'+width+'-initial.png'});
  console.log(await p.locator('#plot, .band.active .move,.band.active .handle,#regions article').evaluateAll(nodes=>nodes.map(n=>[n.className,n.getBoundingClientRect().toJSON()].map((x,i)=>i?[x.x,x.y,x.width,x.height]:x))));
  await p.locator('[data-id="R03"] .move')[width===1440?'click':'tap']();
  await p.screenshot({path:'output/'+width+'-selected.png'});
  await p.locator('#edit')[width===1440?'click':'tap']();
  await p.screenshot({path:'output/'+width+'-dialog.png'});
  await p.context().close();
 }
});
