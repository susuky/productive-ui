const {suite,screen,A}=require('./lib.cjs')
suite((b,s)=>screen(b,s,async u=>{
 const {p,act,open,shot,snap,emit,settle}=u;await open(A,'plate');await act('#tool_layerView');await settle();await shot('tool');await snap('tool');await act('se-text#sidepanel_handle');await settle();await shot('side');emit('panel',{elements:await p.evaluate(()=>{let a=[];function log(d){for(let x of d.querySelectorAll('*')){if(x.shadowRoot)log(x.shadowRoot);let r=x.getBoundingClientRect();if(r.width&&(x.id?.toLowerCase().includes('layer')||x.innerText==='Helios'||x.innerText==='Altar'||x.getAttribute('title')?.toLowerCase().includes('layer')))a.push([x.tagName,x.id,x.className,x.innerText?.slice(0,60),x.getAttribute('title')])}}log(document);return a})})
},'layers'))
