import {run,announcement,draft} from "./runner.mjs";
import assert from "node:assert/strict";
await run(async tab=>{
 for(let [w,h] of [[1280,760],[320,480]]){
  const p=await tab(w,h);
  await p.setInputFiles("#fileInput","input/announcement.md");
  await p.waitForFunction(()=>document.title==="North Quay release");
  assert.equal(await p.evaluate(()=>editor.getValue()),announcement);
  await p.keyboard.press("Control+End");await p.keyboard.type("Hello");
  await p.keyboard.press("Control+z");
  await p.screenshot({path:"output/upstream-"+w+".png"});
  console.log(w, await p.evaluate(()=>({width:innerWidth,undo:editor.getValue().slice(-26), title:document.title})));
  if(w===320){
   await p.setViewportSize({width:w,height:h});
   await p.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;font:14px Arial;color:#202020}header{padding:12px;color:white;background:#161616;font-size:16px}article{padding:5px 12px;background:#f4f5f5;font:bold 14px Arial}p{margin:0;padding:5px 8px;font:13px/1.4 monospace;overflow-wrap:anywhere}span{display:block;border-left:3px solid;padding:5px;background:#fff0f0;color:#93292d}span+span{background:#e1f7ee;color:#0b6846}.pair p{display:grid;grid-template-columns:1fr 1fr;padding:0}.pair p b{grid-column:1/-1;padding:4px}button{float:right}</style><header>Versions &nbsp; #2 Approved <button>Restore</button></header><article>Saved → Current draft</article><main></main>');
   await p.evaluate(([a,b])=>{ const before=a.split("\n"),after=b.split("\n");document.querySelector("main").innerHTML=before.map((t,i)=>t===after[i]?"":"<p><b>Line "+(i+1)+"</b><span>− "+t+"</span><span>+ "+after[i]+"</span></p>").join("")},[announcement,draft]);
   for(let cls of ["pair","inline"]){
    await p.evaluate(c=>document.body.className=c,cls); await p.screenshot({path:"output/sketch-"+cls+".png"})
   }
  }
 }
},"input/app");
