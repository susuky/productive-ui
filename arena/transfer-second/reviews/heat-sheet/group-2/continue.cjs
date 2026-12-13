const {serve,fs,path,qs,dims,ui,write,shot,settle}=require('./common.cjs'),{use,dialog,button,enterTime,withdraw,change}=require('./actions.cjs');
const files=async pg=>{if(!await dialog(pg).isVisible())await use(pg,/^Meet file/i)};
const dl=async(pg,type,f)=>{await files(pg);const [download]=await Promise.all([pg.waitForEvent('download',{timeout:3200}),use(pg,type==='json'?/^Export meet/:/^Export CSV/)]);await download.saveAs(path(f));return download.suggestedFilename()};
const load=async(pg,f)=>{await files(pg);let [chooser]=await Promise.all([pg.waitForEvent('filechooser',{timeout:2800}),use(pg,/^Import meet/)]);await chooser.setFiles(f);await settle(pg)};
async function resume(open,q,folder){
 const prefix=folder+'/'+q,steps={};let pg=await open(q,dims[0]);let ctx=pg.context();let step='start';
 async function log(s,screenshot=false){steps[s]=await ui(pg);write(prefix+'.json',steps);if(screenshot)await shot(pg,prefix+'-'+s+'.png')}
 try{step='edit';await enterTime(pg,q);await withdraw(pg,q);await change(pg,q);await settle(pg);await log(step);step='reopened';await pg.close();pg=await open(q,dims[0],ctx);await log(step,true);step='json';steps.exportName=await dl(pg,step,prefix+'-meet.json');step='csv';steps.csvName=await dl(pg,step,prefix+'.csv');await log('downloaded');
 if(await dialog(pg).isVisible())await use(pg,'Close');step='print';await use(pg,/^Print/);await log(step);await pg.pdf({path:path(prefix+'.pdf'),preferCSSPageSize:true,format:'A4',printBackground:true});
 step='transferred';await ctx.close();pg=await open(q,dims[0]);ctx=pg.context();await log('clean');await load(pg,path(prefix+'-meet.json'));await log('imported',true);
 if(await dialog(pg).isVisible()){let ok=dialog(pg).getByRole('button',{name:/^(Import$|Confirm|Yes|Open|Replace)/i});if(await ok.count()===1)await use(pg,ok)}
 await log(step,true);console.log(q,steps[step].split('\n').filter(l=>l.includes('dialog')||l.includes('31.95')||l.includes('Undo')||l.includes('alert')).slice(-5));step='undo';await use(pg,button(pg,/^Undo/).first());await log(step,true);
 }catch(e){console.log(q,step,e.message.slice(0,280));steps.failure={step,error:e.message};await log('at-failure',true)}
 finally{await ctx.close()}
}
if(require.main===module){let folder=process.argv[2]||'continue';fs.mkdirSync(path(folder),{recursive:true});serve(async open=>{for(let q of qs){if(process.argv[3]&&!process.argv[3].includes(q))continue;await resume(open,q,folder)}})}
module.exports={files,dl,load}
