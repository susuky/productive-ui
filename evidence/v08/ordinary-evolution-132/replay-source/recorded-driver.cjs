const fs=require('fs'),path=require('path'),cp=require('child_process'),vm=require('vm');
Object.assign(globalThis,{fs,path,cp,ROOT:process.cwd(),D:'docs/reviews/v08/ordinary-evolution-132',E:'evidence/v08/ordinary-evolution-132',W:'.artifacts/ordinary-evolution-132'});
for(const p of [D,E,W])fs.mkdirSync(p,{recursive:true});
globalThis.read=p=>fs.readFileSync(p,'utf8');
globalThis.writeNew=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s,{flag:'wx'});};
globalThis.patch=(p,old,s)=>{if(!/^(docs\/studies\/(stillwork\/refinement-47|plain-brief-bookshop\/refinement-10|plain-brief-photography\/refinement-13)\/|docs\/reviews\/v08\/ordinary-evolution-132\/|evidence\/v08\/ordinary-evolution-132\/|\.artifacts\/ordinary-evolution-132\/)/.test(p))throw Error('outside owned paths');const t=read(p);if(t.split(old).length!==2)throw Error('preimage must occur once: '+p);fs.writeFileSync(p,t.replace(old,s));};
globalThis.sh=(args,opts={})=>cp.execFileSync(args[0],args.slice(1),{encoding:'utf8',maxBuffer:4e6,...opts});
let queue=Promise.resolve();require('readline').createInterface({input:process.stdin}).on('line',line=>{queue=queue.then(async()=>{let p;try{p=JSON.parse(line);const value=await vm.runInThisContext('(async()=>{'+p.code+'\n})()');console.log(JSON.stringify({id:p.id,ok:true,value}));}catch(e){console.log(JSON.stringify({id:p?.id,ok:false,error:e.stack}));}})});
console.log(JSON.stringify({ready:true,cwd:process.cwd()}));
