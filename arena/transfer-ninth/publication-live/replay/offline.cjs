const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const {OUT,W}=process.env
const label='A&B <C>', trim=s=>s.replace(/ +$/gm,'')
async function inspect(b,filename,expected){
 let c=await b.newContext({offline:true,serviceWorkers:'block',viewport:{width:1024,height:680},permissions:['clipboard-write','clipboard-read']})
 let p=await c.newPage(),rec={filename,requests:[],errors:[]};p.on('request',r=>rec.requests.push(r.url()));p.on('pageerror',e=>rec.errors.push(String(e)))
 try{
 const url=pathToFileURL(path.resolve(OUT,filename)).href;await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 const obs=await p.evaluate((label)=>{
 let svg=document.documentElement,box=svg.viewBox.baseVal;let rows=[...document.querySelectorAll('text')].map(el=>{
 let n=el.getNumberOfChars(),r=el.getBoundingClientRect(),b=el.getBBox(),style=getComputedStyle(el)
 let pos=Array.from({length:n},(_,i)=>{let pt=el.getStartPositionOfChar(i),end=el.getEndPositionOfChar(i);return [pt.x,pt.y,end.x]})
 return {value:el.textContent,n:n,box:[b.x,b.y,b.width,b.height],position:[r.left,r.top,r.right,r.bottom],font:style.fontFamily,size:style.fontSize,pos}})
 let f=[...document.fonts].map(x=>[x.family,x.status,x.style]),view=[box.x,box.y,box.width,box.height]
 let row=rows.find(x=>x.value.includes(label)), coords
 if(row){let i=row.value.indexOf(label),cells=row.pos.slice(i,i+label.length);coords=[cells[0][0]+1,cells.at(-1)[2]-1,(row.position[1]+row.position[3])/2]}
 return {xml:document.contentType,visible:svg.tagName,parseErrors:document.querySelectorAll('parsererror').length,fonts:f,embedded:(document.querySelector('style')?.textContent||'').includes('data:'),view,rows,coords}
 },label)
 rec.screen=obs
 let [start,end,y]=obs.coords;await p.mouse.move(start,y);await p.mouse.down();await p.mouse.move(end,y,{steps:24});await p.mouse.up()
 rec.selection=await p.evaluate(()=>getSelection().toString());await p.keyboard.press('Control+c');rec.copied=await p.evaluate(()=>navigator.clipboard.readText()).catch(e=>e.message)
 const rows=obs.rows;let r0=rows[0],pitch=(r0.pos.at(-1)[2]-r0.pos[0][0])/r0.n
 const X0=r0.pos[0][0],dy=rows[1].pos[0][1]-r0.pos[0][1],Y0=r0.pos[0][1]
 let errors=rows.flatMap((r,j)=>r.pos.map(([x,y],i)=>[Math.abs(x-X0-i*pitch),Math.abs(y-Y0-j*dy)]))
 rec.geometry={pitch,dy,maxXError:Math.max(...errors.map(e=>e[0])),maxYError:Math.max(...errors.map(e=>e[1])),inside:rows.every(({box:[x,y,w,h]})=>x>=0&&y>=0&&x+w<=obs.view[2]+.01&&y+h<=obs.view[3]+.01)}
 rec.checks={xml:obs.xml==='image/svg+xml'&&obs.parseErrors===0&&obs.visible==='svg',external:rec.requests.every(x=>x===url),font:obs.embedded&&obs.fonts.some(x=>x[1]==='loaded'),text:trim(rows.map(x=>x.value).join('\n'))===trim(expected),geometry:rec.geometry.maxXError<1&&rec.geometry.maxYError<1&&dy>0&&pitch>0&&rec.geometry.inside,drag:rec.selection===label,copy:rec.copied===label}
 for(let row of rows)delete row.pos
 if(filename.includes('primary')||!Object.values(rec.checks).every(Boolean))await p.screenshot({path:OUT+'/'+filename.replace('.svg','-selection.png'),clip:{x:0,y:0,width:Math.ceil(obs.view[2])+4,height:Math.ceil(obs.view[3])+4}})
 }catch(e){rec.error=e.stack}
 finally{await c.close()}
 console.log(filename,JSON.stringify(rec.checks),rec.selection,rec.copied,JSON.stringify(rec.geometry),rec.error?.slice(0,160)||'');return rec
}
;(async()=>{let b=await chromium.launch(),output=[];try{
for(const name of fs.readdirSync(OUT).filter(x=>/^(?:live|rebuild)-j\d\d-\d+\.json$/.test(x))){
 let rec=JSON.parse(fs.readFileSync(OUT+'/'+name));for(let dl of rec.downloads){if(!dl.file)continue;output.push(await inspect(b,dl.file,dl.name==='primary'?rec.readback.original:rec.readback.editedFork))}
}
}finally{fs.writeFileSync(OUT+'/offline-readback.json',JSON.stringify(output,null,2)+'\n');await b.close()}})()
