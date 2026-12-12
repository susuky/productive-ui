const {start,buttons,save}=require('./common.cjs');
start(async({open,entries})=>{for(const {alias,entry} of entries)for(const wh of [[1440,900],[320,480]]){const p=await open(entry,wh);console.log(alias,wh,(await buttons(p)).join(' | '));await p.context().close()}}).catch(e=>{console.error(e);process.exitCode=1})
