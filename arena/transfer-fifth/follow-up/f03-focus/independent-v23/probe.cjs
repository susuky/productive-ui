const e=require('../replay-support/editor.cjs');
(async()=>{let b=await e.launch();try{await Promise.all([e.screens[0],e.screens[2]].map(async size=>{
let {page:p,open,act,settle}=await e.editor(b,'../reviewed-v23/site',size)
await open('Atoll 77.svg','ice')
await act('#svgcontent #ice');await settle()
await p.screenshot({path:'shots/init'+size[0]+'.png'})
console.log(size[0],await p.evaluate(()=>[innerWidth,innerHeight,document.querySelector('#svgcontent').outerHTML.slice(0,220),document.querySelector('#svgcontent #ice').outerHTML,document.querySelector('#svgcontent #shore').outerHTML]))
if(size[0]===1440)console.log(await p.evaluate(()=>[...document.querySelectorAll('[id]')].filter(d=>d.offsetWidth>0&&!d.id.startsWith('svg_')).map(d=>d.id).join(' ')))
}))}finally{await b.close()}})()
