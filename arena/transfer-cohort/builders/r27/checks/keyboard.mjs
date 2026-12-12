import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const browser=await chromium.launch();
try{
 const p=await browser.newPage({viewport:{width:1121,height:730}});p.setDefaultTimeout(2500);
 await p.goto(new URL('../app/index.html',import.meta.url).href);
 const value=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')));
 const cmd=k=>p.keyboard.press(k);
 await p.focus('[data-piece=P03]');await cmd('Enter');
 assert.match(await p.textContent('#selected'),/P03/);
 for(let i=0;i<4;i++)await cmd('Tab');
 assert.equal(await p.evaluate(()=>document.activeElement.id),'shelf');
 await cmd('ArrowDown');await cmd('Tab');await cmd('Control+a');await p.keyboard.type('210');
 await cmd('Tab');await cmd('Control+a');await p.keyboard.type('150');await cmd('Enter');
 const data=await value();
 assert.equal(data.pieces[2].shelfId,'S2');assert.equal(data.pieces[2].y,150);
 await p.click('[data-note=P01]');await p.click('[value=save]');assert.deepEqual(await value(),data);
 await p.fill('#x','220');await cmd('Escape');assert.equal(await p.inputValue('#x'),'210');
 const box=await p.locator('[data-piece=P03]').boundingBox();
 await p.mouse.move(box.x+10,box.y+10);await p.mouse.down();await p.mouse.move(box.x-50,box.y-10);
 await cmd('Escape');await p.mouse.up();assert.deepEqual(await value(),data);
 await p.setViewportSize({width:390,height:730});
 await p.fill('#x','201.5');await p.click('#placement button');assert.equal((await value()).pieces[2].x,201.5);
 console.log('PASS keyboard-only shelf change and move to corner, no-op note, Escape in coordinate form and drag, decimal precision after resize');
}finally{await browser.close()}
