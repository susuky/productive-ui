actions.finish=async()=>{let alias=u.alias;while(ix<12&&u.alias===alias){const a=actions[alias](u);for(let n=u.obs.steps.length+1;n<=4;n++)await a.step(n);await next()}};await actions.finish()
