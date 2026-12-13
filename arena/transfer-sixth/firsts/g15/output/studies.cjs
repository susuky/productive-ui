require('./browser.cjs')(async({open,url,example})=>{
const p=await open(320,480,url+'?raw='+encodeURIComponent(example));
console.log(await p.locator('g.graph').first().evaluate(g=>g.outerHTML.slice(0,4000)))
await p.evaluate(()=>{document.head.insertAdjacentHTML('beforeend','<meta name="viewport" content="width=device-width, initial-scale=1">')});
const actual=await p.locator('g.graph').first().evaluate(g=>g.outerHTML);
for(const type of [1,2])for(const item of ['records','check_west']){
await p.evaluate(({type,item,actual})=>{
 let west=item==='check_west', incoming=west?['intake']:['check_east','check_west'],outgoing=west?['records']:['publish'];
 document.body.innerHTML='<main style="color:#14304c;background:#f6f8fc;font:14px Arial;height:100vh"><nav style="padding:15px;background:#162639;color:white">Graphviz　 Diagram　 DOT　 ↗</nav><svg width="320" height="'+(type===1?'200':'158')+'" viewBox="0 0 345 100">'+actual+'</svg><div style="background:white;border-top:1px solid #ccc;padding:14px"><strong style="font-size:19px">'+(west?'Check':'Records')+'</strong>　<code>'+item+'</code><div style="display:flex;gap:14px;margin:18px 0;flex-direction:'+(type===1?'row':'column')+'"><div style="flex:1;color:#244acc">Incoming ↓<p>'+incoming.join('<br>')+'</p></div><div style="flex:1;color:#126953">Outgoing ↑<p>'+outgoing+'</p></div></div><textarea>Review notes</textarea></div></main>';
 document.querySelectorAll('g.node').forEach(n=>{let id=n.querySelector('title').textContent;n.querySelector('path').style.fill=id===item?'#1740bb':incoming.includes(id)?'#acc3ff':outgoing.includes(id)?'#99e7cd':'white';n.querySelector('text').style.fill=id===item?'white':'#111';if(type===2&&id.startsWith('check'))n.querySelector('text').textContent=id.split('_')[1]})
}, {type,item,actual});
await p.screenshot({path:'output/study'+type+item+'.png'})
}
})
