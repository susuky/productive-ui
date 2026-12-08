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
const url='http://127.0.0.1:24721/'+version+'/';
async function startServer(){server=createServer(async(req,res)=>{try{let p=resolve(base,'.'+new URL(req.url,'http://x').pathname);if((await stat(p)).isDirectory())p=resolve(p,'index.html');const data=await readFile(p);res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml'})[extname(p)]||'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(24721,'127.0.0.1',r))}
async function stopServer(){if(server){await new Promise(r=>server.close(r));server=null}}
async function launch(offline=false){context=await chromium.launchPersistentContext(profile,{headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox'],viewport:{width:1440,height:900},acceptDownloads:true,locale:'zh-TW',timezoneId:'UTC'});await context.setOffline(offline);page=context.pages()[0]||await context.newPage();page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));await page.goto(url,{waitUntil:'load'});await page.locator('.tool-row').first().waitFor();await page.evaluate(()=>document.fonts.ready)}
async function snap(name){await page.screenshot({path:resolve(out,name+'.png'),fullPage:false})}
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
try {
 await startServer();await launch();
 await snap('first-desktop');const desktop=await audit('first-desktop-audit');assert.equal(desktop.axeViolations,0);assert.equal(desktop.puiFindings,0);
 await page.keyboard.press('Tab');const skip=await page.evaluate(()=>({tag:document.activeElement.tagName,text:document.activeElement.textContent,rect:document.activeElement.getBoundingClientRect().toJSON()}));assert.equal(skip.tag,'A');assert.equal(skip.text,'跳到工具台帳');assert.ok(skip.rect.x>=0);await snap('keyboard-skip');await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'tools');
 const rowName=await page.locator('[data-select=T02]').ariaSnapshot();assert.ok(rowName.includes('林家豪'));assert.ok(rowName.includes('伸縮鋁梯'));assert.ok(rowName.includes('戴雨彤'));
 const desktopBefore=await exported('initial-data');assert.deepEqual(desktopBefore.data.tools,inputs.fixture.tools);
 await page.locator('#data-menu>summary').click();
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>window.scrollTo(0,0));await snap('first-phone');const phone=await audit('first-phone-audit');assert.equal(phone.axeViolations,0);assert.equal(phone.puiFindings,0);
 await page.locator('[data-quick=lend][data-tool=T04]').click();assert.equal(await page.locator('[name=person]').inputValue(),'王思瑜');await snap('phone-ready-handoff');await closeEditor();
 await select('T02');const detailButtons=await page.locator('#mobile-detail button').allTextContents();await action('edit');const fields=await page.locator('#operation-form [name]').evaluateAll(ns=>ns.map(n=>({name:n.name,value:n.value})));await snap('phone-edit-fields');await closeEditor();await page.keyboard.press('Escape');
 results.push({name:'semantic fix, initial data, keyboard skip and phone entry',status:'passed',detail:{desktop,phone,skip,rowName,fixtureToolsEqual:true,loanDetailButtons:detailButtons,toolEditFields:fields,phoneHandoffPrefilled:true}});
} catch(e) {results.push({name:'targeted final gates',status:'failed',error:e.stack});console.error(e.stack);process.exitCode=1}
finally {if(context)await context.close();await stopServer();await rm(profile,{recursive:true,force:true});await save('results.json',{version,run,results,pageErrors:errors});console.log(JSON.stringify({out,passed:results.filter(x=>x.status==='passed').length,failed:results.filter(x=>x.status==='failed').length,pageErrors:errors}))}
