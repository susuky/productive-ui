import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const require=createRequire(path.resolve('package.json'));
const {chromium}=require('playwright');
const dir=path.resolve('evidence/v08/ordinary-cold-25-phase2/helper-probes');
const css=fs.readFileSync(path.join(dir,'generated-generic/design-system.css'),'utf8');
const phrase='Reading day — Café Léa 0123';
const html='<!doctype html><html lang="en"><meta charset="utf-8"><title>Exported font consumer probe</title><style>'+css+'body{margin:30px;font-family:system-ui}p{font-size:30px;margin:10px 0 26px}.label{font:14px system-ui;color:#444}#exported{font-family:var(--font-family)}#intended{font-family:sans-serif}#serif{font-family:serif}#sans{font-family:sans-serif}</style><h1>Font family export</h1><div class="label">Exported token</div><p id="exported">'+phrase+'</p><div class="label">Intended generic fallback</div><p id="intended">'+phrase+'</p><div class="label">Serif reference</div><p id="serif">'+phrase+'</p><div class="label">Sans-serif reference</div><p id="sans">'+phrase+'</p></html>';
fs.writeFileSync(path.join(dir,'font-generic-consumer.html'),html);
const result={startedAt:new Date().toISOString(),inputFile:'generic.tokens.json',consumedCSS:'generated-generic/design-system.css',measurements:[]};
const browser=await chromium.launch({headless:true});
try { const context=await browser.newContext({viewport:{width:800,height:540}});const page=await context.newPage();await page.goto(pathToFileURL(path.join(dir,'font-generic-consumer.html')).href);await page.evaluate(()=>document.fonts.ready); const cdp=await context.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');const {root}=await cdp.send('DOM.getDocument');
for(const id of ['exported','intended','serif','sans']) { const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#'+id}); const fonts=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});const computed=await page.locator('#'+id).evaluate(el=>({fontFamily:getComputedStyle(el).fontFamily,text:el.textContent}));result.measurements.push({id,...computed,...fonts}); }
await page.screenshot({path:path.join(dir,'font-generic-consumer.png')});await context.close();result.contextClosed=true;
} finally {await browser.close();result.browserClosed=true;fs.writeFileSync(path.join(dir,'font-generic-consumer-result.json'),JSON.stringify(result,null,2));}
console.log(JSON.stringify(result,null,2));
