const {common,sizes}=require('./harness.cjs'),ui=require('./edit.cjs')
common(async env=>{
const {shot,log,wait}=env, {editTime,scratch,swap,print}=ui(env)
const probe=process.env.PROBE
if(!probe)await shot('initial')
await editTime()
if(probe)await print('time')
await scratch()
if(probe)await print('scratch')
await swap()
if(!probe)await shot('edited')
await print('swap')
},{run:process.env.RUN||'v1',which:process.env.WHICH,dims:process.env.PROBE?[sizes[0]]:sizes,async:!process.env.PROBE})
