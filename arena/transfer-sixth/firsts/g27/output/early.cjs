const fs=require('fs'),run=require('./runner.cjs')
eval(fs.readFileSync('./site/viz-global.js','utf8')+'; global.myViz=exports')
myViz.instance().then(async viz=>{
let input=fs.readFileSync('input/dependencies.dot','utf8'),{svg,json0}=viz.renderFormats(input,['svg','json0']).output
console.log(json0,svg)
let common='<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;font:14px Arial;color:#242843;background:#f7f8fb}main{padding:12px;background:white;border-top:1px solid #c6cbdf}div{display:flex;gap:10px}section{flex:1;font-size:13px;color:#135d56}section+section{color:#935119}b{font-size:19px}svg{display:block;width:96%;height:212px;margin:auto}#node4 path{fill:#4639bc}#node4 text{fill:#fff}code{font-size:12px}p{background:#edf2f5;font-size:14px;padding:5px;border-radius:4px}textarea{width:100%;height:57px;border:1px solid #c6cbdf;border-radius:6px;padding:8px;font:14px Arial}</style>'
let note='<label>Review note<textarea>Compare both checks before release.\nAsk QA for a sample.</textarea></label>'
let title='<b>Records</b> <code>records</code>'
for(let i=0;i<2;i++)fs.writeFileSync('output/sketch'+i+'.html',common+svg+'<main>'+title+(i===0?'<hr><div><section>↘ Incoming (2)<p>Check <code>check_east</code></p><p>Check <code>check_west</code></p></section><section>↗ Outgoing (1)<p>Publish <code>publish</code></p></section></div>':'<p>Incoming · Check, Check</p><p>Outgoing · Publish</p>')+note+'</main>')
await run(async({page,base})=>{for(let i=0;i<2;i++)await (await page(320,base+'sketch'+i+'.html')).screenshot({path:'output/sketch'+i+'.png'})},'output')
})
