import {run,example} from './browser.mjs';
import assert from 'node:assert/strict';
await run(async ({page,width,mobile,press,id,shot,paste})=>{
 await page.locator('#logo-interstitial').waitFor({state:'hidden',timeout:5000});
 if(!mobile){
 await press(id('tool-boxes'));await page.mouse.move(550,280);await page.mouse.down();await page.mouse.move(640,352,{steps:6});await page.mouse.up();
 await press(page.getByTitle('Undo'));await press(page.getByTitle('Redo'));
 console.log('box after redo',await page.evaluate(()=>window.__asciiflow__.getCommittedText()));
 await press(page.getByTitle('Undo'));
 }
 await paste(example);await press(id('export-button'));
 if(width===320) await shot('before-menu');
 await press(page.getByText('[preview]',{exact:true}));await shot('before-preview');
 console.log('text',await id('export-text').textContent());
 await press(page.getByRole('button',{name:/extended/}));await press(page.getByText('basic',{exact:true}));
 await press(page.getByRole('button',{name:/none/}));await press(page.getByText('# hash',{exact:true}));
 await press(id('copy-to-clipboard'));const copy=await page.evaluate(()=>navigator.clipboard.readText());assert.equal(copy,await id('export-text').textContent());
 console.log('copy OK',copy.slice(0,30));
 await press(id('export-button'));console.log('return',await page.evaluate(()=>[window.__asciiflow__.getCommittedSize(),localStorage.exportConfig]));
},[[320,480],[1440,900]]);
