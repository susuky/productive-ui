import {run} from './session.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const source=JSON.parse(fs.readFileSync('input/product/show.json'));
const label=process.argv[2]||'inspection';
await run('site',async open=>{
 for(let w of [320,390,1440]){
 const {p,act,snap,ctx}=await open(w);
 const mobile=w<900;
 const next=async()=>{if(mobile)await act('#go');else await p.keyboard.press('g')};
 let button;
 for(const [index,c] of source.cues.entries()){
 const dim=await p.evaluate(()=>{
 const q=s=>document.querySelector(s);
 const r=s=>q(s)?.getBoundingClientRect();
 return {id:q('.current .id').textContent,go:r('#go').top,overflowX:q('#caller').scrollWidth-q('#caller').clientWidth,liveOverflow:q('#liveCue').scrollHeight-q('#liveCue').clientHeight,overflowY:q('#caller').scrollHeight-q('#caller').clientHeight,previewOverflow:q('#following').scrollHeight-q('#following').clientHeight,following:[...document.querySelectorAll('.preview .cueName')].map(n=>n.innerText),target:q('#goTarget').textContent};
 });
 console.log(w,c.id,JSON.stringify(dim));button??=dim.go;
 if([0,2,7,8,17,18,23].includes(index)||dim.overflowY||dim.liveOverflow) await snap(label+'-'+c.id);
 assert.equal(dim.id,c.id);
 assert.equal(dim.target,c.department+' '+c.number);
 assert.deepEqual(dim.following,source.cues.slice(index+1,index+3).map(x=>x.department+' '+x.number));
 assert.equal(dim.overflowX,0);assert.equal(Math.round(button),Math.round(dim.go));
 await next();
 }
 assert(await p.locator('#go').isDisabled());
 await act('#undo');
 if(mobile) await act('#switch');
 await p.fill('#query','12.5');
 await snap(label+'-sheet');
 await act('[data-choose="C-018"]');
 await snap(label+'-recalled');
 await next();await snap(label+'-repeat');
 await act('#undo');await snap(label+'-correct');
 await act('#following [data-edit="C-020"]');
 await p.fill('#note','Updated lantern check');await act('#editForm .primary');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.edit),'C-020');
 await act('#undo');await snap(label+'-after-edit');
 console.log('PASS',w,'24 cues, repeated jump and correction, second preview edit');
 await ctx.close();
 }
})
