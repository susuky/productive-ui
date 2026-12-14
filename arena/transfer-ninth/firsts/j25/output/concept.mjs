import {run} from './browse.mjs';import {execFileSync} from 'node:child_process';
await run(async open=>{for (let k of ['A','B']) {const p=await open(320,480,'proof.html'+(k==='B'?'?one':''));await p.screenshot({path:'output/'+k+'.png'})}},'output')
execFileSync('convert',['output/A.png','output/B.png','+append','output/comparison.png'])
