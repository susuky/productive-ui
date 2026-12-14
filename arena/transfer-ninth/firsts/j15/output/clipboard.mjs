import {api,sizes,serve,paste,ready} from './run.mjs';
import assert from 'node:assert/strict';
await serve(async open=>{
 const p=await open(sizes[0]);
 await ready(p);
 await paste(p,api);
 await p.getByTestId('export-button').click();
 const original=await p.locator('svg text').allTextContents();
 await p.evaluate(()=>Object.defineProperty(navigator.clipboard,'writeText',{value:()=>Promise.reject(new DOMException('Denied','NotAllowedError')),configurable:true}));
 await p.getByTestId('copy-to-clipboard').click();
 await p.getByRole('alert').waitFor();
 assert.equal(await p.getByTestId('export-text').textContent(),original.join('\n'));
 console.log('Clipboard permission error opened complete selectable text');
 await p.evaluate(()=>delete navigator.clipboard.writeText);
 await p.getByTestId('copy-to-clipboard').click();
 await p.getByRole('alert').waitFor({state:'detached'});
 assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),original.join('\n'));
 console.log('Real clipboard retry succeeded');
 await p.getByRole('button',{name:'SVG preview'}).click();
 const apiRow=p.locator('svg text').filter({hasText:'API'});
 const text=await apiRow.evaluate(el=>{
   const range=document.createRange(); const start=el.textContent.indexOf('API');range.setStart(el.firstChild,start);range.setEnd(el.firstChild,start+3);
   window.getSelection().removeAllRanges();window.getSelection().addRange(range);return window.getSelection().toString();
 });
 assert.equal(text,'API');await p.keyboard.press('Control+c');
 assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'API');
 console.log('Inline SVG native text copy succeeded');
});
