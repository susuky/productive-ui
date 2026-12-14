const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),http=require('node:http'),{chromium}=require('playwright')
const S=__dirname,A=path.resolve('.artifacts/joint-iteration/arena-navigation-independent-v3'),host='127.0.0.1',wait=ms=>new Promise(r=>setTimeout(r,ms)),viewports=[[1440,900],[390,640],[320,480]],storage=(dir,name,obj)=>fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(obj,null,2)+'\n');
const targets={upstream:path.resolve('.artifacts/joint-iteration/v5-input-research/svg-edit/prepared/build/dist/editor'),svg:path.resolve(S,'../reviewed-v32/site'),arena:path.resolve('docs')}
const mime={html:'text/html; charset=utf-8',js:'application/javascript',mjs:'application/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',xml:'application/xml',png:'image/png',webp:'image/webp',woff:'font/woff',woff2:'font/woff2',ico:'image/x-icon',jpg:'image/jpeg',txt:'text/plain',md:'text/plain',jpeg:'image/jpeg',wasm:'application/wasm'}
async function server(name,port=0,hostname=host){
 if(name==='svg'&&process.env.PUBLIC_SVG_URL)return {url:process.env.PUBLIC_SVG_URL,srv:{close(){}}}
 const root=targets[name]
 const srv=http.createServer((req,res)=>{try{
 let rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.join(root,rel);
 if(!file.startsWith(root+'/')&&file!==root)throw Error();
 if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]||'application/octet-stream'});fs.createReadStream(file).pipe(res)
 }catch{res.writeHead(404);res.end('Not found')}})
 await new Promise(r=>srv.listen(port,hostname,r));return {srv,url:'http://'+hostname+':'+srv.address().port+(name==='arena'?'/arena/':'/')}
}
function options(i){let [width,height]=viewports[i];return {viewport:{width,height},screen:{width,height},locale:'en-US',isMobile:!!i,hasTouch:!!i,deviceScaleFactor:1,acceptDownloads:true}}
function launch(i=0){return chromium.launch({headless:true})}
async function open(b,i,url,dir,arr){const c=await b.newContext(options(i)),p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>arr.push({error:e.message})); await p.goto(url,{waitUntil:'domcontentloaded'});await wait(600);return p}
const state=async p=>await p.evaluate(()=>{
 const rec=el=>{let b=el.getBoundingClientRect(),f=el===document.activeElement;return [el.nodeName,el.id,el.getAttribute('aria-label')||el.title||el.alt||el.getAttribute('placeholder')||el.innerText?.trim()?.slice(0,100)||'',...(el.tagName==='SELECT'?[el.value,el.selectedOptions[0]?.textContent]:el.tagName==='INPUT'?[el.value,el.checked]:[]),...[b.x,b.y,b.width,b.height].map(Math.round),...(f?['focus']:[])]}
 return {url:location.href,title:document.title,size:[innerWidth,innerHeight,visualViewport.width,visualViewport.height,devicePixelRatio,navigator.maxTouchPoints],scroll:[scrollX,scrollY,document.documentElement.scrollWidth,document.body.scrollHeight],focus:rec(document.activeElement),ctrl:[...document.querySelectorAll('a,button,input,select,textarea,[tabindex],[role=button],[role=menuitem],summary')].filter(el=>el.getBoundingClientRect().width&&el.getBoundingClientRect().height&&getComputedStyle(el).visibility!=='hidden').map(rec),txt:document.body.innerText.slice(0,1400)}
})
const snap=async (p,dir,name)=>{await wait(200);await p.screenshot({path:path.join(dir,name+'.png')});let r=await state(p);storage(dir,name,r);return r}
module.exports={fs,path,cp,http,chromium,S,A,host,wait,viewports,storage,server,options,launch,open,state,snap}
