const {boot,sizes}=require('./common.cjs'),{edit}=require('./visuals.cjs'),work=require('./work.cjs');
const dir=process.argv[2]||'q32-repeat';
boot(async open=>{let x=await open('Q32',sizes[0]);await edit(x);await work(x,open,'first')})
