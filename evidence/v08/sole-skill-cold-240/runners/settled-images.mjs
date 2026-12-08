import {createServer} from 'node:http';
import {readFile,mkdir,writeFile,stat,rm} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {auditInterface} from '../../skills/productive-ui/scripts/audit-interface.mjs';
import {measureWorkspace} from '../../skills/productive-ui/scripts/measure-workspace.mjs';
import {enlargeText,observeEnlargedText,restoreText} from '../../skills/productive-ui/scripts/text-enlargement.mjs';
const root='/home/nvidia/ping/productive-ui',base=resolve(root,'.artifacts/sole-skill-cold-240'),version=process.argv[2]||'v1',run=process.argv[3]||'run1';
const out=resolve(root,'evidence/v08/sole-skill-cold-240',version+'-'+run),profile=resolve(base,'profile-'+version+'-'+run);
const require=createRequire(root+'/package.json'),{chromium}=require('playwright');
let AxeBuilder;try{const a=require('@axe-core/playwright');AxeBuilder=a.default||a.AxeBuilder}catch{}
await mkdir(out,{recursive:true});
const inputs=JSON.parse(await readFile(resolve(root,'docs/reviews/v08/sole-skill-cold-240/INPUTS.json'),'utf8'));
const results=[],errors=[];let context,page,server,downloadIndex=0;
const url='http://127.0.0.1:24724/'+version+'/';
async function startServer(){server=createServer(async(req,res)=>{try{let p=resolve(base,'.'+new URL(req.url,'http://x').pathname);if((await stat(p)).isDirectory())p=resolve(p,'index.html');const data=await readFile(p);res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml'})[extname(p)]||'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(24724,'127.0.0.1',r))}
async function stopServer(){if(server){await new Promise(r=>server.close(r));server=null}}
async function launch(offline=false){context=await chromium.launchPersistentContext(profile,{headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox'],viewport:{width:1440,height:900},acceptDownloads:true,locale:'zh-TW',timezoneId:'UTC'});await context.setOffline(offline);page=context.pages()[0]||await context.newPage();page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));await page.goto(url,{waitUntil:'load'});await page.locator('.tool-row').first().waitFor();await page.evaluate(()=>document.fonts.ready)}
async function snap(name){await page.screenshot({path:resolve(out,name+'.png'),fullPage:false,animations:'disabled'})}
async function save(name,value){await writeFile(resolve(out,name),typeof value==='string'?value:JSON.stringify(value,null,2)+'\n')}
async function audit(name){const pui=await page.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24});const axe=AxeBuilder?await new AxeBuilder({page}).analyze():{executionSuccessful:false,error:'@axe-core/playwright not installed'};const measure=await page.evaluate(measureWorkspace,{workspace:'.ledger',records:version==='v2'?'.tool-record':'.tool-row',text:'.tool-title strong'}).catch(e=>({error:e.message}));await save(name+'.json',{pui,axe,measure});return{puiFindings:pui.findings.length,axeViolations:axe.violations?.length??null,overflow:measure.pageOverflowPx}}
async function test(name,fn){try{const detail=await fn();results.push({name,status:'passed',detail:detail??null});console.log(JSON.stringify(results.at(-1)))}catch(e){results.push({name,status:'failed',error:e.message});console.log(JSON.stringify(results.at(-1)));await snap('failure-'+results.length).catch(()=>{});await save('failure-'+results.length+'.txt',e.stack);if(await page.locator('#editor').getAttribute('open')!==null){await page.keyboard.press('Escape').catch(()=>{})}if(await page.locator('#detail-dialog').getAttribute('open')!==null){await page.keyboard.press('Escape').catch(()=>{})}}}
async function select(id){await page.locator('#list [data-select="'+id+'"]').click()}
async function action(mode){const area=await page.locator('#detail-dialog').getAttribute('open')!==null?'#mobile-detail':'#detail';await page.locator(area+' [data-action="'+mode+'"]').click()}
async function fill(name,value){await page.locator('#operation-form [name="'+name+'"]').fill(value)}
async function submit(){await page.locator('#operation-form button[type=submit]').click();await page.locator('#editor').waitFor({state:'hidden'})}
async function closeEditor(){await page.locator('#close-editor').click()}
async function openMenu(){if(await page.locator('#data-menu').getAttribute('open')===null)await page.locator('#data-menu>summary').click()}
async function exported(label){await openMenu();const ev=page.waitForEvent('download');await page.locator('#export').click();const d=await ev;const path=resolve(out,String(++downloadIndex).padStart(2,'0')+'-'+label+'.json');await d.saveAs(path);const bytes=await readFile(path,'utf8');return{path,bytes,data:JSON.parse(bytes)}}
try{await startServer();await launch();await page.setViewportSize({width:390,height:844});await page.locator('[data-select=T06]').scrollIntoViewIfNeeded();await snap('phone-long-holder-row');await select('T06');await snap('phone-long-holder-detail');await action('reserve');for(const k of ['person','contact','note'])await fill(k,inputs.unfinishedInput[k]);await snap('phone-long-draft');await save('visible.txt',await page.locator('#editor').innerText());await save('capture-note.json',{version,run,screenshotAnimations:'disabled',purpose:'settled native frame for already-tested long-name phone states',stateSetup:'normal UI selection, reserve and typing; no storage injection'})}finally{if(context)await context.close();await stopServer();await rm(profile,{recursive:true,force:true});console.log(JSON.stringify({out,pageErrors:errors}))}
