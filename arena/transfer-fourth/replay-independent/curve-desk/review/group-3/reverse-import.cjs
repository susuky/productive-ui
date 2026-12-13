const {play,products,viewports,inputs,write,settle}=require('./common.cjs');
const {controls}=require('./ui.cjs');
const {save,originalFile}=require('./files.cjs');
const {receive}=require('./receive.cjs');
play(async open=>{
 for(let {alias:a} of products){
 const w=await controls(await open(a,viewports[0],'reverse-import/'+a+'/1440x900'));
 try{
  await w.step(w.btn(/^新(增)?分析/),'新分析');
  await w.step(w.btn('建立空白分析',w.dialog),'建立空白分析');
  await w.snap('empty');
  await w.importCSV([inputs[1]]);await w.snap('unknowns-only');
  await w.importCSV([inputs[0]]);await w.snap('both');
  await save(w,'standards','raw-reimport');await save(w,'results','raw-reimport');
  await receive(w,originalFile('fixed/'+a+'/1440x900','work'),'resumed');
  if(a==='V18'){
   const {p,btn,snap,step}=w;
   await step(btn('s3 B, 30'),'指定 s3');
   await snap('selected');
   let goal=btn('儲存工作檔');
   for(let i=1;i<=35&&!await goal.evaluate(el=>el===document.activeElement);i++){
    await p.keyboard.press('Tab');await p.waitForTimeout(65);
    w.log('tab-after-select',{count:i,focus:await w.focus(),active:(await p.locator('body').ariaSnapshot()).split('\n').filter(l=>l.includes('[pressed]'))});
   }
   await snap('before-download');await save(w,'work','out');
  }
  console.log('ok',a)
 }catch(e){w.log('error',{error:e.message});await w.snap('stopped');console.log('stop',a,e.message.slice(0,410))}
 finally{await w.ctx.close()}
 }
})
