const fs=require('fs'),assert=require('node:assert/strict'), sample=fs.readFileSync('input/dependencies.dot','utf8');
const tag=process.argv[2]||'native';
require('./serve.cjs')(async(make,url)=>{
 let ok=true;
 await Promise.all([1440,320,390].map(async w=>{
 const p=await make(w);let loc=s=>p.locator(s),hit=async s=>w===1440?loc(s).click():loc(s).tap(),sleep=ms=>p.waitForTimeout(ms),log=(...a)=>console.log(w,...a);
 try{
  await p.goto(url);await loc('g.node').first().waitFor();
  await loc('#note').fill('A review\nLeave SVG unchanged');
  await loc('#nodes').selectOption('check_west');
  for(const dest of ['svg','png','json','xdot','plain','ps','raw']){
    await hit('#export');await loc('#format select').selectOption(dest==='raw'?'svg':dest);
    if(dest==='raw')await hit('#raw input');
    await loc('#download[href]').waitFor();
    const text=dest==='svg'||dest==='png'?'':await loc('#text').textContent();
    const d=p.waitForEvent('download');await hit('#download');const file=await d;
    const fileName='output/'+tag+'-'+w+'-'+dest+'.'+file.suggestedFilename().split('.').pop();
    await file.saveAs(fileName);
    const buf=fs.readFileSync(fileName),src=buf.toString('utf8');
    if(dest==='svg'||dest==='raw'){
     assert(src.includes('<svg')&&src.includes('check_west')&&!src.includes('data-node-id')&&!src.includes('Leave SVG'));
    }else if(dest==='png')assert.equal(buf.toString('ascii',1,4),'PNG');
    else if(dest==='json')assert.equal(JSON.parse(src).objects.length,5);
    else if(dest==='xdot')assert(src.includes('_draw_'));
    else if(dest==='plain')assert(src.startsWith('graph '));
    else if(dest==='ps')assert(src.startsWith('%!PS'));
    if(text)assert.equal(text,src);
    log(dest,file.suggestedFilename(),buf.length,'OK');
  }
  await hit('#restore');await loc('g.node').first().waitFor();assert.equal(await loc('#nodes').inputValue(),'check_west');
  await loc('#nodes').selectOption('check_east');assert.equal(await loc('#note').inputValue(),'A review\nLeave SVG unchanged');
  await loc('g.node[data-node-id=records]').focus();await p.keyboard.press('Enter');assert.equal(await loc('#nodes').inputValue(),'records');
  await loc('g.node[data-node-id=check_east]').focus();await p.keyboard.press('Space');assert.equal(await loc('#nodes').inputValue(),'check_east');
  log('return from raw + keyboard selection OK');
  const graph='digraph z { subgraph cluster_a { "east:A" [label="Check"]; "my B" [label="Check"]; } "A" -> "east:A" -> "my B" -> "C"; "my B" -> "my B"; "east:A" -> "D"; }';
  await p.goto(url+'?raw='+encodeURIComponent(graph));await loc('g.node').first().waitFor();await loc('#nodes').selectOption('my B');
  log('exotic IDs',await loc('#incoming button').allInnerTexts(),await loc('#outgoing button').allInnerTexts());
  assert.equal(await loc('#incoming button').count(),2);
  assert.equal(await loc('#outgoing button').count(),2);
  await loc('#note').fill('B only');await loc('#nodes').selectOption('east:A');assert.equal(await loc('#note').inputValue(),'');
  await loc('#nodes').selectOption('my B');assert.equal(await loc('#note').inputValue(),'B only');
  await p.evaluate(()=>{const e=GraphvizOnline.editor;e.gotoLine(1,0);e.insert('// new draft\n')});
  await sleep(500);assert.equal(await loc('#note').inputValue(),'B only');
  await p.evaluate(()=>GraphvizOnline.editor.undo());await sleep(500);
  assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getValue()),graph);
  log('complex IDs + redraw + undo OK');
 }catch(e){ok=false;log('FAILED',e.stack);await p.screenshot({path:'output/'+tag+'-'+w+'-fail.png'})}
 }));
 if(!ok)process.exitCode=1;
})
