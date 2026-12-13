require('./runner.cjs')(async (browser,url)=>{
for(const [width,height] of [[1440,900],[390,844]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600});p.setDefaultTimeout(5000);
 await p.goto(url);await p.waitForSelector('g.node');await p.screenshot({path:'output/before-'+width+'.png'});
 if(width>600) console.log(await p.evaluate(async()=>{
 const v=await Viz.instance(),src=await (await fetch('exhibit.dot')).text();
 const a=JSON.parse(v.render(src,{format:'json0'}).output);
 const b=v.renderSVGElement(src);
 return [a.objects.map(n=>[n._gvid,n.name,n.label,n.nodes,n.id]),a.edges.map(e=>[e._gvid,e.tail,e.head]),b.outerHTML.slice(0,2300),v.render(src,{format:'dot_json'}).output.slice(0,1000)];
 }));
 }
});
