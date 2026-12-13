require('./runner.cjs')(async({load,sizes})=>{
for(const size of sizes){
 const {p,context,act,snap}=await load(size);
 console.log(await p.evaluate(()=>{
   const rect=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return [sel,r.x,r.y,r.width,r.height]};
   return ['#surface','#surface svg','.svg-pan-zoom_viewport','[data-id=publish] path','[data-id=intake] path','nav','nav [data-view=diagram]','nav [data-view=dot]','#note'].map(rect).concat([svgPanZoom(document.querySelector('#surface svg')).getSizes()])
 }));
 await snap('overview');
 await act('#share');await snap('share');await act('#share-panel [data-close]');
 await act('#open');await snap('open');await act('#open-panel [data-close]');
 await act('nav [data-view=dot]');await act('#search');await snap('find');
 await context.close();
}
})
