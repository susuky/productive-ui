const actions = require('./actions.cjs')
require('./host.cjs')(async start=>{
 const {p,click,shot,nativeOpen,key,wait}=await actions(start,1440)
 for(const k of ['Tab','ArrowDown','ArrowDown','ArrowRight']){await key(k); console.log(k,await p.evaluate(()=>[document.activeElement.id,document.activeElement.tagName,document.activeElement.className,document.activeElement.innerText.slice(0,40)]))}
 await shot('keys');
})
