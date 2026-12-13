const {launch,editor,snapshot}=require('../replay-support/editor.cjs')
const fs=require('node:fs')
const files=[
['a','<svg width="240" height="180" xmlns="http://www.w3.org/2000/svg"><g id="atlas"><title>Sky</title><g id="duo"><rect id="silk" x="12" y="13" width="30" height="21" fill="#127593"/><circle id="pin" cx="57" cy="24" r="10" fill="#247593"/></g><path id="heel" d="M88 11H132V35H88Z" fill="#d79140"/><rect id="lark" x="161" y="10" width="44" height="28" fill="#d63053"/><text id="score" x="20 46 67" y="65 70 64" font-size="18" fill="#166666">PAN</text><text id="lines" font-size="18" fill="#166666"><tspan x="108" y="67">FLOW</tspan><tspan x="97" y="91">WAVE</tspan></text><text id="east" x="17" y="115" font-size="18" fill="#b95516"><tspan>EGG</tspan><tspan x="24" dy="25">TALL</tspan></text><text id="blue" x="118" y="139" fill="#635544" font-size="18">TEA</text></g></svg>'],
['b','<svg width="210" height="145" xmlns="http://www.w3.org/2000/svg"><g id="port"><title>Port</title><ellipse id="orb" cx="79" cy="87" rx="37" ry="24" fill="#3975ee"/></g></svg>']]
for(let [n,svg] of files) fs.writeFileSync(n+'.svg',svg,{flag:'wx'})
;(async()=>{const browser=await launch()
try{
for(const size of [[320,480],[1440,900]]){
const errors=[]
const {page:p,open,act,settle}=await editor(browser,'../reviewed-v12/site',size,errors)
await open('a.svg','lark')
const shot=n=>p.screenshot({path:'scout'+size[0]+n+'.png'})
const controls=async()=>p.evaluate(()=>Array.from(document.querySelectorAll('[id],input,button')).filter(e=>e.getBoundingClientRect().height>0&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().left<innerWidth).filter(e=>e.tagName==='INPUT'||e.tagName==='BUTTON'||e.title||e.tagName.startsWith('SE-')||e.id.match(/tool|swatch|named|color|undo|redo|palette|text|attrib/)).map(e=>[e.nodeName,e.id,e.title,(e.textContent||'').trim().slice(0,28)].filter(Boolean).join(':')).join(' '))
console.log(size,JSON.stringify(await snapshot(p)),errors)
await shot('open')
await act('#svgcontent #lark');await settle();await shot('rect');console.log(await controls())
await act('#svgcontent #blue');await settle();await shot('text');console.log((await controls()).split(' ').filter(x=>/text|font|input/i.test(x)))
await p.context().close()
}
}finally{await browser.close()}})()
