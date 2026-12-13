const {fs,products,sizes,run,open,snap}=require('./harness.cjs')
run(async b=>{fs.mkdirSync('preview',{recursive:true});for(let a of products){for(let s of [sizes[0],sizes[4]]){let {p,c}=await open(b,a,s);await snap(p,'preview/'+a+'-'+s[0]);await c.close()}}})
