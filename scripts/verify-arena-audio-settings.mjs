import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,join,extname,dirname,sep} from 'node:path';
import assert from 'node:assert/strict';
const [siteArg,outputArg]=process.argv.slice(2);
if(!siteArg||!outputArg)throw Error('Usage: node scripts/verify-arena-audio-settings.mjs SITE OUTPUT.json');
const remote=/^https?:\/\//.test(siteArg);
const site=resolve(siteArg),output=resolve(outputArg),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wav':'audio/wav'};
const server=createServer(async(q,r)=>{try{let p=resolve(site,'.'+decodeURIComponent(new URL(q.url,'http://local').pathname));if(!p.startsWith(site+sep))throw Error('path');if((await stat(p)).isDirectory())p=join(p,'index.html');r.setHeader('content-type',mime[extname(p)]||'application/octet-stream');r.end(await readFile(p));}catch{r.writeHead(404).end();}});
if(!remote)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
let browser; const report={observedAt:new Date().toISOString(),site:siteArg,kind:'development-validation',checks:[],states:{}};
try{
 browser=await chromium.launch({channel:'chrome',headless:true});const ctx=await browser.newContext();
 const a=await ctx.newPage(),b=await ctx.newPage();const origin=remote?siteArg.replace(/\/$/,''):'http://127.0.0.1:'+server.address().port;
 for(const [p,id] of [[a,'audio-regions-baseline-1'],[b,'audio-regions-frontend-design-1']]){p.setDefaultTimeout(4000);await p.goto(origin+'/arena/candidates/'+id+'/upstream/src/index.html?skipintro=1');}
 const setting=async p=>{await p.getByRole('button',{name:'Edit',exact:true}).click();return p.getByRole('button',{name:/^Zero Cross Selection/});};
 const get=async p=>{const el=await setting(p);const value=(await el.innerText()).includes('✔');await p.keyboard.press('Escape');return value;};
 report.states.initial={a:await get(a),b:await get(b)};
 await (await setting(a)).click();await a.reload();await b.reload();
 report.states.after={a:await get(a),b:await get(b)};
 report.states.keys=await a.evaluate(()=>Object.keys(localStorage).sort());
 for(const [name,test] of [
 ['Changed preview keeps its own disabled preference after reload',()=>assert.equal(report.states.after.a,false)],
 ['Other preview keeps its original enabled preference after reload',()=>assert.equal(report.states.after.b,true)]
 ]){try{test();report.checks.push({name,passed:true});}catch(e){report.checks.push({name,passed:false,error:e.message});}}
 await ctx.close();
}finally{await browser?.close();if(server.listening)await new Promise(ok=>server.close(ok));}
report.passed=report.checks.every(x=>x.passed);await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));process.exitCode=report.passed?0:1;
