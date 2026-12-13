const {chromium} = require("playwright"), http=require("node:http"), fs=require('node:fs'), path=require('node:path'), assert=require('node:assert');
const base=path.resolve(__dirname,'../..'), orig=name=>path.join(base,'original',name), aliases=['Q20','Q23','Q17','Q24'], sizes=require('../../review.json').viewports;
const json=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,2)+'\n'), read=f=>JSON.parse(fs.readFileSync(f)), txt=(f,s)=>fs.writeFileSync(f,s), wait=ms=>new Promise(r=>setTimeout(r,ms));
const server=http.createServer((req,res)=>{let key=decodeURIComponent(req.url.split(/[?#]/)[0]), f=path.resolve(base,'.'+key);if(!aliases.some(a=>f.startsWith(base+'/'+a+'/'))||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return}let mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.json':'application/json','.csv':'text/csv','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
async function suite(cb){await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;try{b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--disable-gpu','--no-sandbox']}); await cb(b,'http://127.0.0.1:'+server.address().port+'/')}finally{if(b)await b.close();server.close()}}
async function open(b,url,a,[width,height]=sizes[0],context=null){
const mobile=width<700, ctx=context||await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true}), p=await ctx.newPage();
p.setDefaultTimeout(2500);p.on('dialog',async d=>{console.log('dialog',d.message());await d.accept()});
await p.goto(url+a+'/index.html');await stable(p);return p}
async function stable(p){await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(240)}
async function snap(p,f){await stable(p);await p.screenshot({path:f+'.png'});txt(f+'.txt',await p.locator('body').ariaSnapshot())}
module.exports={suite,open,stable,snap,base,orig,aliases,sizes,fs,path,assert,json,read,txt,wait};

