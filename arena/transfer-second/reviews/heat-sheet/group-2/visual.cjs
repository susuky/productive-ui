const {serve,qs,dims,ui,write,shot,path,fs}=require('./common.cjs'),{enterTime,withdraw,change}=require('./actions.cjs');
const folder=process.argv[2]||'visual';fs.mkdirSync(path(folder),{recursive:true});
const begin=async(open,q,d)=>{let pg=await open(q,d);let file=folder+'/'+q+'-'+d.join('x'),story={},step='initial';let record=async stage=>{story[stage]=await ui(pg);write(file+'.json',story)};
try{await shot(pg,file+'-initial.png');await record(step);step='time';await enterTime(pg,q);await record(step);step='scratch';await withdraw(pg,q);await record(step);step='swap';await change(pg,q);await shot(pg,file+'-edited.png');await record(step);console.log(file,story.swap.split('\n').filter(x=>x.includes('00:31.95')||x.includes('dialog')||x.match(/scratch(ed)? .*Ethan|Ethan .*Scratched/i)).slice(0,4))}
catch(e){console.log(file,step,e.message.slice(0,220));story.failure={step,error:e.message};await record('at-failure');await shot(pg,file+'-failure.png')}finally{await pg.context().close()}}
serve(async open=>{for(const q of qs){if(process.argv[4]&&!process.argv[4].includes(q))continue;await Promise.all(dims.slice(0,Number(process.argv[3])||5).map(d=>begin(open,q,d)))}})
