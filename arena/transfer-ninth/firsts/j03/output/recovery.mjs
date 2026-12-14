import {run,example} from './browser.mjs';
import assert from 'node:assert/strict';
await run(async ({page,width,id,press,paste,shot})=>{
 await page.reload();await page.locator('canvas').waitFor();
 const modal=id('svg-preview');
 await paste(example);
 await press(id('export-button'));await press(id('preview-svg'));
 const before=await modal.locator('text').allTextContents();
 await page.evaluate(()=>{
   const create=URL.createObjectURL;
   URL.createObjectURL=function(){URL.createObjectURL=create;throw new Error('Test for failed SVG creation')};
 });
 await press(id('download-svg'));assert(await modal.getByRole('alert').isVisible());
 assert.deepEqual(await modal.locator('text').allTextContents(),before);
 const [d]=await Promise.all([page.waitForEvent('download'),press(id('download-svg'))]);
 assert.equal(d.suggestedFilename(),'asciiflow.svg');assert.equal(await modal.getByRole('alert').count(),0);
 await press(modal.getByRole('button',{name:'Close SVG preview'}));
 console.log('PASS error shown, preview preserved, next click downloaded',width);
 if(width===1440){
   await press(id('tool-text'));await page.mouse.click(500,300);await page.keyboard.type('Draft');
   await press(id('export-button'));await press(id('preview-svg'));
   assert.equal((await modal.locator('text').allTextContents()).join('\n'),example);
   await page.keyboard.press('Escape');await modal.waitFor({state:'detached'});
   await press(id('export-button'));await page.locator('canvas').focus();await page.keyboard.press('Enter');
   await press(id('export-button'));await press(id('preview-svg'));
   assert((await modal.locator('text').allTextContents()).join('\n').includes('Draft'));
   console.log('PASS preserved active text draft, committed it, exported new content');
 }
},[[1440,900],[320,480]]);
