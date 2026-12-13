const {serve,qs,dims,ui,write,shot}=require('./common.cjs'),{use}=require('./actions.cjs');
serve(async open=>{for(const q of qs){const pg=await open(q,dims[0]);let before=await ui(pg);await use(pg,/^Meet file/i);let after=await ui(pg);write(q+'-files.txt',after);console.log(q,after.split('\n').filter(x=>!before.includes(x)).join('\n'));await shot(pg,q+'-files.png');await pg.context().close()}})
