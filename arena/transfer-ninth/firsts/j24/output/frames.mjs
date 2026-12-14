import {session, sizes, api} from './harness.mjs'
await session(async open=>{
 const {page,context,go,shot,paste,id}=await open(sizes[2])
 await paste(api)
 await go('export-button')
 const measurements=await page.evaluate(()=>{
  const ctx=document.createElement('canvas').getContext('2d')
  return [15,16,20,30,100].map(size=>{
   ctx.font=size+'px "Source Code Pro"'
   return [size,Array.from('─│┌►M█').map(c=>{
    const m=ctx.measureText(c)
    return [c,m.width,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent,m.actualBoundingBoxLeft,m.actualBoundingBoxRight]
   })]
  })
 })
 console.log(JSON.stringify(measurements))
 const lines=api.split('\n')
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="204" height="233" viewBox="0 0 204 233"><rect width="204" height="233" fill="white"/><text style="font-size:15px;white-space:pre" fill="#2e3440">'+lines.map((line,i)=>'<tspan x="12" y="'+(27+i*19)+'">'+line+'</tspan>').join('')+'</text></svg>'
 const fields='<div class="fields"><span>character set<br><b>extended ▼</b></span><span>wrap<br><b style="color:#804175">none ▼</b></span></div>'
 await page.addStyleTag({content:`
 .fields,.actions,.info{display:flex;align-items:center;justify-content:space-between;font-size:14px;color:#39465b}
 .fields{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 .fields span{font-size:13px}
 .fields b{font-size:15px;color:#26676b;font-weight:500}
 .fields b,.actions i{display:inline-block;background:#dce3ee;padding:5px 6px;box-sizing:border-box;width:100%;font-style:normal}
 .actions strong,.info strong{background:#395b8a;color:white;padding:8px 10px;font-weight:500}
 .actions,.info{min-height:42px}
 .stage{background:#dce3ee;display:flex;justify-content:center;align-items:center;height:226px;box-sizing:border-box;overflow:hidden}
 .stage svg{display:block;height:calc(100% - 20px);width:auto;box-shadow:0 1px 3px #3332}
 .single{background:white;height:233px}
 .single svg{height:100%;box-shadow:none}
 `})
 const paint=async body=>id('export-dialog').evaluate((node,html)=>{node.style.display='block';node.innerHTML=html},body)
 await paint(fields+'<div class="actions"><span>text [copy] [preview]</span><span style="color:#31658b">[SVG ▲]</span></div><div class="stage">'+svg+'</div><div class="info"><span>204 × 233 px</span><strong>↓ download SVG</strong></div>')
 await shot('frame-a')
 await paint(fields+'<div class="actions"><span><b>SVG preview</b> [1:1]</span><span>204 × 233</span></div><div class="stage single">'+svg+'</div><div class="info"><span>[copy] [preview]</span><strong>↓ download SVG</strong></div>')
 await shot('frame-b')
 await context.close()
})
