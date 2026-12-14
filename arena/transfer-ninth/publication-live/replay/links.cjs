const {OUT,W,R,LIVE}=process.env, fs=require('node:fs'),cp=require('node:child_process')
const rows=JSON.parse(fs.readFileSync(OUT+'/link-map.json')),raw=JSON.parse(fs.readFileSync(W+'/raw.json'))
const domain='https://github.com/susuky/productive-ui/',gh=rows.filter(x=>x.url.startsWith(domain)),imgs=rows.filter(x=>x.url.startsWith('https://raw.'))
const byURL=new Map(gh.map(x=>[x.url,x]))
function add(url,label,id){if(!byURL.has(url)){byURL.set(url,{url,labels:[label],from:[id]})}}
const ed=JSON.parse(fs.readFileSync('arena/transfer-ninth/publication/editable-sources.json')).runs
for(let i of raw.filter(i=>i.studyTask=='svg')){const id=i.id.slice(6)
 for(let file of ed[id].copyFromFirst){let path='arena/transfer-ninth/firsts/'+id+'/'+file;add(domain+(fs.statSync(path).isDirectory()?'tree/':'blob/')+'main/'+path,'Rebuild input',id)}
 add(domain+'blob/main/arena/transfer-ninth/firsts/'+id+'/site/public/fonts/LICENSE.md','Font license',id)}
function put(obj){fs.appendFileSync(OUT+'/links.ndjson',JSON.stringify(obj)+'\n')}
async function check(url,kind,id){
 const r={kind,id,url};
 try{const resp=await fetch(url,{method:kind==='image'?'GET':'HEAD',signal:AbortSignal.timeout(19000)})
 Object.assign(r,{status:resp.status,type:resp.headers.get('content-type'),length:resp.headers.get('content-length'),after:resp.url!==url?resp.url:undefined})
 if(kind==='image'){const d=Buffer.from(await resp.arrayBuffer());r.bytes=d.length;r.format=d.toString('ascii',8,12)}
 }catch(e){r.error=e.message+' '+e.cause}
 return r
}
const wait=t=>new Promise(r=>setTimeout(r,t))
async function images(){let i=0;async function work(){let x;while(x=imgs.shift()){let r=await check(x.url,'image',x.from[0]);put(r);if(++i%60===0)console.log('images',i)}}await Promise.all([work(),work(),work()])}
async function source(){let i=0, throttled=false
for(let {url,labels,from}of byURL.values()){
let [form,rev,...parts]=decodeURIComponent(url.slice(domain.length).split('#')[0]).split('/'),file=parts.join('/'),target=(rev==='main'?R:rev)+':'+file
let gitType=cp.spawnSync('git',['cat-file','-t',target],{encoding:'utf8'}).stdout.trim()
let r=throttled?{url,kind:'source',id:from[0]}:await check(url,'source',from[0])
if(r.status===429)throttled=true
Object.assign(r,{gitType,form,labels})
if((throttled||r.status!==200)&&form==='blob'){r.raw=await check('https://raw.githubusercontent.com/susuky/productive-ui/'+(rev==='main'?R:rev)+'/'+file,'raw',from[0])}
put(r)
if(++i%40===0)console.log('source',i,r.status,throttled)
await wait(throttled?100:470)
}}
;(async()=>{await Promise.all([images(),source()])})()
