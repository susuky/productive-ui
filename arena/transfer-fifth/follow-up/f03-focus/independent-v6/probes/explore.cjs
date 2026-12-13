const api=require('../../replay-support/editor.cjs');
(async()=>{
 const browser=await api.launch()
 try {
 const e=await api.editor(browser,'../app/dist/editor',[320,480])
 const p=e.page
 await e.open('../independent-v5/bay.svg','teak')
 await e.shape('teak')
 await p.screenshot({path:'probes/teak.png'})
 console.log(await api.snapshot(p))
 const fields=()=>p.evaluate(()=>{let a=document.activeElement, y=[];while(a){y.push([a.id,a.localName,a.value]);a=a.shadowRoot?.activeElement}return y})
 console.log(await p.evaluate(()=>Array.from(document.querySelectorAll('[id]'),el=>{let b=el.getBoundingClientRect();return (b.width&&b.height&&b.height<100&&getComputedStyle(el).visibility!=='hidden'&& (b.top<60 || b.x<42 || el.id.match(/palette|undo|redo|swatch|input|text|pencil|tool_rect/)))?[el.id,Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),el.scrollWidth, el.getAttribute('title')||'',el.tabIndex].join(' '):null}).filter(Boolean).join('\n')))
 for(let i=0;i<12;i++){await p.keyboard.press('Tab');await e.settle();console.log(i+1,await fields(),await api.selection(p))}
 }finally{await browser.close()}
})()
