import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
const root=resolve('.artifacts/arena-domains/audio-regions-no-skill-2/candidate/upstream/src');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wav':'audio/wav','.json':'application/json'};
const server=createServer(async(q,r)=>{try{const f=resolve(root,'.'+new URL(q.url,'http://localhost').pathname);r.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');r.end(await readFile(f));}catch{r.writeHead(404).end()}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
let browser; const data={events:[],errors:[],steps:[]};
try{
 browser=await chromium.launch({channel:'chrome',headless:true});
 const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 p.setDefaultTimeout(3000);p.on('pageerror',e=>data.errors.push(e.message)); await p.exposeFunction('trace',(event,...args)=>data.events.push({event,args}));
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html?skipintro=1');
 await p.evaluate(()=>{for(const ev of ['RequestSelect','RequestRegionSet','DidCreateRegion','DidDestroyRegion']) PKAudioEditor.listenFor(ev,(...args)=>window.trace(ev,...args.map(x=>x&&typeof x==='object'?{start:x.start,end:x.end}:x)));});
 await p.getByText('File',{exact:true}).click();
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.getByText('Load from Computer',{exact:true}).click()]);
 await fc.setFiles(resolve('arena/tasks/audio-regions/sample.wav'));
 await p.locator('.pk_total_dur',{hasText:'00:08:000'}).waitFor();
 const snapshot=async tag=>data.steps.push({tag,sel:await p.locator('.pk_sellist .pk_dat').allInnerTexts(),focus:await p.evaluate(()=>document.activeElement.outerHTML.slice(0,200)),popup:await p.locator('.pk_pgeq_freq input').evaluateAll(els=>els.map(x=>x.value))});
 const select=async(a,z,label)=>{
 await snapshot(label+' before');await p.getByText('Edit',{exact:true}).click();await p.getByRole('button',{name:/^Select All/}).click();await snapshot(label+' after shortcut');
 await p.locator('.pk_sellist .s_s').click();
 const input=p.locator('.pk_pgeq_freq input');await input.nth(0).fill(String(a));await input.nth(1).fill(String(z));await snapshot(label+' filled');
 await p.locator('.pk_pgeq_freq button').click();await snapshot(label+' Go');
 await p.waitForTimeout(120);await snapshot(label+' after 120ms');
 if(await p.locator('.pk_pgeq_freq button').count()){await p.locator('.pk_pgeq_freq button').click();await snapshot(label+' Go retry');}
 };
 await select(1,2.5,'Intro');
 const name=p.getByRole('textbox',{name:'Region name',exact:true});await name.fill('Intro');await p.getByRole('button',{name:'Add region',exact:true}).click();
 await p.getByText('Intro',{exact:true}).waitFor();
 const [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Export regions as JSON',exact:true}).click()]);await d.path();
 await select(4,5.25,'Quote');
 await p.screenshot({path:'.artifacts/control2-visible-menu.png'});
 await writeFile('.artifacts/control2-visible-menu.json',JSON.stringify(data,null,2));console.log(JSON.stringify(data,null,2));
}finally{await browser?.close();await new Promise(ok=>server.close(ok));}
