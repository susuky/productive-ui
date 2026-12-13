import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
const folder=path.dirname(fileURLToPath(import.meta.url)), root=path.resolve(folder,'site');
const result=path.join(folder,process.argv[2]+'.json'), runs=(await readdir(root+'/arena/candidates')).filter(x=>x.startsWith('audio-regions-')).sort().slice(0,Number(process.argv[3])||12);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wav':'audio/wav','.json':'application/json','.mp3':'audio/mpeg','.mp4':'video/mp4','.jpg':'image/jpeg','.png':'image/png','.wasm':'application/wasm','.woff':'font/woff'};
const srv=createServer(async(req,res)=>{
  const url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  try {
    const target=path.resolve(root,url.replace(/^\/productive-ui\//,''));
    if (!target.startsWith(root+path.sep))throw Error('outside');
    let data=await readFile(target);const range=req.headers.range;
    res.setHeader('Content-Type',mime[path.extname(target)]||'application/octet-stream');
    if(range){const [a,b]=range.slice(6).split('-'),start=Number(a),end=b?Number(b):data.length-1;res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+data.length);data=data.subarray(start,end+1)}
    res.setHeader('Content-Length',data.length);res.end(data);
  }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const host='http://127.0.0.1:'+srv.address().port,base=host+'/productive-ui/arena/';
const browser=await chromium.launch({headless:true,executablePath:chromium.executablePath(),args:['--disable-gpu']});
const report={browser:browser.version(),time:new Date().toISOString(),size:[1440,900],entries:[]};
const text=(p,name)=>p.getByText(name,{exact:true}).first();
async function ready(p){
  await p.waitForFunction(()=>window.PKAudioEditor?.engine?.is_ready && window.PKAudioEditor.engine.wavesurfer.backend.buffer?.duration>0);
  await p.locator('wave canvas').first().waitFor({state:'visible'});
  return p.evaluate(()=>{const b=window.PKAudioEditor.engine.wavesurfer.backend.buffer;return {seconds:b.duration,rate:b.sampleRate,channels:b.numberOfChannels,visible:document.querySelector('.pk_total_dur').innerText}});
}
async function play(p){
  const time=()=>p.evaluate(()=>PKAudioEditor.engine.wavesurfer.getCurrentTime());
  const before=await time();await p.locator('.pk_play').click();await p.waitForFunction(t=>PKAudioEditor.engine.wavesurfer.getCurrentTime()>t+0.15,before);
  await p.locator('.pk_pause').click();await p.waitForTimeout(90);const pause=await time();await p.waitForTimeout(135);const after=await time();
  assert(pause>before && Math.abs(pause-after)<.02);return {before,pause,after};
}
async function wav(p,tag,selection){
  await text(p,'File').click();await text(p,'Export / Download').click();await p.locator('label[for=k02]').click();
  if(selection)await p.locator('label[for=k5]').click();
  const [d]=await Promise.all([p.waitForEvent('download'),p.locator('.pk_modal').getByText('Export',{exact:true}).click()]);
  const b=await readFile(await d.path());const wav={name:d.suggestedFilename(),type:b.toString('ascii',8,12),seconds:b.readUInt32LE(40)/b.readUInt32LE(28),bytes:b.length,hasSound:b.subarray(44).some(x=>x!==0)};
  assert.equal(wav.type,'WAVE');assert(wav.hasSound);assert(Math.abs(wav.seconds-(selection?1.5:8))<0.01);return wav;
}
async function select(p){
  await text(p,'Edit').click();await p.getByRole('button',{name:/^Select All/}).click();await p.locator('.pk_sellist .s_s').click();const inputs=p.locator('.pk_pgeq_freq input');await inputs.nth(0).fill('1');await inputs.nth(1).fill('2.5');await p.locator('.pk_pgeq_freq button').click();
}
try {
 for (const id of runs){
  const data={id,errors:[],media:[],missing:[]};report.entries.push(data);
  const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true,reducedMotion:'reduce'});const p=await ctx.newPage();p.setDefaultTimeout(4500);
  ctx.on('response',r=>{const u=new URL(r.url()).pathname;if(r.status()>=400)data.missing.push([u,r.status()]);if(u.includes('/shared/audiomass/'))data.media.push([u.split('/audiomass/').at(-1),r.status()]);});
  p.on('pageerror',e=>data.errors.push(e.message));
  await ctx.route('**/*',r=>new URL(r.request().url()).origin===host?r.continue():r.abort());
  const url=base+'candidates/'+id+'/upstream/src/index.html?skipintro=1';
  try{
    data.step='multitrack sample menu';await p.goto(url);await p.locator('.pk_mt_topbtn').click();
    await text(p,'File').click();await text(p,'Load Sample File').click();
    await p.waitForFunction(()=>document.querySelectorAll('.pk_mt_clip').length>0);
    data.clips=await p.locator('.pk_mt_clip').count();assert(data.media.some(([u,s])=>u==='test.mp3'&&s===200));
    data.step='manual link';await text(p,'Help').click();
    const [manual]=await Promise.all([p.waitForEvent('popup'),text(p,'About').click()]);
    await manual.waitForLoadState('load');data.manual=manual.url();
    assert.equal(data.manual,new URL('about.html',url).href);assert.equal(await manual.locator('img').count(),8);
    assert.deepEqual(data.errors,[]);assert.deepEqual(data.missing,[]);data.step='done';
  } catch(e){data.failure=e.stack;data.visible=(await p.locator('body').innerText().catch(()=>'' )).slice(0,500);}
  finally{await ctx.close();await writeFile(result,JSON.stringify(report,null,2));console.log(id,data.step,data.failure?.slice(0,170)||'passed');}
  if(data.failure)break;
 }
}finally{await browser.close();await new Promise(r=>srv.close(r));}
if(!runs.length || report.entries.some(x=>x.failure))process.exitCode=1;
