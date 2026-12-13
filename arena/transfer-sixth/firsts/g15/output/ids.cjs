require('./browser.cjs')(async({open,url,example})=>{
const p=await open(1440,900,url+'?raw='+encodeURIComponent(example));
const data=await p.evaluate(async(graphs)=>{
let v=await Viz.instance();let result=[];
for(let g of graphs){
 let j=JSON.parse(v.render(g,{format:'json'}).output)
 let d=JSON.parse(v.render(g,{format:'dot_json'}).output)
 let svg=v.renderSVGElement(g)
 result.push({json:[j._subgraph_cnt,j.objects.map(({_gvid,id,name,label})=>[_gvid,name,id,label]),j.edges.map(({_gvid,id,tail,head})=>[_gvid,id,tail,head])],dot_json:d,svg:[...svg.querySelectorAll('.node, .edge')].map(n=>[n.id,n.querySelector('title').textContent])});
}
return result
},[example,'digraph G { subgraph cluster_a { "a->b" -> "b:c"[id="abc"]; "a->b" [id="hello"]; "a->b" -> "d":e; "b:c" -> "d":w;} "d" -> "a->b"; }'])
console.log(JSON.stringify(data,null,1))
})
