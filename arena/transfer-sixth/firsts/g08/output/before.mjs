import {run,assert} from './host.mjs';
await run(async client=>{
const p=await client(320,480),x=p.locator('[name=x]');await p.screenshot({path:'output/before.png'});
await p.locator('#paper [data-id=studio-21]').tap();
await x.fill('94');await p.keyboard.press('Enter');assert.match(await p.locator('#warning').innerText(),/#1/);
console.log('before at edit',await p.locator('#paper').boundingBox(), await p.locator('#warning').boundingBox());
await p.screenshot({path:'output/before-edit.png'});
await p.locator('#undo').tap();assert.equal(await x.inputValue(),'108');
await p.locator('#save').tap();await p.reload();await p.waitForSelector('#paper [data-id]');assert.equal(await x.inputValue(),'108');
await p.addStyleTag({content:'header{display:none}main{display:grid;grid-template-columns:185px 135px;height:480px;grid-template-rows:292px auto}.workspace{height:auto;grid-area:1/1;grid-template-rows:38px 1fr 20px}.board{margin:0 2px}.inventory{grid-area:1/2;padding:0}#list{grid-template-columns:1fr}.properties{grid-area:2/1/3/3;padding:0 5px}.section-title,form>label,.page-bar>span,.foot .key{display:none}form{gap:4px}.page-bar{padding:0}#pages{max-width:100%}.pair{gap:2px}input{height:30px}#warning:not(:empty){margin:0;padding:4px}#list button{gap:3px;font-size:12px}'});
for(const n of ['108','94']){await x.fill(n);await x.blur();await p.screenshot({path:'output/side-'+n+'.png'})}
await p.addStyleTag({content:'main{grid-template-rows:230px 62px auto}.workspace{grid-area:1/1/2/3}.inventory{grid-area:2/1/3/3}.properties{grid-area:3/1/4/3}#list{display:flex}#list button{min-width:135px}.workspace .foot .key{display:block}'});
for(const n of ['108','94']){await x.fill(n);await x.blur();await p.screenshot({path:'output/belt-'+n+'.png'})}
},'input/product');
