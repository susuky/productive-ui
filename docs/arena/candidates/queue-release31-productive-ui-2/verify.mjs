import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import {auditInterface} from './.agents/skills/productive-ui/scripts/audit-interface.mjs';
import {enlargeText,observeEnlargedText} from './.agents/skills/productive-ui/scripts/text-enlargement.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
const require=createRequire('/home/nvidia/ping/productive-ui/package.json');
const d='/home/nvidia/ping/productive-ui/.artifacts/release31-benchmark/queue-release31-productive-ui-2';
const w='/tmp/productive-ui-fbec87b-benchmark/queue-release31-productive-ui-2';
const b=await chromium.launch({channel:'chrome',headless:true});
const p=await b.newPage({viewport:{width:1440,height:900}});const errors=[],actions=[],audits={};p.on('pageerror',e=>errors.push(e.message));
const check=(v,m)=>{if(!v)throw Error(m)};
try{
await p.goto('http://127.0.0.1:37861');
await p.screenshot({path:d+'/after-desktop.png'});audits.desktop=await p.evaluate(auditInterface);
await p.locator('#status-filter').selectOption('blocked');
await p.locator('[data-id="REL-107"]').click();
await p.locator('#owner').selectOption('Mina');
await p.getByRole('button',{name:'Save changes'}).click();
await p.reload();check(await p.locator('#owner').inputValue()==='Mina','Save persistence');check(await p.locator('#status-filter').inputValue()==='blocked','filter persistence');actions.push('blocked filter, inspect REL-107, assign Mina, save, reload persisted owner and filter');
await p.locator('#archive').click();await p.locator('#undo').click();check((await p.locator('[data-id="REL-107"] .badge').textContent())==='blocked','Undo status');actions.push('archive and undo preserving blocked status');
await p.locator('#archive').click();await p.locator('#status-filter').selectOption('archived');await p.locator('[data-id="REL-107"]').click();await p.locator('#archive').click();await p.locator('#status-filter').selectOption('blocked');check(await p.locator('[data-id="REL-107"]').count()===1,'Restore status');actions.push('archived filter and restore preserving blocked status');
await p.locator('#search').fill('nothing-matches');check(await p.locator('.record').count()===0,'empty search');await p.locator('#search').fill('billing');actions.push('search and filtered empty state');
const pending=p.waitForEvent('download');await p.locator('#export').click();await(await pending).saveAs(w+'/tested-releases.csv');const csv=await fs.readFile(w+'/tested-releases.csv','utf8');check(csv.includes('REL-107,Billing worker retry,Billing,Mina,blocked')&&csv.split('\n').length===9,'CSV');actions.push('download CSV and read all eight original rows with saved owner');
await p.locator('[data-id="REL-107"]').focus();await p.keyboard.press('Enter');await p.keyboard.press('ArrowUp');await p.keyboard.press('Tab');await p.keyboard.press('Enter');actions.push('keyboard record activation, native assignment select, Tab and Enter save');
await p.setViewportSize({width:390,height:640});await p.locator('#back').click();await p.locator('#search').fill('');await p.screenshot({path:d+'/after-phone-queue.png'});audits.phone=await p.evaluate(auditInterface);
await p.locator('[data-id="REL-105"]').click();await p.locator('#owner').selectOption('Alex');await p.getByRole('button',{name:'Save changes'}).click();await p.screenshot({path:d+'/after-phone-detail.png'});audits.active=await p.evaluate(auditInterface);await p.locator('#back').click();check(await p.locator('#status-filter').inputValue()==='blocked','phone filter');actions.push('phone queue, detail, assign Alex, save, return to blocked queue');
await p.locator('[data-id="REL-105"]').click();await p.evaluate(()=>{window.realSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}});
await p.locator('#owner').selectOption('Mina');await p.getByRole('button',{name:'Save changes'}).click();check((await p.locator('#save-state').innerText()).includes('Could not save'),'failure feedback');check(await p.locator('#owner').inputValue()==='Mina','failed input retained');await p.evaluate(()=>Storage.prototype.setItem=window.realSetItem);await p.getByRole('button',{name:'Save changes'}).click();await p.reload();await p.locator('[data-id="REL-105"]').click();check(await p.locator('#owner').inputValue()==='Mina','retry persistence');actions.push('simulate actual localStorage write failure, retain input, retry save and reload');
await p.locator('#archive').click();await p.screenshot({path:d+'/phone-archive.png'});await p.locator('#undo').click();check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');actions.push('phone archive and Undo with visible feedback');
try{const {default:AxeBuilder}=require('@axe-core/playwright');const result=await new AxeBuilder({page:p}).analyze();audits.axe={violations:result.violations,incomplete:result.incomplete}}catch(e){audits.axe={dependency:e.message}}
audits.enlarged=await p.evaluate(enlargeText,2);await p.screenshot({path:d+'/phone-enlarged.png'});await p.locator('#owner').selectOption('Nora');audits.enlargedAfterRerender=await p.evaluate(observeEnlargedText,'owner change rerenders list');actions.push('double text size in phone detail and operate assignment');
await fs.writeFile(w+'/verification.json',JSON.stringify({errors,actions,audits},null,2));
console.log(JSON.stringify({errors,actions,auditFindings:Object.fromEntries(Object.entries(audits).filter(([k])=>['desktop','phone','active'].includes(k)).map(([k,v])=>[k,v.findings])),axe:audits.axe.violations?.map(x=>x.id)||audits.axe.dependency}));
}finally{await b.close()}
