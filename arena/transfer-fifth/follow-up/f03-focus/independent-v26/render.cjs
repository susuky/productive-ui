const {launch}=require('../replay-support/editor.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const files=JSON.parse(fs.readFileSync('render-list.json','utf8')),results=[]
;(async()=>{const b=await launch()
try{const c=await b.newContext({viewport:{width:250,height:186}});let p=await c.newPage()
for(let file of files){
 await p.goto(pathToFileURL(file).href)
 const data=await p.evaluate(()=>({
  root:document.documentElement.localName,errors:document.querySelector('parsererror')?.textContent,
  shapes:[...document.querySelectorAll('rect,circle,path,text,tspan,line')].map(n=>{let bb=n.getBBox(),css=getComputedStyle(n);return {id:n.id,box:[bb.x,bb.y,bb.width,bb.height],fill:css.fill,stroke:css.stroke,text:n.textContent,rx:css.rx,ry:css.ry}})}))
 await p.screenshot({path:file+'.png'});results.push({file,...data})
}
await c.close();fs.writeFileSync('rendered.json',JSON.stringify(results,null,1));console.log('獨立瀏覽器渲染',results.length,results.filter(r=>r.errors||r.root!=='svg').map(r=>r.file))}finally{await b.close()}})()