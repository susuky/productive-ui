import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {enlargeText,restoreText} from './text-enlargement.f1.mjs';
const repo=process.cwd(),out=path.join(repo,'evidence/v08/ordinary-refinement-246/plain-handoff-run-1');
const require=createRequire(path.join(repo,'package.json')),{chromium}=require('playwright'),ax=require('@axe-core/playwright'),AxeBuilder=ax.default||ax;
const supplied=JSON.parse(await fs.readFile(path.join(repo,'.artifacts/ordinary-refinement-246/inputs.json'),'utf8')).photography;
const values={service:'family',people:'3',month:'2027-01',timing:'weekend',location:'outdoor',purpose:'一家三口的家庭紀念，保留孩子六歲時的自然互動。',notes:supplied.request+'\n'+supplied.note,name:supplied.name,contact:supplied.email+' / '+supplied.phone};
await fs.writeFile(path.join(out,'inputs.json'),JSON.stringify(values,null,2)+'\n');
const roots={before:'.artifacts/ordinary-cold-242/source/docs/studies/plain-brief-photography',after:'.artifacts/ordinary-refinement-246/candidate/docs/studies/plain-brief-photography'};
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const servers={},results=[];
for(const [i,[variant,rel]]of Object.entries(roots).entries()){const root=path.join(repo,rel),s=http.createServer(async(req,res)=>{try{let f=path.join(root,decodeURIComponent(new URL(req.url,'http://local').pathname));if((await fs.stat(f)).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(await fs.readFile(f));}catch{res.writeHead(404);res.end();}});await new Promise(resolve=>s.listen(25037+i,'127.0.0.1',resolve));servers[variant]={s,url:'http://127.0.0.1:'+(25037+i)+'/'};}
const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true});
async function json(file,value){await fs.writeFile(file,JSON.stringify(value,null,2)+'\n');}
async function run(variant,viewport){
 const id=variant+'-plain-handoff-'+viewport.width,dir=path.join(out,id);await fs.mkdir(dir,{recursive:true});const record={id,variant,viewport,completed:false,checks:[],observations:[],screens:[],pageErrors:[],auditFindings:[]};results.push(record);
 const context=await browser.newContext({viewport,locale:'zh-TW',timezoneId:'Asia/Taipei',acceptDownloads:true,reducedMotion:'reduce'}),p=await context.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>record.pageErrors.push(String(e)));
 const check=(name,condition,detail={})=>{record.checks.push({name,passed:!!condition,...detail});assert.ok(condition,name);};
 const same=(name,a,b)=>{assert.deepEqual(a,b,name);record.checks.push({name,passed:true});};
 const screen=async name=>{await p.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);});await p.screenshot({path:path.join(dir,name+'.jpg'),type:'jpeg',quality:82});record.screens.push(name+'.jpg');};
 const download=async(selector,name)=>{const d=p.waitForEvent('download');await p.locator(selector).click();await(await d).saveAs(path.join(dir,name));return fs.readFile(path.join(dir,name));};
 try{
  await p.clock.setFixedTime(new Date('2026-12-08T06:00:00Z'));await p.goto(servers[variant].url+'#inquiry');await p.locator('#name').waitFor();
  for(const [key,value]of Object.entries(values)){const e=p.locator('#'+key);if(['service','timing','location'].includes(key))await e.selectOption(value);else await e.fill(value);}
  await p.locator('#save-draft').click();await p.locator('#draft-menu>summary').click();
  const draft=JSON.parse((await download('#download-draft','01-complete-client.json')).toString());
  same('all original 242 plain-inquiry values saved',Object.fromEntries(Object.keys(values).map(k=>[k,draft[k]])),values);same('plain inquiry has no uploaded references',draft.clientReferences,[]);
  await p.locator('#open-handoff').click();await screen('02-plain-handoff');
  const order=await p.locator('.handoff-actions').evaluate(el=>[...el.children].filter(x=>!x.hidden).map(x=>({id:x.id,tag:x.localName,primary:x.classList.contains('primary')})));
  const primary=await p.locator('#email-inquiry').evaluate(el=>el.classList.contains('primary')),focused=await p.evaluate(()=>document.activeElement.id);
  if(variant==='after'){check('plain handoff makes mail app the primary action',primary,{order});check('opening handoff focuses mail app',focused==='email-inquiry',{focused});}else record.observations.push({name:'frozen plain-handoff hierarchy',primary,focused,order});
  await p.locator('#email-inquiry').click();
  const href=await p.locator('#mail-draft-link').getAttribute('href'),mail=new URL(href),body=mail.searchParams.get('body');
  await json(path.join(dir,'03-mailto.json'),{href,subject:mail.searchParams.get('subject'),body});
  check('mail handoff retains the studio recipient',decodeURIComponent(mail.pathname)===draft.studio.email);
  check('mail handoff contains every complete free-text field',[values.name,values.contact,values.purpose,values.notes.replace(/\r?\n/g,'\r\n')].every(x=>body.includes(x)));
  check('mail handoff contains requested month and people',body.includes('2027-01')&&body.includes('3'));
  const bytes=await download('#download-email','04-plain-inquiry.eml'),eml=bytes.toString().replace(/\r\n/g,'\n'),part=eml.split('--manri-inquiry-draft').find(x=>x.includes('filename="manri-inquiry.json"'));
  check('secondary EML retains its complete native attachment',!!part);const attached=JSON.parse(Buffer.from(part.slice(part.indexOf('\n\n')+2).replace(/\s/g,''),'base64').toString());same('secondary EML native values remain complete',attached,draft);
  for(const includeRoot of [false,true]){
   const name=includeRoot?'root2x':'descendants2x',report=await p.evaluate(enlargeText,{factor:2,includeRoot});await json(path.join(dir,name+'-fonts.json'),report);check(name+' exact two-times text applied',report.complete);
   await p.locator('#email-inquiry').focus();await p.locator('#email-inquiry').scrollIntoViewIfNeeded();await screen(name+'-mail-action');
   const g=await p.locator('#email-inquiry').evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,visible:r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1,uncovered:h===e||e.contains(h)};});check(name+' primary mail action stays reachable',g.visible&&g.uncovered,g);
   await p.evaluate(restoreText);
  }
  const audit=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();record.auditFindings=audit.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))}));await json(path.join(dir,'axe-handoff.json'),record.auditFindings);
  await p.locator('#close-handoff').click();await p.reload();await p.locator('#name').waitFor();same('plain inquiry recovers the complete notes after reload',await p.locator('#notes').inputValue(),values.notes);
  check('page errors remain empty',record.pageErrors.length===0);record.completed=true;
 }catch(error){record.error=String(error.stack||error);try{await screen('failure');}catch{}}
 finally{await context.close();await json(path.join(dir,'result.json'),record);console.log(JSON.stringify({id,completed:record.completed,checks:record.checks.length,error:record.error}));}
}
try{for(const viewport of [{width:1440,height:960},{width:390,height:844},{width:320,height:568}])for(const variant of ['before','after'])await run(variant,viewport);const failures=results.filter(x=>!x.completed);await json(path.join(out,'summary.json'),{total:results.length,completed:results.length-failures.length,failures:failures.map(x=>({id:x.id,error:x.error})),auditFindings:results.flatMap(x=>x.auditFindings.map(f=>({case:x.id,...f}))),cases:results});console.log(JSON.stringify({total:results.length,completed:results.length-failures.length}));process.exitCode=failures.length?2:0;}finally{await browser.close();for(const {s}of Object.values(servers))await new Promise(resolve=>s.close(resolve));await json(path.join(out,'cleanup.json'),{browserClosed:true,contextsClosed:results.length,serversClosed:true,ports:[25037,25038]});}
