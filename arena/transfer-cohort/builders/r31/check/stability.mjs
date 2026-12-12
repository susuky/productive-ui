import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.cwd()+'/app/index.html');
for(const width of [320,390,720,768,860,1024,1120,1121,1280,1536]){
await p.setViewportSize({width,height:820});
const before=await p.locator('.board').evaluateAll(boards=>boards.map(b=>b.getBoundingClientRect().top));
await p.evaluate(()=>document.querySelector('[data-piece=P02]').click());await p.evaluate(()=>scrollTo(0,0));
const after=await p.locator('.board').evaluateAll(boards=>boards.map(b=>b.getBoundingClientRect().top));
console.log(width,before,after);assert.deepEqual(before,after);assert.equal(width,await p.evaluate(()=>document.body.scrollWidth));await p.reload();
}
await b.close();
