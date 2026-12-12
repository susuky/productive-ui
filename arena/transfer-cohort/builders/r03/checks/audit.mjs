import {chromium} from 'playwright';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import fs from 'node:fs';
const b=await chromium.launch();
try{
const c=await b.newContext(),p=await c.newPage();
p.setDefaultTimeout(3000);
p.on('pageerror',e=>console.log('ERROR',e));
await p.goto('file://'+process.cwd()+'/app/index.html');
await p.setInputFiles('#fileInput','app/handout.md');await p.waitForTimeout(100);
await p.click('#add');await p.fill('#name','Morning route');await p.keyboard.press('Enter');
await p.click('#readbutton');await p.click('#readbutton');
async function audit(id){
 const res=await p.evaluate(auditInterface);
 const axe=(await new AxeBuilder({page:p}).analyze()).violations;
 console.log(id, JSON.stringify(res.findings).slice(0,700),axe.map(a=>[a.id,a.nodes.length,a.nodes[0].target]));
 fs.writeFileSync('checks/audit-'+id+'.json',JSON.stringify({res,axe},null,2));
}
for(const width of [1280,390,320]){
 await p.setViewportSize({width,height:width===1280?720:568});
 await p.waitForTimeout(75);
 if(width<500&&await p.isVisible('#navigator'))await p.click('#navToggle');
 await p.screenshot({path:'checks/base'+width+'.png'});
 if(width<500)await p.click('#navToggle');
 await audit('nav'+width);
 await p.screenshot({path:'checks/panel'+width+'.png'});
 for(const f of [2,{factor:2,includeRoot:false}]){
    await p.evaluate(enlargeText,f);
    console.log('2x',width,f,await p.evaluate(()=>[document.body.scrollWidth,nav.scrollWidth,nav.clientWidth,document.getElementById('navbar').scrollWidth]));
    await p.screenshot({path:'checks/large'+(f===2?'root':'fixed')+width+'.png'});
    await p.evaluate(restoreText);
 }
 await p.click('#marks button[title^="Rename"]');await audit('rename'+width);await p.keyboard.press('Escape');
}
await p.click('#navToggle');await p.click('#readbutton');await p.click('#more');await p.click('#nightbutton');await audit('night');
}finally{await b.close()}
