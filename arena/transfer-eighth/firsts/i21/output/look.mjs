import run from './browser.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const report={};
const tag=process.argv[2]??"first";
await run(async(create,url)=>{
 await Promise.all([1440,390,320].map(async w=>{
 const p=await create(w);
 const press=async s=>w===1440?p.locator(s).click():p.locator(s).tap();
 await p.goto(url+'#fixtures/workshop.sqlite'); await p.waitForSelector('#result table');
 console.log(w,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,app.ui.editor.value,app.ui.status.value]));
 const view=async(name,shot=true,axe=true)=>{
 const id=tag+'-'+w+'-'+name;
 if(shot)await p.waitForTimeout(170); if(shot)await p.screenshot({path:'output/'+id+'.png'});
 const audit=await p.evaluate(auditInterface);
 const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
 report[id]={audit,violations};
 console.log(id,JSON.stringify(audit.findings?.map(x=>[x.issue||x.kind,x.selector])??Object.keys(audit)).slice(0,500),violations.map(a=>[a.id,a.nodes.map(n=>n.target.join(' ')).slice(0,9)]));
 };
 await view('start',true,tag!=='first');
 await press(w===1440?'#create':'#phone-create');
 await p.locator('#query-name').fill("Workshop roster");
 await p.locator('#new-note').fill('Only confirmed seats');
 await press('#submit-name');
 await press(w===1440?'#create':'#phone-create');
 await p.locator('#query-name').fill('Alex · bookings');
 await p.locator('#new-note').fill('Use email for both Alex Lin records.');
 await press('#submit-name');
 await press('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText('SELECT name, email\nFROM people ORDER BY person_id;');
 await press('#execute');
 await p.waitForSelector('#result table');
 await view('active');
 if(w===320){await press('#switcher');await view('switch');await press('#library-dialog .close');await press('#more');await view('more',false);await press('#actions-dialog .close')}
 if(tag!=='first'){
 await press('#workspace');await view('files',w===320);await press('#files .close');
 await press(w===1440?'#create':'#phone-create');await view('form',w===320);
 for(const r of [true,false]){
 await p.evaluate(enlargeText,{factor:2,includeRoot:r});await view('large'+r,false,false);await p.evaluate(restoreText)}
 await press('#naming .close');
 for(const r of [true,false]){
 await p.evaluate(enlargeText,{factor:2,includeRoot:r});await view('text'+r,w===320&&r,false);await p.evaluate(restoreText)}
 }
 await p.context().close();
 }))
});
await writeFile('output/'+tag+'-audits.json',JSON.stringify(report,null,2))
