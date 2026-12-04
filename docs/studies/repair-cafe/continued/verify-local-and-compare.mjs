import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import {readFile,writeFile,cp} from 'node:fs/promises';
const root='/tmp/productive-ui-v08-novice/repair-cafe-continued',out=root+'/evidence',copies='/home/nvidia/ping/productive-ui/.artifacts/v08/novice-continued';
const fixture=JSON.parse(await readFile(root+'/entered-work.json','utf8')),value=fixture.origins[0].localStorage[0].value;
const note=JSON.parse(value).sessions.find(s=>s.id==='s4').notes;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const report={checks:[],consoleErrors:[]};
try{
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage();page.on('pageerror',e=>report.consoleErrors.push(e.message));
 await page.addInitScript(value=>{if(!localStorage.getItem('mend-saturday-plan-v1'))localStorage.setItem('mend-saturday-plan-v1',value);},value);
 await page.goto('file://'+root+'/index.html');
 await page.getByRole('button',{name:'Notes for Chairs, stools & small fixes',exact:true}).click();
 await page.getByLabel('Filter by volunteer').selectOption('p4');
 await page.reload();
 report.checks.push({name:'Direct file URL retains selected volunteer and expanded note after reload',pass:(await page.getByLabel('Filter by volunteer').inputValue())==='p4'&&await page.locator('#notes-s4').isVisible()});
 report.checks.push({name:'Direct file URL preserves synthetic entered work and history',pass:await page.evaluate(value=>localStorage.getItem('mend-saturday-plan-v1')===value,value)});
 report.checks.push({name:'Direct file URL displays the complete handover note',pass:(await page.locator('#notes-s4').innerText())===note});
 await page.screenshot({path:out+'/after-file-open-phone.png'});await cp(out+'/after-file-open-phone.png',copies+'/after-file-open-phone.png');await context.close();
 const sheet=await browser.newPage({viewport:{width:1280,height:1530}});
 await sheet.goto('file://'+out+'/comparison.html');await sheet.evaluate(()=>document.fonts.ready);await sheet.screenshot({path:out+'/comparison-sheet.png',fullPage:true});await cp(out+'/comparison-sheet.png',copies+'/comparison-sheet.png');
}finally{await browser.close();}
report.status=report.checks.every(x=>x.pass)&&!report.consoleErrors.length?'passed':'failed';
await writeFile(out+'/local-file-check.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report));if(report.status!=='passed')process.exitCode=1;