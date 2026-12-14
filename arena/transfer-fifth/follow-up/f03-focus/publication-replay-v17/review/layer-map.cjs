const {run,screens}=require('./h.cjs')
run('map',async({fresh,w,log})=>{const e=await fresh();const {p,click,shot}=e
for (const sel of ['#palette','#tools_rect','#sidepanel_handle'])console.log(sel,await p.locator(sel).first().evaluate(e=>e.shadowRoot?.innerHTML?.replace(/<style[^>]*>[\s\S]*?<\/style>/g,'').slice(0,1100)))
await click('se-text#sidepanel_handle');await click('#layer_new');await shot('layerdlg')
console.log((await p.locator('input:visible,button:visible').evaluateAll(els=>els.map(e=>[e.id,e.getRootNode().host?.id,e.title,e.value,e.textContent?.slice(0,18)]))).filter(x=>x[0]!=='inner'))
console.log(await p.locator('#layerlist').evaluate(e=>e.outerHTML.slice(0,1000)))},[screens[2]])
