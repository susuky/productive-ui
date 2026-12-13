const {save}=require('./files.cjs');
async function continueWork(w){
 const {p,ctx,snap,alias:a,dir,log}=w;
 await p.reload();await snap('local-reload',500);
 const url=p.url();
 const other=await ctx.newPage();await p.close();log('closed');await other.goto(url);await other.evaluate(()=>document.fonts.ready);await other.waitForTimeout(380);
 await other.screenshot({path:dir+'/local-reopen.png'});
 const {write}=require('./common.cjs');
 write(dir+'/local-reopen.aria',await other.locator('body').ariaSnapshot());
 write(dir+'/local-reopen.txt',await other.locator('body').innerText());
 log('reopened');
 const nw=await require('./ui.cjs').controls({...w,p:other});
 for(let kind of ['standards','results','work']){
 try{await save(nw,kind)}catch(e){log('download-error',{kind,error:e.message});await other.screenshot({path:dir+'/issue-'+kind+'.png'});write(dir+'/issue-'+kind+'.aria',await other.locator('body').ariaSnapshot());console.log(a,e.message)}
 }
 console.log('local done',a);
}
module.exports={continueWork};
