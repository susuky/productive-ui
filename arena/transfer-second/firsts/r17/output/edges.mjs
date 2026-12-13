import {run} from './runner.mjs';
import {strict as assert} from 'node:assert';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
await run(async start=>{
 const p=await start(320,500);
 const probe=async name=>{
   const a=(await new AxeBuilder({page:p}).analyze()).violations;
   const b=await p.evaluate(auditInterface);
   console.log(name,'axe',a.map(x=>[x.id,x.nodes.length]),'render',b.findings.slice(0,3));
 };
 await p.tap('[data-event="E100"]');await probe('vacancies');
 await p.tap('[data-edit="E100-S014"] .identity');
 await p.fill('#clock','01:20.00');await p.tap('form .primary');
 await p.tap('#reseed');await probe('reseed');await p.tap('#confirm');
 assert.equal(await p.locator('[data-h="1"][data-l="3"] strong').innerText(),'Ethan Lee');
 assert.equal(await p.locator('[data-h="1"][data-l="4"] strong').innerText(),'Mason Wu');
 await p.tap('[data-edit="E100-S014"] .lane');await p.tap('#scratch');
 await probe('scratch');
 await p.tap('#entries');await probe('entries');await p.keyboard.press('Escape');
 await p.tap('#rules');await probe('rules');await p.keyboard.press('Escape');
 await p.tap('[data-swap="E100-S006"]');await p.reload();
 await p.tap('[data-dest="1,4"]');
 await p.tap('[data-event="E50"]');
 assert.equal(await p.locator('#undo').isDisabled(),true);
 await p.tap('[data-event="E100"]');await p.tap('#undo');
 assert.equal(await p.locator('[data-h="1"][data-l="3"] strong').innerText(),'Ethan Lee');
 console.log('Short touch screen, tied times, active swap on reload, undo scoped by event passed.');
});
