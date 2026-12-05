async p=>p.evaluate(nodeIds=>{
 const svg=document.querySelector('.canvas svg')||document.querySelector('svg'), rect=e=>e.getBBox();
 const texts=[...svg.querySelectorAll('text')].map(e=>({id:e.id,label:e.getAttribute('aria-label')||e.textContent,font:parseFloat(getComputedStyle(e).fontSize),lineHeight:getComputedStyle(e).lineHeight,box:(({x,y,width,height})=>({x,y,width,height}))(e.getBBox())}));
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
},JSON.parse(fs.readFileSync(path.resolve('docs/studies/editable-diagram/refinement-4/output/architecture.json'),'utf8')).nodes.map(n=>n.id))
