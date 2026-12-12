import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const origin=process.argv[2];
const reportDir=process.argv[3]||'.artifacts/arena-static';
const path='docs/arena/index.html';
const source=await readFile(path,'utf8'),head=source.match(/<head>[\s\S]*?<\/head>/)[0];
const entry=origin?origin+'/arena/':'file://'+resolve(path);
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
const report={observedAt:new Date().toISOString(),entry};
try{
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage();await page.goto(entry,{waitUntil:'load'});
 await page.waitForFunction(()=>document.querySelectorAll('[data-skill]').length>0&&document.querySelectorAll('#run-select option').length>0);
 const output=(await page.content()).replace(/<head>[\s\S]*?<\/head>/,()=>head);
 await writeFile(path,output+'\n');await context.close();
 const plain=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:640}});
 const p=await plain.newPage();await p.goto(entry,{waitUntil:'load'});
 report.static={skills:await p.locator('[data-skill]').count(),trialRows:await p.locator('#batch-results .batch-table tbody tr').count(),firstTrialHref:await p.locator('#batch-results .batch-table [data-run]').first().getAttribute('href'),overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)};
 assert.ok(report.static.skills===18);assert.equal(report.static.trialRows,11);assert.ok(report.static.firstTrialHref.startsWith('runs/'));assert.equal(report.static.overflow,false);
 await plain.close();
}finally{await browser.close();await mkdir(reportDir,{recursive:true});await writeFile(reportDir+'/static-arena-render.json',JSON.stringify(report,null,2)+'\n')}
console.log(JSON.stringify(report,null,2));
