const {fs,boot,sizes,snap,aliases,wait}=require('./common.cjs');
boot(async open=>{for(let s of [sizes[0],sizes[4]]){let {id,ctx,photo,p,act,role}=await open('Q12',s);await act(role('button','Review review_design'));await wait(450);await photo('discovery/'+id+'-select');console.log(id,(await snap(p)).split('region "Graph notes"').pop());await ctx.close()}})
