const {serve,fs,path,qs,dims,ui,write,shot,settle}=require('./common.cjs'),{use,dialog,button,enterTime,withdraw,change}=require('./actions.cjs'),{load}=require('./continue.cjs');
async function transfer(open,q,folder){
 const prefix=folder+'/'+q,steps={},pg=await open(q,dims[0]);let step='start';
 async function log(s,screen=false){steps[s]=await ui(pg);write(prefix+'.json',steps);if(screen)await shot(pg,prefix+'-'+s+'.png')}
 try{await log('clean');await load(pg,path('continue/'+q+'-meet.json'));await log('imported');step='transferred';await use(pg,'Import meet');await log(step,true);step='undo';await use(pg,button(pg,/^Undo/).first());await log(step,true);
 for(let stage of ['transferred','undo'])console.log(q,stage,steps[stage].split('\n').filter(l=>l.includes('dialog')||l.includes('31.95')||l.includes('Mila Wong')&&l.includes('button')).slice(0,4))
 }catch(e){console.log(q,step,e.message.slice(0,280));steps.failure={step,error:e.message};await log('at-failure',true)}
 finally{await pg.context().close()}
}
if(require.main===module){let folder=process.argv[2]||'transfer';fs.mkdirSync(path(folder),{recursive:true});serve(async open=>{for(let q of qs){await transfer(open,q,folder)}})}
