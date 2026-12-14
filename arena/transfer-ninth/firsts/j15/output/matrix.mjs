import {api,sizes,serve,paste,shot,ready} from './run.mjs';
import assert from 'node:assert/strict';
await serve(async open=>{
 const p=await open(sizes[0]);
 const id=name=>p.getByTestId(name);
 const by=name=>p.getByRole('button',{name,exact:typeof name==='string'});
 const all=()=>p.locator('svg text').allTextContents().then(rows=>rows.join('\n'));
 await ready(p);await paste(p,api);
 await id('export-button').click();
 for(const charset of ['extended','basic']){
   await by(/^character set:/).click();await by(charset).click();
   for(let i=0;i<12;i++){
     await by(/^wrap:/).click();
     const option=p.locator('#export-panel [role=group] button[aria-pressed]').first().locator('..').getByRole('button').nth(i);
     const name=await option.innerText();
     await option.click();
     const svg=await all();
     await by('text preview').click();
     assert.equal(await id('export-text').textContent(),svg);
     await id('copy-to-clipboard').click();
     assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),svg);
     await by('SVG preview').click();
     console.log('matched',charset,name,svg.split('\n').length,svg.length);
   }
 }
 await id('file-button').click();
 await by('[new drawing]').click();
 await p.getByRole('textbox').fill('Queue & API');
 await p.keyboard.press('Enter');
 await p.waitForURL(/local/);
 await id('tool-boxes').click();
 await paste(p,'START'+'.'.repeat(162)+'END\n\n   <text> & done\n'+'o\n'.repeat(30)+'Finish');
 await id('export-button').click();
 await by('100%').click();
 const scroll=await p.locator('[data-scale]').evaluate(el=>({w:el.clientWidth,sw:el.scrollWidth,h:el.clientHeight,sh:el.scrollHeight}));
 assert.ok(scroll.sw>scroll.w&&scroll.sh>scroll.h);
 await by('fit').click();
 const fit=await p.locator('[data-scale]').evaluate(el=>({w:el.clientWidth,sw:el.scrollWidth,h:el.clientHeight,sh:el.scrollHeight}));
 console.log('wide diagram',scroll,fit);assert.equal(fit.w,fit.sw);assert.equal(fit.h,fit.sh);
 const [d]=await Promise.all([p.waitForEvent('download'),by('download SVG').click()]);
 console.log('named diagram',d.suggestedFilename());assert.equal(d.suggestedFilename(),'Queue & API.svg');
 await d.saveAs('output/named.svg');
 await id('file-button').click();
 await by(/default/).click();await p.waitForURL(/#\/?$/);
 await id('export-button').click();const neighbor=await all();
 assert.match(neighbor,/API/);assert.doesNotMatch(neighbor,/Finish/);
 console.log('neighbor preserved');
});
