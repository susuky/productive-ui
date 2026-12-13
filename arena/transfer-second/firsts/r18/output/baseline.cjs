const fs=require('fs');require('./walk.cjs')(async (b,u)=>{
const p=await b.newPage({viewport:{width:1280,height:740}}); p.setDefaultTimeout(5000)
p.on('pageerror',x=>console.error(x.message));await p.goto(u+'?raw='+encodeURIComponent(fs.readFileSync('input/exhibit.dot','utf8')));await p.waitForSelector('g.node')
console.log(await p.evaluate(async()=>{let v=await Viz.instance(),dot=GraphvizOnline.editor.getValue(),json=JSON.parse(v.renderString(dot,{format:'json'}));return {api:Object.getOwnPropertyNames(Object.getPrototypeOf(v)),nodes:json.objects.map(({_gvid,name,label,nodes})=>({_gvid,name,label,nodes})),edge:json.edges[1],svg:document.querySelector('g.node').outerHTML,rect:document.querySelector('g.node').getBoundingClientRect().toJSON(),graph:json.name}}))
await p.screenshot({path:'output/original.png'});await p.locator('#toggle-btn').click();await p.locator('#format select').selectOption('json');await p.waitForSelector('#text');console.log('JSON',await p.locator('#text').innerText().then(s=>s.slice(0,75)));await p.locator('#format select').selectOption('svg');await p.waitForSelector('g.node');console.log('SVG ready',await p.locator('#download').getAttribute('download'))
})
