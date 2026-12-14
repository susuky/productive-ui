const {run,e}=require('./run.cjs')
run('phone',async a=>{await a.open();const log=async n=>{let s=await a.state(n,'foam');console.log(n,s.active,s.sel,s.text,await a.p.evaluate(()=>{const t=document.querySelector('#text'),u=document.querySelector('#tools_top');return [t.offsetWidth,t.getBoundingClientRect().x,t.getBoundingClientRect().y,u.scrollLeft,u.scrollWidth]}))};await a.pick('foam');await log('single')
for(let i=0;i<4;i++){await a.drag(287,18,123,18);await log('scroll-'+i)}
await a.shot('slid')
await a.pick('foam');await log('tap');await a.ui('#tool_text');await a.pick('foam');await log('tool')
await a.shot('tool')
await a.keys('End');await a.type('73');await log('typing')
},[e.screens[2]])
