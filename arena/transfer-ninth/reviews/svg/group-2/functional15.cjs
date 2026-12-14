globalThis.glyphs=async (page,standalone=false)=>{
 await page.evaluate(()=>document.fonts.ready)
 return page.evaluate(stand=>{
  let svg=[...document.querySelectorAll('svg')].filter(n=>n.getBoundingClientRect().width>0&&n.querySelector('text')).sort((a,b)=>b.getBoundingClientRect().width-a.getBoundingClientRect().width)[0]
  if(!svg)return {error:document.querySelector('parsererror')?.innerText||'No visible SVG text'}
  let bound=svg.getBoundingClientRect(),letters=[],literal=[]
  for(let elem of svg.querySelectorAll('text')){
   let t=elem.textContent, count=elem.getNumberOfChars(),mat=elem.getScreenCTM()
   if(!mat||!elem.getBoundingClientRect().width)continue
   literal.push({s:t,count})
   for(let i=0;i<count;i++){
    let pos=elem.getStartPositionOfChar(i).matrixTransform(mat),end=elem.getEndPositionOfChar(i).matrixTransform(mat),b=elem.getExtentOfChar(i)
    let ctr=new DOMPoint(b.x+b.width/2,b.y+b.height/2).matrixTransform(mat)
    let v=t[i]||''
    letters.push({v,x:pos.x,y:pos.y,xEnd:end.x,mx:ctr.x,my:ctr.y})
   }
  }
  let meta={name:svg.localName,bound:bound.toJSON(),viewport:{width:innerWidth,height:innerHeight,scale:visualViewport.scale},letters,literal}
  if(stand){
   meta.xml=document.contentType;meta.namespace=svg.namespaceURI;meta.parseError=document.querySelector('parsererror')?.textContent
   meta.links=[...svg.querySelectorAll('*')].flatMap(e=>[...e.attributes].filter(a=>/^(?:href|src|xlink:href)$/.test(a.name)&&!a.value.startsWith('data:')&&!a.value.startsWith('#')).map(a=>a.value))
   meta.cssExternal=[...svg.querySelectorAll('style')].some(e=>/@import|url\(\s*["']?(?:https?:|\/\/|\.\/)/.test(e.textContent))
  }
  return meta
 },standalone)
}
globalThis.analyze=(label,source,svg)=>{
 if(!svg.letters?.length){record.outputs[label]=svg;snap();return false}
 let points=svg.letters.filter(c=>c.v.trim()!=='').sort((a,b)=>a.y-b.y||a.x-b.x)
 let lines=[]
 for(let c of points){
  let l=lines.find(a=>Math.abs(a.base-c.y)<1)
  if(!l){l={base:c.y,glyphs:[]};lines.push(l)}
  l.glyphs.push(c)
 }
 let ref=source.split('\n'),nonempty=ref.flatMap((s,i)=>s.trim()?[i]:[]),diffs=[]
 let left=Math.min(...points.map(c=>c.x)),top=lines[0]?.base
 for(let l of lines){l.glyphs.sort((a,b)=>a.x-b.x);let xs=l.glyphs.map(c=>c.x);for(let i=1;i<xs.length;i++)if(xs[i]>xs[i-1]+0.01)diffs.push(xs[i]-xs[i-1])}
 diffs.sort((a,b)=>a-b)
 let dx=diffs[Math.floor(diffs.length*.4)],dy=(lines.at(-1)?.base-top)/(nonempty.at(-1)||1)
 let data=Array.from({length:ref.length},()=>[]),offGrid=[]
 for(let row of lines){
  let y=dy?(row.base-top)/dy:0,j=Math.round(y)
  if(j<0||j>=data.length)continue
  for(let c of row.glyphs){
   let x=(c.x-left)/dx,col=Math.round(x)
   if(!Number.isFinite(col)||Math.abs(x-col)>.25||Math.abs(y-j)>.25)offGrid.push(c)
   if(!Number.isFinite(col)||col<0||col>160)continue
   data[j][col]=c.v
  }
 }
 let result=data.map(s=>Array.from(s,c=>c||' ').join('')).join('\n')
 let same=compare(label,source,result)
 let r=record.outputs[label];r.columnStep=dx;r.rowStep=dy;r.offGrid=offGrid;r.bounds=svg.bound;r.actualViewport=svg.viewport;r.geometryRows=data.length
 r.geomMatch=offGrid.length===0&&same
 json(dir+'/'+label+'-glyphs.json',svg)
 snap();return r.geomMatch
}
globalThis.workingUndo=async (undo=true)=>{
 if(!m){
 let found=await byTab(f=>f[0]==='canvas',20)
 note('workspace focus',found,await focus())
 if(!found){await key('Escape');await wait(200);note('workspace focus escape',await focus())}
 }
 await undoRedo(undo)
}
globalThis.recover2=async()=>{
 await workingUndo()
 let out=await txt('undo-canvas',true)
 await exp()
 if(out===baseline('extended')){
  await button(/^\[?undo/i)
  out=await txt('undo-control',true);await exp()
 }
 let gone=compare('undo-recovery',baseline('undo'),out)
 if(gone)await workingUndo(false)
 let redo=await txt('redo-canvas',true)
 if(gone&&redo===out){
  await exp();await button(/^\[?redo/i);redo=await txt('redo-control',true)
 }
 let restored=compare('redo-recovery',baseline('extended'),redo)
 await exp()
 record.recoveryS02={at:now(),gone,restored}
 say('S02 recovery',gone,restored);snap()
}
globalThis.readText=n=>fs.readFileSync(dir+'/'+n+'.txt','utf8')
await fnExpr(async()=>{let g=await glyphs(p);info(analyze("extended-preview",readText('extended'),g));await exp();await recover2();info(await describe())})
