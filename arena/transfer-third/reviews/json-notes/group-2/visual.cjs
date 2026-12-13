const {run,open,write,entries,dims,screen}=require('./common.cjs');
const {visualSteps,summary}=require('./ui.cjs');
run(async b=>{for(const {alias} of entries)for(const batch of [dims.slice(0,2),dims.slice(2)])await Promise.all(batch.map(async v=>{
 const prefix=alias+'-'+v.join('x');if(process.argv[2]&&!new RegExp(process.argv[2]).test(prefix))return;
 const o=await open(b,alias,v);
 try{await visualSteps(o,process.env.STAGE||'visual')}catch(e){console.log('EXC',prefix,e.message.split('\n')[0]);await screen(o,(o.stage||'visual')+'/'+o.prefix+'-fail');write(o.stage+'/'+o.prefix+'-fail.json',{error:e.message.split('\n')[0],stack:e.stack.split('\n').filter(v=>v.includes(' at ')),step:await summary(o),adaptations:o.adaptations||[]})}finally{await o.ctx.close()}
}));});
