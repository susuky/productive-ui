globalThis.svgMetrics=async p=>p.evaluate(nodeIds=>{
 const svg=document.querySelector('svg'), rect=e=>e.getBBox();
 const texts=[...svg.querySelectorAll('text')].map(e=>({id:e.id,label:e.getAttribute('aria-label')||e.textContent,font:parseFloat(getComputedStyle(e).fontSize),lineHeight:getComputedStyle(e).lineHeight,box:JSON.parse(JSON.stringify(e.getBBox().toJSON()))}));
 const overlap=(a,b)=>Math.min(a.x+a.width,b.x+b.width)>Math.max(a.x,b.x)+1&&Math.min(a.y+a.height,b.y+b.height)>Math.max(a.y,b.y)+1;
 const textOverlaps=[];for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++)if(overlap(texts[i].box,texts[j].box))textOverlaps.push([texts[i].id,texts[j].id]);
 const nodeFits=[],edgeNodeOverlaps=[];
 for(const id of nodeIds){
  const shape=svg.querySelector('#'+id),box=rect(shape);
  const owned=texts.filter(t=>id==='reader'?t.id==='reader-label':t.id===id+'-title'||t.id.startsWith(id+'-detail-'));
  nodeFits.push({id,box:{x:box.x,y:box.y,width:box.width,height:box.height},textIds:owned.map(t=>t.id),fit:owned.every(t=>t.box.x>=box.x-1&&t.box.y>=box.y-1&&t.box.x+t.box.width<=box.x+box.width+1&&t.box.y+t.box.height<=box.y+box.height+1)});
  for(const t of texts.filter(t=>t.id.endsWith('-label')&&t.id!=='reader-label'))if(overlap(t.box,box))edgeNodeOverlaps.push({label:t.id,node:id});
 }
 return{viewBox:svg.getAttribute('viewBox'),width:svg.getBoundingClientRect().width,height:svg.getBoundingClientRect().height,pageWidth:document.documentElement.scrollWidth,viewport:{width:innerWidth,height:innerHeight},textOverlaps,nodeFits,edgeNodeOverlaps,texts,revision:svg.dataset.layoutRevision||document.querySelector('.canvas')?.dataset.layoutRevision};
},JSON.parse(fs.readFileSync(path.resolve('docs/studies/editable-diagram/refinement-4/output/architecture.json'),'utf8')).nodes.map(n=>n.id));
const c=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});contexts.push(c);await c.setOffline(true);
globalThis.svgPage=await c.newPage();svgPage.setDefaultTimeout(10000);svgPage.on('pageerror',e=>log({type:'svg-pageerror',error:String(e)}));
await svgPage.goto('file://'+svgDownload.file);
await svgPage.waitForFunction(()=>Number(document.documentElement.dataset.layoutRevision)>0);
await svgPage.screenshot({path:path.join(dir,'standalone-svg-normal.png'),fullPage:true});
await svgPage.screenshot({path:path.join(dir,'standalone-svg-normal-viewport.png')});
const normal=await svgMetrics(svgPage);
const samples=await svgPage.evaluate(()=>{
 const all=[...document.querySelectorAll('*')].filter(e=>e.getClientRects().length);
 const before=all.map((e,i)=>{const s=getComputedStyle(e);return{i,id:e.id,tag:e.tagName,fontSize:s.fontSize,lineHeight:s.lineHeight}});
 const revision=document.documentElement.dataset.layoutRevision;
 all.forEach((e,i)=>{e.style.setProperty('font-size',parseFloat(before[i].fontSize)*2+'px','important');if(before[i].lineHeight!=='normal')e.style.setProperty('line-height',parseFloat(before[i].lineHeight)*2+'px','important');});
 return{before,applied:all.map((e,i)=>({i,fontSize:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight})),revision};
});
await svgPage.waitForFunction(previous=>Number(document.documentElement.dataset.layoutRevision)>Number(previous),samples.revision);
const enlarged=await svgMetrics(svgPage);
await svgPage.screenshot({path:path.join(dir,'standalone-svg-double.png'),fullPage:true});
await svgPage.screenshot({path:path.join(dir,'standalone-svg-double-viewport.png')});
const result={file:svgDownload,normal,samples,enlarged};
fs.writeFileSync(path.join(dir,'standalone-svg.json'),JSON.stringify(result,null,2));
return{normal:{width:normal.width,textOverlaps:normal.textOverlaps,nodeFit:normal.nodeFits.filter(n=>n.fit).length,edgeNodeOverlaps:normal.edgeNodeOverlaps},enlarged:{width:enlarged.width,height:enlarged.height,textOverlaps:enlarged.textOverlaps,nodeFit:enlarged.nodeFits.filter(n=>n.fit).length,edgeNodeOverlaps:enlarged.edgeNodeOverlaps},count:samples.before.length,exact:samples.applied.filter((x,i)=>parseFloat(x.fontSize)===parseFloat(samples.before[i].fontSize)*2).length};
