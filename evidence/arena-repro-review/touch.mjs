import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {extname,join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const base=resolve('docs/arena');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff':'font/woff','.woff2':'font/woff2','.wav':'audio/wav','.wasm':'application/wasm','.mp3':'audio/mpeg','.png':'image/png'};
const server=createServer(async(req,res)=>{
 const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=join(base,p,p.endsWith('/')?'index.html':'');
 try{res.setHeader('content-type',mime[extname(file)]||'application/octet-stream');res.end(await readFile(file));}catch{res.writeHead(404).end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-dev-shm-usage']});
const note='.artifacts/arena-repro-review/';
await mkdir(note,{recursive:true});
const results=[];
console.log('Chrome',browser.version());
try{
const study=JSON.parse(await readFile(join(base,'domain-study.json'),'utf8'));
const names=study.rows.filter(row=>row.task==='audio-regions').flatMap(row=>row.submissions).sort();
const button=(p,name)=>p.getByRole('button',{name});
const text=(p,x)=>p.getByText(x,{exact:true}).first();
const sample=resolve('arena/tasks/audio-regions/sample.wav');
for(const name of names) for(const [width,height] of [[320,480],[390,640]]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',acceptDownloads:true});
 await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 const p=await ctx.newPage();p.setDefaultTimeout(2300);p.setDefaultNavigationTimeout(11000);
 const row={name,width,height,step:'open'};results.push(row);
 try {
   await p.goto(origin+'/candidates/'+name+'/upstream/src/index.html?skipintro=1');
   await text(p,'File').tap();
   const [picker]=await Promise.all([p.waitForEvent('filechooser'),text(p,'Load from Computer').tap()]);
   await picker.setFiles(sample);
   await p.locator('.pk_total_dur',{hasText:'00:08:000'}).waitFor();
   await p.locator('wave canvas').first().waitFor();
   row.step='tap Edit > Select All';
   await text(p,'Edit').tap();await button(p,/^Select All/).tap();
   row.selected=await p.locator('.pk_sellist .pk_dat').evaluateAll(els=>els.slice(0,2).map(el=>Number(el.innerText)));
   row.step='tap region panel';
   const toggle=button(p,/^(show |open |review |named )?regions?\b/i).first();
   if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')!=='true')await toggle.tap();
   row.step='tap Save region';
   const input=p.getByRole('textbox',{name:/region name|^name$|name.*region/i});
   const create=button(p,/^(?:\+\s*)?(new|add|create|save|mark)\b.*(region|selection)/i);
   if(!await input.isVisible())await create.tap();
   await input.tap();await input.fill('Intro');
   const form=input.locator('xpath=ancestor::form[1]'),scope=await form.count()?form:p;
   await button(scope,/^(?:\+\s*)?(save|add|create|mark)( (this |named )?(region|selection))?( from selection)?$/i).tap();
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   row.step='check waveform';
   row.waveform=await p.locator('wave canvas').first().evaluate(el=>{
    const b=el.getBoundingClientRect(),points=[];
    for(const x of [0.2,0.5,0.8])for(const y of [0.2,0.5,0.8]){
      const hit=document.elementFromPoint(b.x+x*b.width,b.y+y*b.height);
      points.push(hit?.closest('wave')?'wave':(hit?.className||hit?.tagName||'none'));
    }
    return {width:b.width,height:b.height,hit:points.filter(x=>x==='wave').length,other:[...new Set(points.filter(x=>x!=='wave'))]};
   });
   row.step='tap Export JSON';
   const [dl]=await Promise.all([p.waitForEvent('download'),button(p,/export.*(region|json)|download.*json/i).tap()]);
   const raw=JSON.parse(await readFile(await dl.path(),'utf8'));
   row.records=(Array.isArray(raw)?raw:raw.regions).map(({name,start,end})=>({name,start,end}));
   assert.deepEqual(row.records,[{name:'Intro',start:0,end:8}]);
   row.step='complete';
 }catch(e){row.error=e.message.slice(0,380)}
 finally{await ctx.close()}
 console.log(row.name,row.width,row.step,row.waveform?.hit,row.waveform?.other,row.error||'');
}
await writeFile(note+'touch.json',JSON.stringify(results,null,2)+'\n');
console.log('Completed', results.filter(row=>row.step==='complete').length,'of',results.length);
process.exitCode=results.every(row=>row.step==='complete')?0:1;
 }finally{await browser.close(); await new Promise(done=>server.close(done))}
