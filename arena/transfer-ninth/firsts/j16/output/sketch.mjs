import {run} from './tools.mjs';
import {readFile} from 'node:fs/promises';
const doc=JSON.parse(await readFile('input/inputs/breakwater.json','utf8'));
const color=Object.fromEntries((await readFile('input/inputs/cones.csv','utf8')).trim().split('\n').slice(1).map(r=>r.split(',')).map(([c,,h])=>[c,h]));
const repeat=doc.stripes.map(({ends,yarn},i)=>'<i style="flex:'+ends+';background-color:'+color[yarn]+'"><u>'+(i+1)+'</u></i>').join('');
await run(async open=>{
 let p=await open(320,480,false);
 await p.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1">
 <style>body{font:14px Arial;margin:10px 12px;background:#faf8f1;color:#202722}h2{font:700 22px serif; margin:0 0 10px}div,p{display:flex;margin:0}p{justify-content:space-between; margin:10px 0;}i{display:flex;justify-content:center;position:relative; background:repeating-linear-gradient(90deg,#0002 0 1px,#fff1 1px 2px,transparent 2px 4px),repeating-linear-gradient(#0001 0 1px,transparent 1px 3px)}u{display:none;position:absolute;top:103%;font:12px monospace;text-decoration:none}.unit u{display:block}.unit i+i{border-left:1px solid white}.marks{display:flex;justify-content:space-around;font:11px monospace;color:#4a5950;height:20px}.marks span{flex:1;text-align:center;border-left:1px solid #5558;border-bottom:1px solid #5558}.marks span:last-child{border-right:1px solid #5558}section{margin-bottom:30px;border-bottom:1px solid #ccc}</style>
 <section><h2>Breakwater</h2><div style="height:100px">${repeat.repeat(4)}</div><div class="marks"><span>1</span><span>2</span><span>3</span><span>4</span></div><p><b>28 cm</b><b>224 ends</b><b>265 cm/end</b></p></section>
 <section><h2>Breakwater</h2><div class="unit" style="height:66px">${repeat}</div><p style="margin-top:26px"><span>56 ends × 4</span><span>28 cm · 224 ends</span></p><div style="height:38px">${repeat.repeat(4)}</div><p><span>265 cm/end</span><b>I07 short 3.20 m</b></p></section>`);
 await p.screenshot({path:"output/sketch.png"});
});
