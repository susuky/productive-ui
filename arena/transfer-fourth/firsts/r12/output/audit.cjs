const fs=require('fs'),{default:AxeBuilder}=require('@axe-core/playwright');
const {auditInterface}=require('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText,observeEnlargedText}=require('../guide/scripts/text-enlargement.mjs');
const {measureWorkspace}=require('../guide/scripts/measure-workspace.mjs');
require('./browser.cjs')(async page=>{
 const audit=async(p,key)=>{
  const options={root:'body',minTextPx:12,targetPx:24};
  const rendered=await p.evaluate(auditInterface,options);
  const axe=await new AxeBuilder({page:p}).analyze();
  fs.writeFileSync('output/'+key+'.json',JSON.stringify({options,rendered,axe}));
  console.log(key,JSON.stringify(rendered.findings).slice(0,520),axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]),axe.incomplete.map(v=>v.id));
 };
 for(const [w,h] of [[1366,800],[390,590],[320,480]]) {
  const p=await page(w,h,'site/',w<500);
  if(w===1366)await audit(p,'empty');
  await p.locator('#file').setInputFiles('input/samples/round.json');
  await p.waitForTimeout(100);
  await p.locator('#home').click();
  await p.screenshot({path:'output/'+w+'-audit.png'});
  await audit(p,w+'-loaded');
  console.log(w,'markers',await p.evaluate(()=>Array.from(document.querySelectorAll('.point-pin')).map(el=>{const {x,y}=el.getBoundingClientRect();return el.contains(document.elementFromPoint(x+22,y+22))})));
  await p.locator('.active .edit').click();
  await audit(p,w+'-editor');
  for(const includeRoot of [true,false]){
   const key=w+'-text-'+includeRoot;
   const initial=await p.evaluate(enlargeText,{factor:2,includeRoot});
   await p.screenshot({path:'output/'+key+'.png'});
   const measure=async()=>p.evaluate(measureWorkspace,{workspace:'#save'});
   const save=await measure();
   await p.locator('#save').click();
   const changed=await p.evaluate(observeEnlargedText,'edited');
   await p.screenshot({path:'output/'+key+'-back.png'});
   console.log(key,save.workspace.fullyVisible,await p.evaluate(()=>[innerWidth,document.body.scrollWidth,getComputedStyle(document.documentElement).fontSize,getComputedStyle(document.body).fontSize]));
   fs.writeFileSync('output/'+key+'.json',JSON.stringify({initial,changed,save}));
   await p.evaluate(restoreText);await p.locator('.active .edit').click();
  }
 }
});

