const {launch,fs,path,screens}=require('./harness.cjs')
const {pathToFileURL}=require('node:url')
;(async()=>{let b=await launch()
try{
let records=JSON.parse(fs.readFileSync('readback/svg.json')),origin=path.resolve('readback/native');fs.mkdirSync(origin,{recursive:true})
await Promise.all(screens.map(async ([w,h])=>{
let ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:w<600,isMobile:w<600,deviceScaleFactor:1}),p=await ctx.newPage(),logs=[]
p.setDefaultTimeout(4500)
for(let r of records.filter(r=>!r.failure&&(/inputs\/(original|current)\.svg$/.test(r.path)||r.path.split('/')[2]==w&&/\/(moved-|color-|direct-|ids2|nativeId|palette|ime-|type-|draw2|layers|cancel2|repeat|fresh|radius2|units2|base-)/.test(r.path)))){
let file=path.resolve(r.path),name=r.path.replaceAll('/','-').replace('.svg','.png')
try{await p.goto(pathToFileURL(file).href)
let item=await p.evaluate(()=>{let body=document.querySelector("svg"),el=id=>document.getElementById(id),style=id=>{let e=el(id);if(!e)return;let s=getComputedStyle(e);return [s.fill,s.stroke]},g=(id)=>{let e=el(id);if(!e)return;return Array.from({length:e.getNumberOfChars()},(_,i)=>{let p=e.getStartPositionOfChar(i).matrixTransform(e.getScreenCTM());return [p.x,p.y]})}
let j=el('jetty'),b=j?.getBoundingClientRect()
return {size:[body.width.baseVal.value,body.height.baseVal.value],glyphs:g('beads'),coast:g('coast'),orchid:g('orchid'),paint:Object.fromEntries(['brass','lamp','pool','mist','tide','plume'].map(id=>[id,style(id)])),jetty:b?[b.x,b.y,b.width,b.height,j.rx.baseVal.value,j.ry.baseVal.value]:null}})
logs.push({path:r.path,...item});if(/editY|swatched|glyphs|redone|created|original|current|resumed/.test(name)){await p.screenshot({path:path.join(origin,w+'-'+name),clip:{x:0,y:0,width:Math.min(r.css[0],w),height:Math.min(r.css[1],h)}})}
}catch(e){logs.push({path:r.path,stop:e.message.slice(0,240)})}}
fs.writeFileSync(path.join(origin,w+'.json'),JSON.stringify(logs));console.log(w,logs.length,logs.filter(r=>r.stop).length);await ctx.close()
}))
}finally{await b.close()}})()