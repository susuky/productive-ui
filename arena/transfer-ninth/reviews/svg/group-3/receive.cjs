const fs=require('node:fs'),p=require('node:path'),{pathToFileURL}=require('node:url')
const uri=f=>pathToFileURL(p.resolve(f)).href
const put=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,2)+'\n')
const vp=page=>page.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale}))
module.exports=async function receive(br,file,view,detail=false,stem='readback'){
 const dir=p.dirname(file),origin=uri(file),isMobile=view.width<800;
 const rec={at:new Date().toISOString(),file,view,isMobile,requests:[],errors:[],selections:[]}
 async function clean(v,allow){
 const mobile=v.width<800,c=await br.newContext({viewport:v,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
 await c.route('**/*',r=>{const u=r.request().url(),ok=allow.includes(u);rec.requests.push({url:u.slice(0,260),allowed:ok});return ok?r.continue():r.abort()});
 const a=await c.newPage();a.setDefaultTimeout(2500);a.on('pageerror',e=>rec.errors.push(e.message));return [c,a]}
 const [c,a]=await clean(view,[origin]);await a.goto(origin);await a.waitForTimeout(340);rec.actualViewport=await vp(a);
 const geometry=()=>{const r=document.documentElement;return {contentType:document.contentType,parserError:!!document.querySelector('parsererror'),tag:r.tagName,width:r.getBoundingClientRect().width,height:r.getBoundingClientRect().height,rows:Array.from(document.querySelectorAll('text')).map(t=>({text:t.textContent,visible:t.checkVisibility(),chars:Array.from({length:t.getNumberOfChars()},(_,i)=>{const {x,y,width,height}=t.getExtentOfChar(i);return [x,y,width,height]})}))}}
 rec.svg=await a.evaluate(geometry);await a.screenshot({path:dir+'/'+stem+'.png'});await c.close();
 if(detail){
 const desktop={width:1440,height:900};const [d,b]=await clean(desktop,[origin]);await b.goto(origin);await b.waitForTimeout(300);const g=await b.evaluate(geometry),label='A&B <C>',line=g.rows.find(t=>t.text.includes(label));
 if(line){let k=line.text.indexOf(label),[x,y,w,h]=line.chars[k],[to,_,end]=line.chars[k+label.length-1];for(let q of [0.18,0.35,0.06]){const from=x+w*q,stop=to+end*(1-q),mid=y+h/2;await b.mouse.move(from,mid);await b.mouse.down();await b.mouse.move(stop,mid,{steps:19});await b.mouse.up();await b.keyboard.press('Control+c');await b.waitForTimeout(140);const selected=await b.evaluate(()=>getSelection().toString()),clipboard=await b.evaluate(()=>navigator.clipboard.readText()).catch(e=>'error: '+e.message);rec.selections.push({viewport:desktop,source:origin,from,mid,stop,selected,clipboard});await b.screenshot({path:dir+'/selection-'+rec.selections.length+'.png'});if(selected===label&&clipboard===label)break;await b.mouse.click(1,1)}}
 await d.close();rec.embedded=[];
 for(let width of [280,800]){const path=dir+'/document-'+width+'.html',src='./'+encodeURIComponent(p.basename(file));fs.writeFileSync(path,'<!doctype html><meta charset="utf-8"><title>Diagram</title><img src="'+src+'" width="'+width+'">')
 const [e,j]=await clean(view,[uri(path),origin]);await j.goto(uri(path));await j.waitForTimeout(360);const info=await j.locator('img').evaluate(i=>({loaded:i.complete&&i.naturalWidth>0,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight,width:i.getBoundingClientRect().width,height:i.getBoundingClientRect().height}));rec.embedded.push({width,...info,actualViewport:await vp(j)});await j.screenshot({path:dir+'/document-'+width+'.png',fullPage:true});await e.close();
 if(isMobile){const [m,t]=await clean(desktop,[uri(path),origin]);await t.goto(uri(path));await t.waitForTimeout(250);await t.locator('img').screenshot({path:dir+'/document-'+width+'-desktop.png'});await m.close()}}
 }
 put(dir+'/'+stem+'.json',rec);console.log(stem,file,rec.svg.rows.length,rec.selections.map(s=>s.selected+' / '+s.clipboard));return rec
}
