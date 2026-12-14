const {run}=require('./lab.cjs')
run(async(go,w)=>{for(let id of ['plain','root','off'])await go('keybreak-'+id,async h=>{let {open,hit,k,log,shot}=h;await open();await hit(id,4);await k.press('ArrowRight');await hit(id,4);await log('retap');await k.press('ArrowRight');await log('right');await shot('retap')})})
