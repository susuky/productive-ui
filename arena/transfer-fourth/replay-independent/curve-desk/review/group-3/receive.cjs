const {play,products,viewports,inputs,write,settle}=require('./common.cjs');
const {save,originalFile}=require('./files.cjs');
const {controls}=require('./ui.cjs');
const fs=require('fs');
async function receive(w,f,tag='received-first'){
 const {p,alias:a,btn,role,step,mobile,dialog,chooser,log,snap,dir,wait}=w;
 if(a==='V18'&&mobile){await step(btn('工作檔選單'),'工作檔選單');await snap(tag+'-menu',110)}
 const open=btn('開啟工作檔').or(role('menuitem','開啟工作檔'));
 if(a==='V36'){
  await step(btn('開啟／匯入'),'開啟／匯入');
  await chooser(btn('選擇檔案'),[f],'選擇工作檔');
 }else if(a==='V18'){
  await step(open,'開啟工作檔');
  await chooser(mobile?p.getByText(/選擇工作檔/):btn('開啟工作檔',dialog),[f],'選擇工作檔');
 }else{
  await chooser(open,[f],'開啟工作檔');
 }
 await wait(180);
 if(await dialog.count()){
  await snap(tag+'-confirm',100);
  let choice=a==='V18'?btn('開啟分析',dialog):btn(/^(確認|開啟|取代|載入|繼續|使用|套用|匯入)/,dialog);
  if(await choice.count()===1)await step(choice,'確認開啟');
  else throw Error('confirm needed '+(await dialog.ariaSnapshot()).slice(-420));
 }
 await snap(tag,560);
 const text=await p.locator('body').innerText();
 if(!text.includes('0.0206'))throw Error('Check import before continuing');
}
async function direct(w){
 const {p,alias:a,btn,role,step,mobile,dialog,chooser,log,snap,dir,wait,swipe,reveal,jump}=w;
 if(!mobile){
  for(const k of ['standards','results','work'])await save(w,k);
  const back=a==='V18'?btn(/^復原/):btn(/^(復原|還原).*s3/).last();
  if(await back.count()&&await back.isEnabled()){await step(back,'還原 s3');await snap('reversed')}
  return;
 }
 const field=a==='V36'?btn(/編輯 s3 響應/):w.editbox('s3');
 const read=async(l,name)=>{await reveal(l);await snap(name,240)};
 const results=async tag=>{await jump('未知樣本');await read(role('row',/u03/),tag+'-results');if(a==='V36'&&p.viewportSize().width===320)await read(role('row',/u03/).getByRole('cell').last(),tag+'-last')};
 await jump('標準品');
 await read(field,'located');
 await w.edit('s3','0.70','restore');
 await snap('restored');
 await results('restored');
 await jump('標準品');
 await w.toggle('納回 s5');
 await snap('allSix');
 await results('allSix');
 await jump('標準品');
 await w.toggle('再排除 s5');
 await snap('five');
 await results('five');
 for(const k of ['standards','results'])await save(w,k);
}
async function session(open,a,i,root,from){
 const v=viewports[i],dir=root+'/'+a+'/'+v.join('x');
 const w=await controls(await open(a,v,dir));
 try{
 const f=originalFile(from+'/'+a+'/1440x900','work');
 await receive(w,f);
 if(!process.env.PREVIEW)await direct(w);
 console.log('ok',dir);
 }catch(e){w.log('error',{error:e.message});await w.snap('stopped');console.log('stop',dir,e.message.slice(0,550))}
 finally{await w.ctx.close()}
}
if(require.main===module)play(async open=>{
 const root=process.argv[2]||'receive';
 const sizes=process.argv.slice(3).map(Number);
 for(let {alias:a} of products){
 if(process.env.ONLY&&process.env.ONLY!==a)continue;
 const tests=sizes.length?sizes:[0,1,2,3,4];
 for(let i=0;i<tests.length;i+=2)await Promise.all(tests.slice(i,i+2).map(j=>session(open,a,j,root,process.env.FROM||'visual')));
 }
})
module.exports={receive,direct};
