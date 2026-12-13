const {browserRun,openProduct,entries,sizes}=require('./base.cjs'),flow=require('./flow.cjs'),{originalDesktop,fileFrom}=require('./handoff.cjs')
browserRun(async b=>{const e=entries.find(e=>e.alias==='V08')
await Promise.all(sizes.slice(1).map(async sz=>{
const x=await openProduct(b,e,sz,'plain-submit/'+sz.join('x')),f=flow(x),{snap,p,record,wait}=x
try{await f.chooseFile(fileFrom(originalDesktop(e.alias),'work'));await wait(2650)
await f.trigger(f.field('s3'),'plain tap s3');record('initial-focus',await f.active())
await p.keyboard.type('0.70',{delay:45});record('first-type',await f.active());await snap("typed");await p.keyboard.press("Enter");let s=await snap('submitted');console.log(x.dir,s.split("\n").filter(l=>l.includes("row \"s3 ")||l.includes("有效")||l.includes("row \"u01 ")))}finally{await x.ctx.close()}}))})
