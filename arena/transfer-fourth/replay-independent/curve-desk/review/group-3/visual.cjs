const {play,products,viewports,write}=require('./common.cjs');
const {controls}=require('./ui.cjs');
const fs=require('fs');
async function short(w){
 await w.snap('initial');
 await w.importCSV();await w.snap('imported');
 await w.toggle('排除 s5',true);
 await w.jump('標準品');
 await w.edit('s3','0.76','s3');
 await w.snap('active',650);
}
const root=process.argv[2]||'visual';
const sizes=process.argv.slice(3).map(Number);
play(async open=>{
 const desktop=[];
 for(let {alias:a} of products){
 if(process.env.ONLY&&process.env.ONLY!==a)continue;
 for(let i of (sizes.length?sizes:[0,1,2,3,4])){
 const v=viewports[i],dir=root+'/'+a+'/'+v.join('x');
 const w=await controls(await open(a,v,dir));
 try{await short(w);console.log('ok',dir)}
 catch(e){w.log('error',{error:e.message});await w.snap('stopped');console.log('stop',dir,e.message.slice(0,350))}
 if(!i&&!sizes.length)desktop.push(w);else await w.ctx.close();
 }}
 if(!sizes.length){
 console.log('visual ready');const end=Date.now()+430000;
 while(process.env.REPLAY!=='1'&&(!fs.existsSync('visual-first.json')||!fs.existsSync('continue.cjs'))){if(Date.now()>end)throw Error('awaited visual judgment');await new Promise(ok=>setTimeout(ok,1000))}
 for(let w of desktop){try{await require('./continue.cjs').continueWork(w)}catch(e){w.log('error',{error:e.message});await w.snap('work-stopped');console.log('stop work',w.alias,e.message)}finally{await w.ctx.close()}}
 }
})
