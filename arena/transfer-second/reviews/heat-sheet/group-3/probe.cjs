const {suite,open,snap,aliases,sizes}=require('./base.cjs');
suite(async(b,url)=>{for(const a of aliases){for(let i of [0,4]){let p=await open(b,url,a,sizes[i]);await snap(p,'probe/'+a+'-'+i);await p.context().close()}}})
