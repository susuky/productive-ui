import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {withApp,capture,BASE,EVIDENCE,ROOT} from './harness.mjs';
const require=createRequire(ROOT+'/package.json');
const PKG=BASE+'/installed-package/skills/productive-ui';
const PY='/home/nvidia/ping/markword/.venv/bin/python';
const NODE='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node';
const OUT=EVIDENCE+'/skill';
fs.mkdirSync(OUT,{recursive:true});
async function run(command,args,tag){
 const result=await new Promise((resolve,reject)=>{
  const child=spawn(command,args,{cwd:ROOT,stdio:['ignore','pipe','pipe']});
  let stdout='',stderr='';
  child.stdout.on('data',d=>stdout+=d);
  child.stderr.on('data',d=>stderr+=d);
  child.once('error',reject);
  child.once('close',(code,signal)=>resolve({code,signal,stdout,stderr}));
 });
 fs.writeFileSync(OUT+'/'+tag+'.stdout',result.stdout);
 fs.writeFileSync(OUT+'/'+tag+'.stderr',result.stderr);
 console.log(JSON.stringify({command,args,tag,...result}));
 return result;
}
console.log(JSON.stringify({environment:{
 playwright:require.resolve('playwright'),
 defaultChromium:require('playwright').chromium.executablePath(),
 defaultChromiumExists:fs.existsSync(require('playwright').chromium.executablePath()),
 axe:(()=>{try{return require.resolve('@axe-core/playwright')}catch{return null}})()
}}));
await run(PY,[PKG+'/scripts/design-catalog.py','search','bookshop','reading','editorial','--kind','style'],'catalog-bookshop');
await run(PY,[PKG+'/scripts/design-catalog.py','search','print','production','workbench','--kind','style'],'catalog-workbench');
await run(NODE,[PKG+'/scripts/audit-page.mjs','--help'],'audit-help');
await withApp('bookshop',async page=>{
 await run(NODE,[PKG+'/scripts/audit-page.mjs','http://127.0.0.1:24911/studies/plain-brief-bookshop/refinement-18/','--viewport','1440x960','--ready','main','--after-click','button[aria-label="查看《沿著河，慢慢走》"]','--axe','--out',OUT+'/bookshop-active-cli.json'],'bookshop-active-cli');
 await page.getByRole('button',{name:'逛書',exact:true}).click();
 await page.getByRole('searchbox',{name:'搜尋書籍',exact:true}).fill('沿著河');
 await page.getByRole('button',{name:'查看《沿著河，慢慢走》',exact:true}).click();
 await page.waitForTimeout(300);
 const root=await page.getByRole('dialog').evaluate(el=>el.id?'#'+CSS.escape(el.id):el.tagName.toLowerCase());
 const {auditInterface}=await import(PKG+'/scripts/audit-interface.mjs');
 const {measureWorkspace}=await import(PKG+'/scripts/measure-workspace.mjs');
 const audit=await page.evaluate(auditInterface,{root});
 const geometry=await page.evaluate(measureWorkspace,{workspace:root});
 fs.writeFileSync(OUT+'/bookshop-active-export-audit.json',JSON.stringify({root,audit,geometry},null,2));
 console.log(JSON.stringify({app:'bookshop',libraryAudit:{root,findings:audit.findings,manual:audit.manual,geometry}}));
 try{
  const mod=require('@axe-core/playwright'), AxeBuilder=mod.default??mod.AxeBuilder;
  const result=await new AxeBuilder({page}).include(root).analyze();
  fs.writeFileSync(OUT+'/bookshop-active-export-axe.json',JSON.stringify(result,null,2));
  console.log(JSON.stringify({app:'bookshop',axeViolations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})),incomplete:result.incomplete.length}));
 }catch(e){console.log(JSON.stringify({axeExecutionError:String(e)}));}
 await capture(page,'skill-bookshop','01-active-audit',{auditFindings:audit.findings.length});
});
