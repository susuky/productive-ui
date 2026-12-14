import {run} from './session.mjs';
import fs from 'node:fs';
await run('site',async open=>{
for(let w of [320,390,1440]){
const {p,act,snap,ctx}=await open(w);
await snap('build');
for(let i=1;i<=24;i++){
 const dim=await p.evaluate(()=>{
 const q=s=>document.querySelector(s);
 const r=s=>q(s)?.getBoundingClientRect();
 return [r('#go').top,q('#caller').scrollHeight-q('#caller').clientHeight,q('#caller').scrollWidth-q('#caller').clientWidth,r('.following').bottom-r('.controls').top,r('.details').bottom-r('.controls').top]});
 console.log('cue',i,dim);
 if([8,9,18,19,24].includes(i)) await snap('build-'+i);
 await act('#go');
}
await snap('build-end');
await act('#undo');
if(w<900)await act('#switch');
await p.fill('#query','12.5');
await snap('build-sheet');
await ctx.close();
}})
