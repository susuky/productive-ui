const {fs,boot,sizes,snap,aliases}=require('./common.cjs');
fs.mkdirSync('discovery',{recursive:true});
boot(async open=>{for(let alias of aliases){
 for(let s of [sizes[0],sizes[4]]){let {id,ctx,photo,p}=await open(alias,s);
 await photo('discovery/'+id);
 console.log(id,(await snap(p)).replace(/(\n *- generic[^\n]*)+/g,'').slice(0,2300));await ctx.close()}}})
