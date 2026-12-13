const {play,products,viewports,inputs,write}=require('./common.cjs');
const {controls}=require('./ui.cjs');
const {save,originalFile}=require('./files.cjs');
const {receive}=require('./receive.cjs');
const root=process.argv[2]||'fixed';
const fs=require('fs');
async function empty(w){
 await w.step(w.btn(/^新(增)?分析/),'新分析');
 await w.step(w.btn('建立空白分析',w.dialog),'建立空白分析');
 await w.snap('empty',420);
}
async function pair(w,group){for(const kind of ['standards','results'])await save(w,kind,group)}
async function sequence(w){
 const {alias:a,p,log,edit,btn,step,toggle,importCSV,snap}=w;
 await importCSV();
 await snap('allSix');
 await pair(w,'source');
 await toggle('排除 s5',a!=='V18');
 await snap('excludedS5');
 await edit('s2','0.54','s2');
 await snap('correctSecondA1');
 let back=a==='V18'?btn(/^復原/):btn(/^(還原|復原).*s2/).last();
 if(await back.count()===0){log('no-row-undo');back=btn('復原')}
 await step(back,'復原 s2');
 await snap('undoSecond');
 await edit('s3','0.76','s3');
 await snap('correctS3');
 await pair(w,'out');
 await p.reload();await snap('local-reload',580);
 await save(w,'work');
}
async function reimport(w,dir){
 const f=originalFile(dir,'standards');
 await w.importCSV([f]);await w.snap('csv-received');
 await save(w,'standards','reexport');
}
async function independent(w,dir){
 await empty(w);
 await w.importCSV([inputs[0]]);await w.snap('standards-only');
 await w.importCSV([inputs[1]]);await w.snap('both');
 await pair(w,'raw-reimport');
 await receive(w,originalFile(dir,'work'),'resumed');
 await pair(w,'resumed-out');
}
play(async open=>{
 for(const {alias:a} of products){
 if(process.env.ONLY&&process.env.ONLY!==a)continue;
 const v=viewports[0],dir=root+'/'+a+'/'+v.join('x');
 for(const [name,fn] of [['1440x900',sequence],['csv',reimport],['fresh',independent]]){
  if(process.env.STAGE&&name!==process.env.STAGE)continue;
  const w=await controls(await open(a,v,root+'/'+a+'/'+name));
  try{await fn(w,dir);console.log('ok',a,name)}
  catch(e){w.log('error',{error:e.message});await w.snap('stopped');console.log('stop',a,name,e.message.slice(0,500))}
  finally{await w.ctx.close()}
 }
 }
});
