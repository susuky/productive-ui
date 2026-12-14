import {run,dims} from "./harness.mjs";
await run(async open=>{
 const p=await open(dims[0],"#fixtures/workshop.sqlite");
 const e=p.locator("#editor");
 for(const value of ["\n-- 預約 <name> \nINSERT INTO abc;\n","\nstart","x\n\ny\n\n","a\nb","\n\nstart","", " SELECT *\n  FROM a;\n"]){
   await e.evaluate(e=>{e.value="\n-- 預約 <name> \nINSERT INTO abc;\n"});
   await e.fill(value);
   console.log({value},await e.evaluate(e=>({html:e.innerHTML,read:e.value,inner:e.innerText})));
 }
});
