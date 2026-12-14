const {launch,screens,fs,path,SITE,state}=require('./harness.cjs')
const http=require('node:http')
const base=path.resolve(SITE),types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff':'font/woff','.woff2':'font/woff2','.gif':'image/gif','.ico':'image/x-icon'}
let server=http.createServer((req,res)=>{let file=path.resolve(base,'.'+decodeURIComponent(new URL(req.url,'http://localhost/').pathname))
if(!file.startsWith(base+'/')||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(req.url==='/favicon.ico'?204:404);res.end();return}
res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file))})
const output=process.env.OUT||'readback/reopened'
let data=JSON.parse(fs.readFileSync('readback/svg.json')).filter(r=>!r.path.startsWith('continuations/')&&!r.failure)
const log=(name,item)=>fs.appendFileSync(output+'.jsonl',JSON.stringify(item)+'\n')
const target=(row,w)=>output+'/'+row.path.replace(/\.svg$/,row.path.startsWith('inputs/')?'-'+w+'.json':'.json')
const num=(v,attr)=>{if(v===undefined)return 0;let a=(''+v).match(/^([+-.\d]+)([a-z%]*)$/);if(!a)return NaN;return Number(a[1])*({'':1,px:1,mm:96/25.4,cm:96/2.54,in:96,pt:96/72,pc:16,'%':(['height','y'].includes(attr)?304:218)/100}[a[2]])}
const read=async(b,port,r,size)=>{let [width,height]=size,mob=width<600,context=await b.newContext({viewport:{width,height},isMobile:mob,hasTouch:mob,deviceScaleFactor:1,acceptDownloads:true,locale:'en-US'}),p=await context.newPage(),file=target(r,width),out={path:r.path,size,issues:[],errors:[]},prob=out.issues;fs.mkdirSync(path.dirname(file),{recursive:true})
p.on("pageerror",e=>out.errors.push(e.message));p.on("console",m=>{if(m.type()==='error')out.errors.push(m.text())});p.setDefaultTimeout(5900)
let act=async selector=>mob?p.locator(selector).tap():p.locator(selector).click(),key=k=>p.keyboard.press(k),tap=async(x,y)=>mob?p.touchscreen.tap(x,y):p.mouse.click(x,y)
try{
await p.goto('http://127.0.0.1:'+port+'/index.html');await p.waitForFunction(()=>window.svgEditor?.isReady)
if(await p.locator('#storage_ok').isVisible())await act('#storage_ok')
const inventory=r.elements.filter(e=>e.attrs.id&&e.tag!=='g')
let first=inventory[0],locator=(id)=>'#svgcontent #'+id
await act('#main_button');let select=p.waitForEvent('filechooser').catch(()=>null);await act('#tool_open');let picked=await select;await picked.setFiles(path.resolve(r.path));await p.locator(locator(first.attrs.id)).waitFor({state:'attached'})
let s=await p.evaluate(state);out.open={screen:s.screen,size:s.size,name:s.name,layers:s.layers,history:s.history};out.shapes={}
if(JSON.stringify(size)!==JSON.stringify(s.screen))prob.push("viewport")
if(s.name!==path.basename(r.path))prob.push('name')
if(JSON.stringify(r.layers)!==JSON.stringify(s.layers.map(a=>a[0])))prob.push('layers')
if(r.css.some((n,i)=>Math.abs(n-num(s.size[i]))>0.01))prob.push('dimensions')
for(let e of inventory){
let id=e.attrs.id,y=s.objects[id]
if(!y){prob.push('missing-'+id);continue}
let {bounds,paint,content}=y;out.shapes[id]={bounds,paint,content,attrs:{}}
for(let a of ['x','y','width','height','rx','ry','cx','cy','class','dy','transform','fill','stroke']){
if(e.attrs[a]===undefined)continue
let actual=y[a],expected=e.attrs[a];out.shapes[id].attrs[a]=actual
if(expected===actual)continue
if(typeof actual==='string'&&(actual.toLowerCase()===expected.toLowerCase()||actual.replace(/[\s,]/g,'')===expected.replace(/[\s,]/g,'')))continue
if(Math.abs(num(expected,a)-num(actual,a))<=0.011)continue
prob.push([id,a,expected,actual])}
if(e.content!==undefined&&content!==e.content)prob.push([id,'content',e.content,content])
}
let k=r.path.split('/')[1],matches=k.match(/-(coast|reeds|orchid|beads)$/),textId=matches?.[1]||(/^(paint|ptprobe)/.test(k)?'coast':k==='fresh'?'svg_1':null)
if(textId&&s.objects[textId]){
let child=({coast:'pool',orchid:'fern'})[textId]||textId
if(!s.objects[child])child=textId
await act('#tool_text');let xy=await p.locator(locator(child)).evaluate(e=>{let j=Math.min(e.getNumberOfChars()-1,3);let a=e.getStartPositionOfChar(j),p=new DOMPoint(a.x+3,a.y-6).matrixTransform(e.getScreenCTM());return [p.x,p.y]})
await tap(...xy);let t=await p.evaluate(state)
if(t.focus[0]!=='text')prob.push(['text-entry',t.focus,xy])
else{await p.keyboard.type('v');let q=await p.evaluate(state);let exp=t.text[0].slice(0,t.text[1])+'v'+t.text[0].slice(t.text[2]);out.edit=[textId,child,t.text,q.text,q.objects[textId]?.content,q.history];if(q.objects[textId]?.content?.replace(/[\r\n]/g,'')!==exp||q.history[0]!==t.history[0]+1)prob.push('text-continue')}
}else{
let id=s.objects.berry?'berry':s.objects.sail?'sail':inventory.at(-1).attrs.id
await act(locator(id));let a=await p.evaluate(state);await key('ArrowRight');let q=await p.evaluate(state);out.edit=[id,a.selected,a.objects[id].bounds,q.objects[id].bounds,q.history]
if(Math.abs(q.objects[id].bounds[0]-a.objects[id].bounds[0]-1)>.02||q.history[0]!==a.history[0]+1)prob.push('nudge')}
if(process.env.SHOTS||prob.length||/\/(?:swatched|resumed|glyphs|editY|continued|identifiers|two-layers|redone|created)\.svg$/.test(r.path))await p.screenshot({path:file.replace('.json','.png')})
}catch(e){out.stop=e.stack.slice(0,720);await p.screenshot({path:file.replace('.json','.png')}).catch(()=>{})}
finally{await context.close().catch(()=>{});fs.writeFileSync(file,JSON.stringify(out));log(file,{path:r.path,size,issues:prob,stop:out.stop?.slice(0,95),errors:out.errors.length})}
}
;(async()=>{let all=data.flatMap(r=>screens.filter(([w])=>r.path.startsWith('inputs/')||r.path.split('/')[2]==w).map(size=>[r,size])).filter(([r,[w]])=>!fs.existsSync(target(r,w))&&(!process.argv[2]||new RegExp(process.argv[2]).test(r.path)))
console.log('files',all.length);let count=0
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
try{await Promise.all(Array.from({length:3},async()=>{let browser=await launch();try{await Promise.all(Array.from({length:3},async()=>{while(all.length){let [r,s]=all.shift();await read(browser,server.address().port,r,s);count++;if(count%50===0)console.log('done',count)}}))}finally{await browser.close()}}))}finally{server.close()}
console.log('finished',count)
})()