const {fs,path,root,load,products,sizes,input,settle,snapshot,open,run,save}=require('./common.cjs')
const {ui}=require('./actions.cjs')
run(async b=>{for(const v of products){for(const size of [sizes[0],sizes[4]]){const p=await open(b,v,size);const u=ui(p,v)
try{await u.recipes();await u.act(v.alias==='V35'&&size[0]===320?/^加入備餐$/:/^加入.*香菇雞/);await settle(p);if(v.alias==='V35'&&size[0]===320){console.log(await u.read());await u.act(/^食譜庫$/);await settle(p)}}catch(e){console.log(String(e))}
console.log(v.alias,size,await u.read());await p.context().close()}}})
