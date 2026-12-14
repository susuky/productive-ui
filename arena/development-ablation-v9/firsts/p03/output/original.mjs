import {run} from './session.mjs';
await run('input/product',async open=>{
 for(let w of [320,390,1440]){
 const {p,act,snap,ctx}=await open(w);
 await snap('original');
 if(w<900)await act('#switch');
 await p.locator('#query').fill('3.5');
 await snap('original-sheet');
 await act('[data-choose="C-008"]');
 await snap('original-jump');
 await act('#go');
 await snap('original-go');
 await act('#undo');
 await act('.live .edit');
 await snap('original-edit');
 await p.fill('#note','Watch the window.');
 await act('#editor .primary');
 await act('#go');
 await p.reload();
 await p.waitForSelector('#go:enabled');
 await snap('original-reload');
 await ctx.close()
 }
})
