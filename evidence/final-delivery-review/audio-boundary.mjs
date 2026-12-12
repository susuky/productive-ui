import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,join,extname} from 'node:path';
import assert from 'node:assert/strict';
const out=resolve(process.argv[2]||'.artifacts/final-delivery-review/audio-boundary');
await mkdir(out,{recursive:true});
const roots={upstream:'arena/tasks/audio-regions/upstream/src',candidate:'docs/arena/candidates/audio-regions-candidate-2/upstream/src'};
const wav=await readFile('arena/tasks/audio-regions/sample.wav');
const records=[];
for(const [build,folder] of Object.entries(roots)){
 const server=createServer(async(req,res)=>{try{const key=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const file=join(folder,key==='/'?'index.html':key);const bytes=await readFile(file);
 res.writeHead(200,{'content-type':({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png'})[extname(file)]||'application/octet-stream'});res.end(bytes)}
 catch{res.writeHead(404);res.end()}});
 await new Promise(cb=>server.listen(0,'127.0.0.1',cb));
 try{for(const channel of ['chrome','chromium']){
 const browser=await chromium.launch({headless:true,channel});
 try{for(const snapping of [true,false]){
 const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',acceptDownloads:true});
 try{
 const p=await ctx.newPage();p.setDefaultTimeout(6000);
 const origin='http://127.0.0.1:'+server.address().port;
 await ctx.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 await p.goto(origin+'/?skipintro=1');
 const choose=async txt=>p.getByText(txt,{exact:true}).first().click();
 await choose('File');const picker=p.waitForEvent('filechooser');await choose('Load from Computer');
 await (await picker).setFiles({name:'sample.wav',mimeType:'audio/wav',buffer:wav});
 await p.locator('.pk_total_dur',{hasText:'00:08:000'}).waitFor();
 await p.locator('wave canvas').first().waitFor();
 if(!snapping){await choose('Edit');await p.getByText(/^Zero Cross Selection/).first().click()}
 await choose('Edit');await p.getByRole('button',{name:/^Select All/}).first().click();
 await p.locator('.pk_sellist .s_s').click();const inputs=p.locator('.pk_pgeq_freq input');
 await inputs.nth(0).fill('4');await inputs.nth(1).fill('5.25');
 const typed=await inputs.evaluateAll(els=>els.map(x=>x.value));
 await p.locator('.pk_pgeq_freq button').click();
 const observation=await p.evaluate(()=>{
  const wave=editor.engine.wavesurfer,buffer=wave.backend.buffer,region=wave.regions.list[0],center=5.25*buffer.sampleRate;
  return {rate:buffer.sampleRate,zeroCrossSelection:!!wave.SnapTime,center,samples:Array.from(buffer.getChannelData(0).slice(center-1,center+2)),selection:{start:region.start,end:region.end},visible:[...document.querySelectorAll('.pk_sellist .pk_dat')].slice(0,2).map(e=>e.innerText)}
 });
 const row={build,channel,browser:browser.version(),typed,...observation};
 assert.equal(row.zeroCrossSelection,snapping);
 if(build==='candidate'){
  let toggle=p.locator('.pk_regions');if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();
  await p.getByRole('textbox',{name:'Region name'}).fill('Quote');await p.getByRole('button',{name:'Add region'}).click();
  const downloaded=p.waitForEvent('download');await p.getByRole('button',{name:'Export regions JSON'}).click();
  const exported=await readFile(await (await downloaded).path(),'utf8');
  const filename=channel+(snapping?'-default':'-exact')+'.json';await writeFile(join(out,filename),exported);row.exported=JSON.parse(exported).regions[0];row.exportFile=filename;
  assert.equal(row.exported.end,row.selection.end);assert.equal(row.exported.start,row.selection.start)
 }
 records.push(row);await writeFile(join(out,'observed.json'),JSON.stringify(records,null,2)+'\n');
 console.log(build,channel,snapping,row.typed,row.visible,row.selection,row.samples,row.exported)
 }finally{await ctx.close()}
 }}finally{await browser.close()}
 }}finally{await new Promise(cb=>server.close(cb))}
}
