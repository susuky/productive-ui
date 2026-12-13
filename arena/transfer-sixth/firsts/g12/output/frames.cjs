require('./serve.cjs')(async(make,url)=>{
const page=await make(320,480);await page.goto(url+'?raw='+encodeURIComponent(require('fs').readFileSync('input/dependencies.dot','utf8')))
await page.waitForSelector('g.node')
await page.evaluate(async()=>{
const meta=document.head.appendChild(document.createElement("meta"));meta.name="viewport";meta.content="width=device-width, initial-scale=1";
const svg=(await Viz.instance()).renderSVGElement(GraphvizOnline.editor.getValue())
document.body.innerHTML='<header>Diagram 　 DOT　　  dot ⌄　　Save</header><section></section><footer><b>Check</b>　<code>check_east</code><div><p>↘ Incoming<br><strong>Intake</strong></p><p>↗ Outgoing<br><strong>Records</strong></p></div>Note<textarea>Need a second approval\nfor the east region.</textarea></footer>'
document.head.appendChild(document.createElement('style')).textContent='body{color:#19233d;font:14px Arial;display:grid;grid-template-rows:46px 1fr auto;height:100dvh}header,footer{padding:14px}section{display:grid;place-items:center;background:#f7f8fb}svg{width:96%;height:auto}#node2 path{fill:#334cca;stroke:#2529b6}#node2 text{fill:white}#edge1 :is(path,polygon){stroke:#036c61;stroke-width:2}#edge3 :is(path,polygon){stroke:#334cca;stroke-width:2}b{font-size:20px}div{display:flex}p{flex:1;color:#445475}strong{display:block;padding:9px;border:1px solid #bac6d3;border-radius:6px;color:#21356b;margin:6px 4px 0 0}textarea{display:block;width:100%;box-sizing:border-box;border:1px solid #bac6d3;padding:8px;margin-top:4px;height:68px;font:16px Arial}'
document.querySelector('section').append(svg)
})
await page.screenshot({path:'output/draft-a.png'})
await page.addStyleTag({content:'div{display:block}p{margin:10px 0;display:flex;align-items:center;gap:20px}p br{display:none}strong{margin:0;flex:auto}'})
await page.evaluate(()=>{for(const [id,y,label] of [['#node2',-98,'check_east'],['#node3',18,'check_west']]){let el=document.querySelector(id+' text');let t=el.cloneNode();t.setAttribute('y',y);t.textContent=label;t.style="fill:#425276;font-family:monospace;font-size:13px;";el.after(t)}document.querySelector('svg').setAttribute("viewBox","0 -19 344 136")})
await page.screenshot({path:'output/draft-b.png'})
},'input/product')
