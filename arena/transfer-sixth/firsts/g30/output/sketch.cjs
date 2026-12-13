require('./runner.cjs')(async({open,fs})=>{
const svg=fs.readFileSync('output/before.svg','utf8')
for(const [active,id] of [['east',2],['west',3]]) for(const type of ['flat','trace']){
const name=type+'-'+active
const markup='<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;font:14px Arial;color:#1b253b}header{background:#151e34;color:white;font-weight:600;padding:16px}.graph>polygon{fill:none}svg{width:100%;height:190px;background:#f7f8fb}article{padding:14px}h2{margin:0}small{display:block;color:#58647d;font:13px monospace}p{padding:10px;border:1px solid #c5cede;border-radius:7px;height:60px}#node'+id+' path{fill:#274ecc;stroke:#274ecc}#node'+id+' text{fill:white}.trace #edge'+(id-1)+' *{stroke:#007970}.trace #edge'+(id+1)+' *{stroke:#b04914}div{display:flex;justify-content:space-between}footer{margin:16px 0}b{display:block}span{display:block;color:#00756b}span+span{color:#b04914}</style><body class="'+type+'"><header>Diagram  DOT 　　　　　 Share</header>'+svg+'<article><h2>Check <small>check_'+active+'</small></h2><footer>'+(type==='flat'?'Incoming  Intake<br>Outgoing  Records':'<div><span>↘ Incoming<b>Intake</b></span><span>↗ Outgoing<b>Records</b></span></div>')+'</footer><p>'+(id===2?'Audit input order.':'Ask west desk for records.')+'</p></article>'
fs.writeFileSync('output/'+name+'.html',markup)
const p=await open(320,'/output/'+name+'.html')
await p.screenshot({path:'output/'+name+'.png'})
}
})
