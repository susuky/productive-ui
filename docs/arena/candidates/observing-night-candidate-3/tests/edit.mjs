import {run} from './browser.mjs';
import assert from 'node:assert/strict';
await run(async pageFor=>{
 const p=await pageFor(1440);
 await p.locator('.target').nth(4).press('Enter');
 assert(await p.locator('.result [aria-pressed=true]').evaluate(x=>x===document.activeElement&&x.matches(':focus-visible')));
 await p.locator('#note').focus();
 await p.keyboard.press('End');
 await p.keyboard.insertText(' Added');
 await p.keyboard.press('Control+z');
 assert.equal(await p.locator('#note').inputValue(),'Look for the red stars.');
 await p.keyboard.press('Control+Shift+z');
 assert.equal(await p.locator('#note').inputValue(),'Look for the red stars. Added');
 await p.evaluate(()=>{window.orig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error()}});
 await p.locator('#note').fill('Newer edit');
 await p.waitForSelector('#retry');
 await p.evaluate(()=>{Storage.prototype.setItem=window.orig});
 await p.locator('#retry').click();
 await p.reload();
 await p.waitForSelector('#note');
 assert.equal(await p.locator('#note').inputValue(),'Newer edit');
 console.log('Focus transfer, native edit undo/redo, rejected storage and retry passed');
})
