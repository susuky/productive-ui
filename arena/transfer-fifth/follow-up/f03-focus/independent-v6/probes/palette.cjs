const api=require('../../replay-support/editor.cjs');
(async()=>{
 const browser=await api.launch()
 try {
 const e=await api.editor(browser,'../app/dist/editor',[390,640])
 const p=e.page
 await e.open('coast.svg','dawn')
 await e.act('#tool_undo');await e.settle();console.log('undo', await api.snapshot(p))
 await e.act('#tool_redo');await e.settle();console.log('redo', await api.snapshot(p))
 await e.shape('reef');
 for(let i=0;i<22;i++){await p.keyboard.press('Tab');await e.settle();let a=await p.evaluate(()=>[document.activeElement.id,document.activeElement.value]);console.log('tab',i+1,a, await api.selection(p));if(a[0]==='elem_id')break}
 console.log(await p.evaluate(()=>document.querySelector('#elem_id').shadowRoot?.innerHTML.slice(-1000)))
 await p.screenshot({path:'probes/id.png'})
 await e.shape('dawn')
 await e.shape('reef',true)
 console.log('multi',await api.selection(p))
 await e.act('#palette-toggle');await e.settle()
 await p.screenshot({path:'probes/palette.png'})
 console.log(await p.evaluate(()=>Array.from(document.querySelectorAll('button,[id]')).filter(x=>x.getBoundingClientRect().height>0&&x.id!=='').map(x=>x.id+' '+(x.textContent?.trim()||'').slice(0,48)).filter(x=>/palet|library|named|swatch|colou?r/.test(x))))
 console.log(await p.evaluate(()=>Array.from(document.querySelectorAll('button')).filter(x=>x.getBoundingClientRect().width>0).map(x=>x.outerHTML.slice(0,180)).slice(0,45)))
 }finally{await browser.close()}
})()
